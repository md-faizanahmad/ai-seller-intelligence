import { Injectable, Logger } from '@nestjs/common';
import { Marketplace, OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { GroupedOrder } from '../mappers/order-group.mapper.js';
import { NormalizedOrderStatus } from '../mappers/normalized-order.mapper.js';

interface ImportOrdersInput {
  userId: string;
  marketplace: Marketplace;
  orders: GroupedOrder[];
}

interface SkippedOrderDetail {
  externalOrderId: string;
  reason:
    | 'UNSUPPORTED_STATUS'
    | 'NO_ITEMS'
    | 'INVALID_ORDER_DATE'
    | 'INVALID_TOTAL_AMOUNT'
    | 'INVALID_QUANTITY'
    | 'INVALID_UNIT_PRICE'
    | 'UNMATCHED_SKU'
    | 'DATABASE_ERROR';
  unmatchedSkus?: string[];
}

interface ImportOrdersResult {
  importedOrders: number;
  importedItems: number;
  skippedOrders: number;
  unmatchedSkus: string[];
  duplicateOrders: string[];
  skippedOrderDetails: SkippedOrderDetail[];
}

const ORDER_STATUS_MAP: Record<NormalizedOrderStatus, OrderStatus | null> = {
  PENDING: OrderStatus.PENDING,
  CONFIRMED: OrderStatus.CONFIRMED,
  SHIPPED: OrderStatus.SHIPPED,
  DELIVERED: OrderStatus.DELIVERED,
  CANCELLED: OrderStatus.CANCELLED,
  RETURN_REQUESTED: OrderStatus.RETURN_REQUESTED,
  RETURNED: OrderStatus.RETURNED,
  RTO_INITIATED: OrderStatus.RTO_INITIATED,
  RTO: OrderStatus.RTO,
  UNKNOWN: null,
};

@Injectable()
export class OrderImportService {
  private readonly logger = new Logger(OrderImportService.name);

  constructor(private readonly prisma: PrismaService) {}

  async importOrders(input: ImportOrdersInput): Promise<ImportOrdersResult> {
    const result: ImportOrdersResult = {
      importedOrders: 0,
      importedItems: 0,
      skippedOrders: 0,
      unmatchedSkus: [],
      duplicateOrders: [],
      skippedOrderDetails: [],
    };

    if (input.orders.length === 0) {
      return result;
    }

    const uniqueSkus = [
      ...new Set(
        input.orders.flatMap((order) =>
          order.items.map((item) => item.sellerSku),
        ),
      ),
    ];

    const listings = await this.prisma.marketplaceListing.findMany({
      where: {
        marketplace: input.marketplace,
        sellerSku: {
          in: uniqueSkus,
        },
        sku: {
          product: {
            userId: input.userId,
          },
        },
      },
      select: {
        id: true,
        sellerSku: true,
      },
    });

    const listingMap = new Map(
      listings.map((listing) => [listing.sellerSku, listing.id]),
    );

    for (const order of input.orders) {
      const skip = (
        reason: SkippedOrderDetail['reason'],
        unmatchedSkus?: string[],
      ) => {
        result.skippedOrders++;

        result.skippedOrderDetails.push({
          externalOrderId: order.externalOrderId,
          reason,
          ...(unmatchedSkus?.length ? { unmatchedSkus } : {}),
        });
      };

      // Validate order status.
      const orderStatus = ORDER_STATUS_MAP[order.orderStatus];

      if (!orderStatus) {
        skip('UNSUPPORTED_STATUS');

        this.logger.warn(
          `Skipping order ${order.externalOrderId}: unsupported order status.`,
        );

        continue;
      }

      // Validate order items.
      if (!order.items || order.items.length === 0) {
        skip('NO_ITEMS');
        continue;
      }

      // Validate order date.
      if (
        !(order.orderDate instanceof Date) ||
        Number.isNaN(order.orderDate.getTime())
      ) {
        skip('INVALID_ORDER_DATE');
        continue;
      }

      // Validate total amount.
      if (
        typeof order.totalAmount !== 'number' ||
        !Number.isFinite(order.totalAmount) ||
        order.totalAmount < 0
      ) {
        skip('INVALID_TOTAL_AMOUNT');
        continue;
      }

      // Validate item quantities.
      const hasInvalidQuantity = order.items.some(
        (item) => !Number.isInteger(item.quantity) || item.quantity <= 0,
      );

      if (hasInvalidQuantity) {
        skip('INVALID_QUANTITY');
        continue;
      }

      // Validate item prices before Prisma Decimal conversion.
      const hasInvalidPrice = order.items.some(
        (item) =>
          item.unitPrice === null ||
          typeof item.unitPrice !== 'number' ||
          !Number.isFinite(item.unitPrice) ||
          item.unitPrice < 0,
      );

      if (hasInvalidPrice) {
        skip('INVALID_UNIT_PRICE');
        continue;
      }

      // Every item must match a listing owned by this seller.
      const unmatchedItems = order.items.filter(
        (item) => !listingMap.has(item.sellerSku),
      );

      if (unmatchedItems.length > 0) {
        const unmatchedSkus = unmatchedItems.map((item) => item.sellerSku);

        result.unmatchedSkus.push(...unmatchedSkus);
        skip('UNMATCHED_SKU', unmatchedSkus);

        this.logger.warn(
          `Skipping order ${order.externalOrderId}: unmatched SKUs: ${unmatchedSkus.join(', ')}`,
        );

        continue;
      }

      try {
        const created = await this.prisma.$transaction(async (tx) => {
          const existing = await tx.order.findUnique({
            where: {
              userId_marketplace_externalOrderId: {
                userId: input.userId,
                marketplace: input.marketplace,
                externalOrderId: order.externalOrderId,
              },
            },
            select: {
              id: true,
            },
          });

          if (existing) {
            return false;
          }

          await tx.order.create({
            data: {
              userId: input.userId,
              marketplace: input.marketplace,
              externalOrderId: order.externalOrderId,
              orderStatus,
              orderDate: order.orderDate,
              totalAmount: new Prisma.Decimal(order.totalAmount),

              items: {
                create: order.items.map((item) => ({
                  marketplaceListingId: listingMap.get(item.sellerSku)!,
                  quantity: item.quantity,
                  unitPrice: new Prisma.Decimal(item.unitPrice!),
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

        skip('DATABASE_ERROR');
      }
    }

    result.unmatchedSkus = [...new Set(result.unmatchedSkus)];

    return result;
  }
}
