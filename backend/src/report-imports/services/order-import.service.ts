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

          await tx.order.create({
            data: {
              userId: input.userId,
              marketplace: input.marketplace,
              externalOrderId: order.externalOrderId,
              orderStatus: validation.status!,
              orderDate: order.orderDate,
              totalAmount:
                order.totalAmount === null
                  ? null
                  : new Prisma.Decimal(order.totalAmount),

              // Marketplace listing and internal SKU are not required.
              // Preserve marketplace SKU and available product information.
              items: {
                create: order.items.map((item) => ({
                  sellerSku: item.sellerSku || null,
                  productName: item.productName,
                  quantity: item.quantity,
                  unitPrice:
                    item.unitPrice === null
                      ? null
                      : new Prisma.Decimal(item.unitPrice),
                })),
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
