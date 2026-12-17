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

  async getSalesTrends(userId: string) {
    const endDate = new Date();
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 29);
    startDate.setHours(0, 0, 0, 0);

    const orders = await this.prisma.order.findMany({
      where: {
        userId,
        orderStatus: OrderStatus.DELIVERED,
        orderDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        orderDate: true,
        totalAmount: true,
      },
      orderBy: {
        orderDate: 'asc',
      },
    });

    const trends = new Map<string, { revenue: number; orders: number }>();

    for (const order of orders) {
      const date = order.orderDate.toISOString().slice(0, 10);
      const current = trends.get(date) ?? { revenue: 0, orders: 0 };

      current.revenue += Number(order.totalAmount);
      current.orders += 1;

      trends.set(date, current);
    }

    return Array.from(trends, ([date, values]) => ({
      date,
      revenue: Number(values.revenue.toFixed(2)),
      orders: values.orders,
    }));
  }

  async getOrderStatus(userId: string) {
    const statuses = await this.prisma.order.groupBy({
      by: ['orderStatus'],
      where: { userId },
      _count: {
        _all: true,
      },
    });

    return {
      totalOrders: statuses.reduce(
        (total, item) => total + item._count._all,
        0,
      ),
      breakdown: statuses.map((item) => ({
        status: item.orderStatus,
        count: item._count._all,
      })),
    };
  }

  async getMarketplacePerformance(userId: string) {
    const performance = await this.prisma.order.groupBy({
      by: ['marketplace'],
      where: {
        userId,
        orderStatus: OrderStatus.DELIVERED,
      },
      _count: {
        _all: true,
      },
      _sum: {
        totalAmount: true,
      },
    });

    return performance.map((item) => ({
      marketplace: item.marketplace,
      totalOrders: item._count._all,
      revenue: Number(item._sum.totalAmount ?? 0),
    }));
  }

  async getTopProducts(userId: string) {
    const items = await this.prisma.orderItem.findMany({
      where: {
        order: {
          userId,
          orderStatus: OrderStatus.DELIVERED,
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

    for (const item of items) {
      const product = item.marketplaceListing.sku.product;

      const current = products.get(product.id) ?? {
        productId: product.id,
        productName: product.name,
        unitsSold: 0,
        revenue: 0,
      };

      current.unitsSold += item.quantity;
      current.revenue += item.quantity * Number(item.unitPrice);

      products.set(product.id, current);
    }

    return Array.from(products.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)
      .map((product) => ({
        ...product,
        revenue: Number(product.revenue.toFixed(2)),
      }));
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
