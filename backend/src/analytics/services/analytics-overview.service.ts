import { Injectable } from '@nestjs/common';
import { Marketplace, OrderStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AnalyticsQueryDto } from '../dto/analytics-query.dto.js';
import { getAnalyticsDateRange } from '../utils/analytics-date-range.util.js';

@Injectable()
export class AnalyticsOverviewService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const orderDateFilter =
      startDate && endDate ? { gte: startDate, lte: endDate } : undefined;

    const [
      totalOrders,
      deliveredOrders,
      cancelledOrders,
      returnedOrders,
      rtoOrders,
      deliveredRevenue,
      deliveredItems,
      expenses,
    ] = await Promise.all([
      this.prisma.order.count({
        where: {
          userId,
          ...(orderDateFilter && { orderDate: orderDateFilter }),
        },
      }),

      this.prisma.order.count({
        where: {
          userId,
          orderStatus: OrderStatus.DELIVERED,
          ...(orderDateFilter && { orderDate: orderDateFilter }),
        },
      }),

      this.prisma.order.count({
        where: {
          userId,
          orderStatus: OrderStatus.CANCELLED,
          ...(orderDateFilter && { orderDate: orderDateFilter }),
        },
      }),

      this.prisma.order.count({
        where: {
          userId,
          orderStatus: OrderStatus.RETURNED,
          ...(orderDateFilter && { orderDate: orderDateFilter }),
        },
      }),

      this.prisma.order.count({
        where: {
          userId,
          orderStatus: {
            in: [OrderStatus.RTO, OrderStatus.RTO_INITIATED],
          },
          ...(orderDateFilter && { orderDate: orderDateFilter }),
        },
      }),

      this.prisma.order.aggregate({
        where: {
          userId,
          orderStatus: OrderStatus.DELIVERED,
          ...(orderDateFilter && { orderDate: orderDateFilter }),
        },
        _sum: { totalAmount: true },
        _count: { totalAmount: true },
      }),

      this.prisma.orderItem.findMany({
        where: {
          order: {
            userId,
            orderStatus: OrderStatus.DELIVERED,
            ...(orderDateFilter && { orderDate: orderDateFilter }),
          },
        },
        select: {
          quantity: true,
          sellerSku: true,
          marketplaceListing: {
            select: {
              sku: {
                select: {
                  costPrice: true,
                },
              },
            },
          },
          product: {
            select: {
              skus: {
                select: {
                  costPrice: true,
                },
              },
            },
          },
          order: {
            select: {
              marketplace: true,
            },
          },
        },
      }),

      this.prisma.expense.aggregate({
        where: {
          userId,
          ...(orderDateFilter && {
            expenseDate: orderDateFilter,
          }),
        },
        _sum: { amount: true },
      }),
    ]);

    const revenueIsComplete =
      deliveredRevenue._count.totalAmount === deliveredOrders;

    const revenue = revenueIsComplete
      ? Number(deliveredRevenue._sum.totalAmount ?? 0)
      : null;

    const unitsSold = deliveredItems.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    // Find marketplace listings for items without a directly linked listing.
    const missingListingItems = deliveredItems.filter(
      (item) =>
        item.marketplaceListing?.sku.costPrice == null && item.sellerSku,
    );

    const sellerSkus = [
      ...new Set(missingListingItems.map((item) => item.sellerSku!)),
    ];

    const marketplaces = [
      ...new Set(missingListingItems.map((item) => item.order.marketplace)),
    ];

    const fallbackListings =
      sellerSkus.length > 0 && marketplaces.length > 0
        ? await this.prisma.marketplaceListing.findMany({
            where: {
              sellerSku: { in: sellerSkus },
              marketplace: { in: marketplaces },
              sku: {
                product: {
                  userId,
                },
              },
            },
            select: {
              sellerSku: true,
              marketplace: true,
              sku: {
                select: {
                  costPrice: true,
                },
              },
            },
          })
        : [];

    const listingCostMap = new Map<string, number>();

    for (const listing of fallbackListings) {
      const key = `${listing.marketplace}:${listing.sellerSku}`;

      if (listing.sku.costPrice !== null) {
        listingCostMap.set(key, Number(listing.sku.costPrice));
      }
    }

    let productCost = 0;
    let productCostIsComplete = true;

    for (const item of deliveredItems) {
      // Priority 1: Direct marketplace listing cost.
      let costPrice = item.marketplaceListing?.sku.costPrice
        ? Number(item.marketplaceListing.sku.costPrice)
        : null;

      // Priority 2: Match using marketplace and seller SKU.
      if (costPrice == null && item.sellerSku) {
        const key = `${item.order.marketplace}:${item.sellerSku}`;
        const fallbackCost = listingCostMap.get(key);

        if (fallbackCost !== undefined) {
          costPrice = fallbackCost;
        }
      }

      // Priority 3: Use product SKU only when exactly one SKU has a cost.
      if (costPrice == null && item.product) {
        const validCosts = item.product.skus
          .filter((sku) => sku.costPrice !== null)
          .map((sku) => Number(sku.costPrice));

        if (validCosts.length === 1) {
          costPrice = validCosts[0]!;
        }
      }

      if (costPrice == null) {
        productCostIsComplete = false;
        continue;
      }

      productCost += Number(costPrice) * item.quantity;
    }

    const finalProductCost = productCostIsComplete ? productCost : null;

    const totalExpenses = Number(expenses._sum.amount ?? 0);

    const profitabilityIsComplete =
      revenue !== null && finalProductCost !== null;

    const netProfit = profitabilityIsComplete
      ? revenue - finalProductCost - totalExpenses
      : null;

    const profitMargin =
      netProfit !== null && revenue !== null && revenue > 0
        ? Number(((netProfit / revenue) * 100).toFixed(2))
        : null;

    return {
      sales: {
        totalRevenue: revenue,
        totalOrders,
        unitsSold,
      },
      orderStatus: {
        delivered: deliveredOrders,
        cancelled: cancelledOrders,
        returned: returnedOrders,
        rto: rtoOrders,
      },
      expenses: {
        total: totalExpenses,
      },
      profitability: {
        productCost: finalProductCost,
        netProfit,
        profitMargin,
        isComplete: profitabilityIsComplete,
      },
    };
  }
}
