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
   * Returns the top 10 products ranked by delivered sales revenue.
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
        quantity: true,
        unitPrice: true,
        marketplaceListing: {
          select: {
            sku: {
              select: {
                product: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    const products = new Map<
      string,
      {
        productId: string;
        productName: string;
        unitsSold: number;
        revenue: number;
      }
    >();

    // Aggregate sold quantities and revenue for each product.
    for (const item of orderItems) {
      const product = item.marketplaceListing.sku.product;
      const existing = products.get(product.id);

      const revenue = Number(item.unitPrice) * item.quantity;

      if (existing) {
        existing.unitsSold += item.quantity;
        existing.revenue += revenue;
      } else {
        products.set(product.id, {
          productId: product.id,
          productName: product.name,
          unitsSold: item.quantity,
          revenue,
        });
      }
    }

    // Return the 10 products with the highest revenue.
    return Array.from(products.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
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
        sku: {
          product: {
            userId,
          },
        },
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
