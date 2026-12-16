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

interface ImportOrdersResult {
  importedOrders: number;
  importedItems: number;
  skippedOrders: number;
  unmatchedSkus: string[];
  duplicateOrders: string[];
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
      const orderStatus = ORDER_STATUS_MAP[order.orderStatus];

      if (!orderStatus) {
        result.skippedOrders++;

        this.logger.warn(
          `Skipping order ${order.externalOrderId}: unsupported order status.`,
        );

        continue;
      }

      const unmatchedItems = order.items.filter(
        (item) => !listingMap.has(item.sellerSku),
      );

      if (unmatchedItems.length > 0) {
        result.skippedOrders++;

        result.unmatchedSkus.push(
          ...unmatchedItems.map((item) => item.sellerSku),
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
                  unitPrice: new Prisma.Decimal(item.unitPrice),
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
      }
    }

    result.unmatchedSkus = [...new Set(result.unmatchedSkus)];

    return result;
  }
}
