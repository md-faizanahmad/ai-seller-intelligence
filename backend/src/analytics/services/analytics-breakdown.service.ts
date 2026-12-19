import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AnalyticsQueryDto } from '../dto/analytics-query.dto.js';
import { getAnalyticsDateRange } from '../utils/analytics-date-range.util.js';

@Injectable()
export class AnalyticsBreakdownService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns order counts grouped by order status.
   */
  async getOrderStatus(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    return this.prisma.order.groupBy({
      by: ['orderStatus'],
      where: {
        userId,
        ...(startDate &&
          endDate && {
            orderDate: {
              gte: startDate,
              lte: endDate,
            },
          }),
      },
      _count: {
        _all: true,
      },
    });
  }

  /**
   * Returns delivered order counts and revenue grouped by marketplace.
   */
  async getMarketplacePerformance(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    return this.prisma.order.groupBy({
      by: ['marketplace'],
      where: {
        userId,
        orderStatus: OrderStatus.DELIVERED,
        ...(startDate &&
          endDate && {
            orderDate: {
              gte: startDate,
              lte: endDate,
            },
          }),
      },
      _count: {
        _all: true,
      },
      _sum: {
        totalAmount: true,
      },
    });
  }

  /**
   * Returns the top 10 identifiable products ranked by delivered sales revenue.
   */
  async getTopProducts(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const orderItems = await this.prisma.orderItem.findMany({
      where: {
        order: {
          userId,
          orderStatus: OrderStatus.DELIVERED,
          ...(startDate &&
            endDate && {
              orderDate: {
                gte: startDate,
                lte: endDate,
              },
            }),
        },
      },
      select: {
        productId: true,
        productName: true,
        sellerSku: true,
        quantity: true,
        unitPrice: true,
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const products = new Map<
      string,
      {
        productId: string | null;
        productName: string;
        unitsSold: number;
        revenue: number;
      }
    >();

    // Use linked product ID first, then seller SKU as a fallback identity.
    for (const item of orderItems) {
      const productId = item.product?.id ?? item.productId ?? null;
      const productName =
        item.product?.name ?? item.productName ?? item.sellerSku;

      if (!productName) continue;

      const key = productId ?? `sku:${item.sellerSku ?? productName}`;
      const revenue = Number(item.unitPrice ?? 0) * item.quantity;
      const existing = products.get(key);

      if (existing) {
        existing.unitsSold += item.quantity;
        existing.revenue += revenue;
      } else {
        products.set(key, {
          productId,
          productName,
          unitsSold: item.quantity,
          revenue,
        });
      }
    }

    return Array.from(products.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)
      .map((product) => ({
        ...product,
        revenue: Number(product.revenue.toFixed(2)),
      }));
  }

  /**
   * Returns expense totals and record counts grouped by expense type.
   */
  async getExpenseAnalytics(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    return this.prisma.expense.groupBy({
      by: ['type'],
      where: {
        userId,
        ...(startDate &&
          endDate && {
            expenseDate: {
              gte: startDate,
              lte: endDate,
            },
          }),
      },
      _sum: {
        amount: true,
      },
      _count: {
        _all: true,
      },
    });
  }
}
