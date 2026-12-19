import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AnalyticsQueryDto } from '../dto/analytics-query.dto.js';
import { getAnalyticsDateRange } from '../utils/analytics-date-range.util.js';

@Injectable()
export class AnalyticsTrendsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns delivered order records within the selected reporting period.
   */
  async getSalesTrends(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    return this.prisma.order.findMany({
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
  }

  /**
   * Calculates daily revenue, product cost, expenses and net profit.
   * Profit is null for a day when required revenue or cost data is missing.
   */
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
          userId,
          ...(dateFilter && { expenseDate: dateFilter }),
        },
        select: {
          expenseDate: true,
          amount: true,
        },
      }),
    ]);

    // Group records by calendar date using the server's local timezone.
    const getDateKey = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    type DailyData = {
      date: string;
      revenue: number | null;
      productCost: number | null;
      expenses: number;
      netProfit: number | null;
    };

    const dailyData = new Map<string, DailyData>();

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

      const revenue = order.totalAmount;
      const hasCompleteCost = order.items.every(
        (item) =>
          item.marketplaceListing?.sku.costPrice !== null &&
          item.marketplaceListing?.sku.costPrice !== undefined,
      );

      const productCost = hasCompleteCost
        ? order.items.reduce(
            (total, item) =>
              total +
              Number(item.marketplaceListing!.sku.costPrice) * item.quantity,
            0,
          )
        : null;

      // Preserve missing values instead of treating them as zero.
      day.revenue =
        day.revenue === null || revenue === null
          ? null
          : day.revenue + Number(revenue);

      day.productCost =
        day.productCost === null || productCost === null
          ? null
          : day.productCost + productCost;

      day.netProfit =
        day.netProfit === null || revenue === null || productCost === null
          ? null
          : day.netProfit + Number(revenue) - productCost;
    }

    for (const expense of expenses) {
      const day = getOrCreateDay(expense.expenseDate);

      day.expenses += Number(expense.amount);

      if (day.netProfit !== null) {
        day.netProfit -= Number(expense.amount);
      }
    }

    // Include zero-activity dates so charts have a continuous date range.
    const sortedDates = [...dailyData.keys()].sort();
    const firstDate = startDate ?? sortedDates[0];
    const lastDate = endDate ?? sortedDates.at(-1);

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
        revenue: day.revenue === null ? null : Number(day.revenue.toFixed(2)),
        productCost:
          day.productCost === null ? null : Number(day.productCost.toFixed(2)),
        expenses: Number(day.expenses.toFixed(2)),
        netProfit:
          day.netProfit === null ? null : Number(day.netProfit.toFixed(2)),
      }));
  }
}
