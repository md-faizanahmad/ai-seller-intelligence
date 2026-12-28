import { Injectable } from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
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
      startDate && endDate
        ? {
            gte: startDate,
            lte: endDate,
          }
        : undefined;

    const orderWhere: Prisma.OrderWhereInput = {
      userId,
      ...(orderDateFilter && {
        orderDate: orderDateFilter,
      }),
    };

    const deliveredOrderWhere: Prisma.OrderWhereInput = {
      ...orderWhere,
      orderStatus: OrderStatus.DELIVERED,
    };

    const [
      totalOrders,
      deliveredOrders,
      cancelledOrders,
      returnedOrders,
      rtoOrders,
      deliveredRevenue,
      deliveredItems,
    ] = await Promise.all([
      this.prisma.order.count({
        where: orderWhere,
      }),

      this.prisma.order.count({
        where: deliveredOrderWhere,
      }),

      this.prisma.order.count({
        where: {
          ...orderWhere,
          orderStatus: OrderStatus.CANCELLED,
        },
      }),

      this.prisma.order.count({
        where: {
          ...orderWhere,
          orderStatus: OrderStatus.RETURNED,
        },
      }),

      this.prisma.order.count({
        where: {
          ...orderWhere,
          orderStatus: {
            in: [OrderStatus.RTO, OrderStatus.RTO_INITIATED],
          },
        },
      }),

      this.prisma.order.aggregate({
        where: deliveredOrderWhere,
        _sum: {
          totalAmount: true,
        },
        _count: {
          totalAmount: true,
        },
      }),

      this.prisma.orderItem.findMany({
        where: {
          order: deliveredOrderWhere,
        },
        select: {
          quantity: true,
        },
      }),
    ]);

    const revenueIsComplete =
      deliveredRevenue._count.totalAmount === deliveredOrders;

    const totalRevenue = revenueIsComplete
      ? Number(deliveredRevenue._sum.totalAmount ?? 0)
      : null;

    const unitsSold = deliveredItems.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    // Product cost and expenses are not available in the current schema.
    // Do not calculate or assume profitability without reliable cost data.
    const productCost: number | null = null;
    const totalExpenses: number | null = null;
    const netProfit: number | null = null;
    const profitMargin: number | null = null;

    return {
      sales: {
        totalRevenue,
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
        profitMargin,
        isComplete: false,
      },
    };
  }
}
