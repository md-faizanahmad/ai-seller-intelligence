import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service.js';
import {
  ImportOrdersInput,
  ImportOrdersResult,
} from '../types/order-import.types.js';
import { OrderImportProductService } from './order-import-product.service.js';
import { OrderImportValidator } from './order-import.validator.js';

@Injectable()
export class OrderImportService {
  private readonly logger = new Logger(OrderImportService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly productService: OrderImportProductService,
  ) {}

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
              const productId = await this.productService.findOrCreateProduct(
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
}
