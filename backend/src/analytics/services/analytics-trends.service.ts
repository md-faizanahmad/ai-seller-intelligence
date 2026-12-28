import { Injectable } from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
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

    const where: Prisma.OrderWhereInput = {
      userId,
      orderStatus: OrderStatus.DELIVERED,
      ...(startDate &&
        endDate && {
          orderDate: {
            gte: startDate,
            lte: endDate,
          },
        }),
    };

    const orders = await this.prisma.order.findMany({
      where,
      select: {
        orderDate: true,
        totalAmount: true,
      },
      orderBy: {
        orderDate: 'asc',
      },
    });

    return orders.map((order) => ({
      date: this.getDateKey(order.orderDate),
      revenue: order.totalAmount === null ? null : Number(order.totalAmount),
    }));
  }

  /**
   * Returns daily profitability trends.
   *
   * Product cost and expenses are unavailable in the current Prisma schema.
   * Therefore, net profit and related cost metrics are returned as null.
   */
  async getProfitTrends(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const where: Prisma.OrderWhereInput = {
      userId,
      orderStatus: OrderStatus.DELIVERED,
      ...(startDate &&
        endDate && {
          orderDate: {
            gte: startDate,
            lte: endDate,
          },
        }),
    };

    const orders = await this.prisma.order.findMany({
      where,
      select: {
        orderDate: true,
        totalAmount: true,
      },
      orderBy: {
        orderDate: 'asc',
      },
    });

    type DailyData = {
      date: string;
      revenue: number | null;
      productCost: null;
      expenses: null;
      netProfit: null;
    };

    const dailyData = new Map<string, DailyData>();

    const getOrCreateDay = (date: Date): DailyData => {
      const dateKey = this.getDateKey(date);

      if (!dailyData.has(dateKey)) {
        dailyData.set(dateKey, {
          date: dateKey,
          revenue: 0,
          productCost: null,
          expenses: null,
          netProfit: null,
        });
      }

      return dailyData.get(dateKey)!;
    };

    for (const order of orders) {
      const day = getOrCreateDay(order.orderDate);

      // Preserve missing revenue instead of treating it as zero.
      day.revenue =
        day.revenue === null || order.totalAmount === null
          ? null
          : day.revenue + Number(order.totalAmount);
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
        date: day.date,
        revenue: day.revenue === null ? null : Number(day.revenue.toFixed(2)),
        productCost: day.productCost,
        expenses: day.expenses,
        netProfit: day.netProfit,
      }));
  }

  /**
   * Formats a date as YYYY-MM-DD.
   */
  private getDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
