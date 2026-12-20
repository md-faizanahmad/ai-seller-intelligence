import { Injectable, Logger } from '@nestjs/common';
import { Marketplace, Prisma } from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service.js';
import { GroupedOrder } from '../mappers/order-group.mapper.js';
import {
  OrderImportValidator,
  OrderValidationError,
} from './order-import.validator.js';

interface ImportOrdersInput {
  userId: string;
  marketplace: Marketplace;
  orders: GroupedOrder[];
  reportImportId: string;
}

export interface SkippedOrderDetail {
  externalOrderId: string;
  reason: OrderValidationError | 'DATABASE_ERROR';
}

export interface ImportOrdersResult {
  importedOrders: number;
  importedItems: number;
  skippedOrders: number;
  duplicateOrders: string[];
  skippedOrderDetails: SkippedOrderDetail[];
}

@Injectable()
export class OrderImportService {
  private readonly logger = new Logger(OrderImportService.name);

  constructor(private readonly prisma: PrismaService) {}

  async importOrders(input: ImportOrdersInput): Promise<ImportOrdersResult> {
    const result: ImportOrdersResult = {
      importedOrders: 0,
      importedItems: 0,
      skippedOrders: 0,
      duplicateOrders: [],
      skippedOrderDetails: [],
    };

    for (const order of input.orders) {
      // Validate normalized order data before database operations.
      const validation = OrderImportValidator.validate(order);

      if (!validation.valid || !validation.status) {
        result.skippedOrders++;

        result.skippedOrderDetails.push({
          externalOrderId: order.externalOrderId,
          reason: validation.error ?? 'UNSUPPORTED_STATUS',
        });

        continue;
      }

      try {
        const created = await this.prisma.$transaction(async (tx) => {
          // Prevent importing the same marketplace order twice.
          const existing = await tx.order.findUnique({
            where: {
              userId_marketplace_externalOrderId: {
                userId: input.userId,
                marketplace: input.marketplace,
                externalOrderId: order.externalOrderId,
              },
            },
            select: { id: true },
          });

          if (existing) {
            return false;
          }

          // Discover or create products before creating their order items.
          const items = await Promise.all(
            order.items.map(async (item) => {
              const productId = await this.findOrCreateProduct(
                tx,
                input.userId,
                input.marketplace,
                item.sellerSku,
                item.productName,
              );

              return {
                sellerSku: item.sellerSku || null,
                productName: item.productName,
                productId,
                quantity: item.quantity,
                unitPrice:
                  item.unitPrice === null
                    ? null
                    : new Prisma.Decimal(item.unitPrice),
              };
            }),
          );

          await tx.order.create({
            data: {
              userId: input.userId,
              marketplace: input.marketplace,
              externalOrderId: order.externalOrderId,
              reportImportId: input.reportImportId,
              orderStatus: validation.status!,
              orderDate: order.orderDate,
              totalAmount:
                order.totalAmount === null
                  ? null
                  : new Prisma.Decimal(order.totalAmount),
              items: {
                create: items,
              },
            },
          });

          return true;
        });

        if (created) {
          result.importedOrders++;
          result.importedItems += order.items.length;
        } else {
          result.duplicateOrders.push(order.externalOrderId);
        }
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          result.duplicateOrders.push(order.externalOrderId);
          continue;
        }

        this.logger.error(
          `Failed to import order ${order.externalOrderId}`,
          error instanceof Error ? error.stack : String(error),
        );

        result.skippedOrders++;
        result.skippedOrderDetails.push({
          externalOrderId: order.externalOrderId,
          reason: 'DATABASE_ERROR',
        });
      }
    }

    return result;
  }

  /**
   * Reuse an existing product or create one from marketplace report data.
   * Internal SKU and MarketplaceListing records are deliberately optional.
   */
  private async findOrCreateProduct(
    tx: Prisma.TransactionClient,
    userId: string,
    marketplace: Marketplace,
    sellerSku: string,
    productName: string | null,
  ): Promise<string | null> {
    const normalizedSku = sellerSku?.trim() || null;
    const normalizedName = productName?.trim() || null;

    // Without either identifier, the order item remains unlinked.
    if (!normalizedSku && !normalizedName) {
      return null;
    }

    if (normalizedSku) {
      // The composite unique key prevents duplicate marketplace products.
      const product = await tx.product.upsert({
        where: {
          userId_sourceMarketplace_sourceSellerSku: {
            userId,
            sourceMarketplace: marketplace,
            sourceSellerSku: normalizedSku,
          },
        },
        create: {
          userId,
          name: normalizedName,
          sourceMarketplace: marketplace,
          sourceSellerSku: normalizedSku,
        },
        // Preserve an existing product name when the report has no name.
        update: normalizedName ? { name: normalizedName } : {},
        select: { id: true },
      });

      return product.id;
    }

    // Without a seller SKU, use an exact marketplace + product-name match.
    const existingProduct = await tx.product.findFirst({
      where: {
        userId,
        sourceMarketplace: marketplace,
        sourceSellerSku: null,
        name: normalizedName,
      },
      select: { id: true },
    });

    if (existingProduct) {
      return existingProduct.id;
    }

    const product = await tx.product.create({
      data: {
        userId,
        name: normalizedName,
        sourceMarketplace: marketplace,
        sourceSellerSku: null,
      },
      select: { id: true },
    });

    return product.id;
  }
}
