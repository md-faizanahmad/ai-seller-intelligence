import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrderStatus } from '@prisma/client';
import type { AnalyticsQueryDto } from './dto/analytics-query.dto.js';
import { getAnalyticsDateRange } from './utils/analytics-date-range.util.js';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const orderDateFilter =
      startDate && endDate ? { gte: startDate, lte: endDate } : undefined;

    const expenseDateFilter =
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
        _sum: {
          totalAmount: true,
        },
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
          marketplaceListing: {
            select: {
              sku: {
                select: {
                  costPrice: true,
                },
              },
            },
          },
        },
      }),

      this.prisma.expense.aggregate({
        where: {
          sku: {
            product: {
              userId,
            },
          },
          ...(expenseDateFilter && {
            expenseDate: expenseDateFilter,
          }),
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    const revenue = Number(deliveredRevenue._sum.totalAmount ?? 0);

    const unitsSold = deliveredItems.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    const productCost = deliveredItems.reduce(
      (total, item) =>
        total + Number(item.marketplaceListing.sku.costPrice) * item.quantity,
      0,
    );

    const totalExpenses = Number(expenses._sum.amount ?? 0);

    const netProfit = revenue - productCost - totalExpenses;

    const profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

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
        productCost,
        netProfit,
        profitMargin: Number(profitMargin.toFixed(2)),
      },
    };
  }

  async getSalesTrends(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const orders = await this.prisma.order.findMany({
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
      select: {
        orderDate: true,
        totalAmount: true,
      },
      orderBy: {
        orderDate: 'asc',
      },
    });

    return orders;
  }

  async getOrderStatus(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const orderStatus = await this.prisma.order.groupBy({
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

    return orderStatus;
  }

  async getMarketplacePerformance(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const marketplacePerformance = await this.prisma.order.groupBy({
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

    return marketplacePerformance;
  }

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

    return Array.from(products.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
  }
  async getExpenseAnalytics(userId: string) {
    const expenses = await this.prisma.expense.findMany({
      where: {
        sku: {
          product: {
            userId,
          },
        },
      },
      select: {
        type: true,
        amount: true,
      },
    });

    const breakdown = new Map<string, number>();
    let totalExpenses = 0;

    for (const expense of expenses) {
      const amount = Number(expense.amount);

      totalExpenses += amount;
      breakdown.set(expense.type, (breakdown.get(expense.type) ?? 0) + amount);
    }

    return {
      totalExpenses: Number(totalExpenses.toFixed(2)),
      breakdown: Array.from(breakdown, ([type, amount]) => ({
        type,
        amount: Number(amount.toFixed(2)),
      })),
    };
  }
}
