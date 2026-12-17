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

  async getExpenseAnalytics(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const expenses = await this.prisma.expense.groupBy({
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

    return expenses;
  }

  async getProfitTrends(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const dateFilter =
      startDate && endDate ? { gte: startDate, lte: endDate } : undefined;

    const [orders, expenses] = await Promise.all([
      this.prisma.order.findMany({
        where: {
          userId,
          orderStatus: OrderStatus.DELIVERED,
          ...(dateFilter && { orderDate: dateFilter }),
        },
        select: {
          orderDate: true,
          totalAmount: true,
          items: {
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
          },
        },
      }),
      this.prisma.expense.findMany({
        where: {
          sku: {
            product: {
              userId,
            },
          },
          ...(dateFilter && { expenseDate: dateFilter }),
        },
        select: {
          expenseDate: true,
          amount: true,
        },
      }),
    ]);

    const getDateKey = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    const dailyData = new Map<
      string,
      {
        date: string;
        revenue: number;
        productCost: number;
        expenses: number;
        netProfit: number;
      }
    >();

    const getOrCreateDay = (date: Date) => {
      const dateKey = getDateKey(date);

      if (!dailyData.has(dateKey)) {
        dailyData.set(dateKey, {
          date: dateKey,
          revenue: 0,
          productCost: 0,
          expenses: 0,
          netProfit: 0,
        });
      }

      return dailyData.get(dateKey)!;
    };

    for (const order of orders) {
      const day = getOrCreateDay(order.orderDate);

      const revenue = Number(order.totalAmount);

      const productCost = order.items.reduce(
        (total, item) =>
          total + Number(item.marketplaceListing.sku.costPrice) * item.quantity,
        0,
      );

      day.revenue += revenue;
      day.productCost += productCost;
      day.netProfit += revenue - productCost;
    }

    for (const expense of expenses) {
      const day = getOrCreateDay(expense.expenseDate);

      day.expenses += Number(expense.amount);
      day.netProfit -= Number(expense.amount);
    }

    const firstDate = startDate ?? [...dailyData.keys()].sort()[0];

    const lastDate = endDate ?? [...dailyData.keys()].sort().at(-1);

    if (firstDate && lastDate) {
      const currentDate = new Date(firstDate);
      currentDate.setHours(0, 0, 0, 0);

      const finalDate = new Date(lastDate);
      finalDate.setHours(0, 0, 0, 0);

      while (currentDate <= finalDate) {
        getOrCreateDay(currentDate);
        currentDate.setDate(currentDate.getDate() + 1);
      }
    }

    return Array.from(dailyData.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((day) => ({
        ...day,
        revenue: Number(day.revenue.toFixed(2)),
        productCost: Number(day.productCost.toFixed(2)),
        expenses: Number(day.expenses.toFixed(2)),
        netProfit: Number(day.netProfit.toFixed(2)),
      }));
  }
}
