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
      const externalOrderId = order.externalOrderId?.trim() || 'UNKNOWN';

      if (externalOrderId === 'UNKNOWN') {
        result.skippedOrders++;
        result.skippedOrderDetails.push({
          externalOrderId,
          reason: 'MISSING_REQUIRED_FIELDS',
        });
        continue;
      }

      const validation = OrderImportValidator.validate(order);

      if (!validation.valid) {
        result.skippedOrders++;
        result.skippedOrderDetails.push({
          externalOrderId,
          reason: validation.error ?? 'MISSING_REQUIRED_FIELDS',
        });
        continue;
      }

      const validItems = order.items.filter(
        (item): item is typeof item & { quantity: number } =>
          item.quantity !== null,
      );

      if (validItems.length === 0) {
        result.skippedOrders++;
        result.skippedOrderDetails.push({
          externalOrderId,
          reason: 'NO_ITEMS',
        });
        continue;
      }

      try {
        const importResult = await this.prisma.$transaction(async (tx) => {
          const existing = await tx.order.findFirst({
            where: {
              userId: input.userId,
              marketplace: input.marketplace,
              externalOrderId,
            },
            select: { id: true },
          });

          if (existing) {
            return { created: false, importedItems: 0 };
          }

          const items = await Promise.all(
            validItems.map(async (item) => {
              let productId: string | null = null;

              if (item.sellerSku?.trim()) {
                productId = await this.productService.findOrCreateProduct(
                  tx,
                  input.userId,
                  input.marketplace,
                  item.sellerSku.trim(),
                  item.productName,
                );
              }

              return {
                sellerSku: item.sellerSku?.trim() || null,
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
              externalOrderId,
              reportImportId: input.reportImportId,

              orderStatus: validation.status ?? undefined,
              orderDate: order.orderDate!,

              totalAmount:
                order.totalAmount === null
                  ? null
                  : new Prisma.Decimal(order.totalAmount),

              // Customer location
              customerCity: order.customerCity,
              customerState: order.customerState,
              customerPostalCode: order.customerPostalCode,
              customerCountry: order.customerCountry,

              // Payment method
              paymentMethod: order.paymentMethod,

              items: {
                create: items,
              },
            },
          });

          return {
            created: true,
            importedItems: items.length,
          };
        });

        if (importResult.created) {
          result.importedOrders++;
          result.importedItems += importResult.importedItems;
        } else {
          result.duplicateOrders.push(externalOrderId);
        }
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          result.duplicateOrders.push(externalOrderId);
          continue;
        }

        this.logger.error(
          `Failed to import order ${externalOrderId}`,
          error instanceof Error ? error.stack : String(error),
        );

        result.skippedOrders++;
        result.skippedOrderDetails.push({
          externalOrderId,
          reason: 'DATABASE_ERROR',
        });
      }
    }

    return result;
  }
}
