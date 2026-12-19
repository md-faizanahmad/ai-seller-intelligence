import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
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

      // Count non-null totals to detect incomplete revenue data.
      this.prisma.order.aggregate({
        where: {
          userId,
          orderStatus: OrderStatus.DELIVERED,
          ...(orderDateFilter && { orderDate: orderDateFilter }),
        },
        _sum: {
          totalAmount: true,
        },
        _count: {
          totalAmount: true,
        },
      }),

      // Listing and cost price are optional in imported order records.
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

      // Expenses belong directly to the user, even without a linked SKU.
      this.prisma.expense.aggregate({
        where: {
          userId,
          ...(expenseDateFilter && {
            expenseDate: expenseDateFilter,
          }),
        },
        _sum: {
          amount: true,
        },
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

    // Profit cannot be calculated reliably when any item's cost is missing.
    const productCostIsComplete = deliveredItems.every(
      (item) =>
        item.marketplaceListing?.sku.costPrice !== null &&
        item.marketplaceListing?.sku.costPrice !== undefined,
    );

    const productCost = productCostIsComplete
      ? deliveredItems.reduce(
          (total, item) =>
            total +
            Number(item.marketplaceListing!.sku.costPrice) * item.quantity,
          0,
        )
      : null;

    const totalExpenses = Number(expenses._sum.amount ?? 0);

    const profitabilityIsComplete = revenue !== null && productCost !== null;

    const netProfit = profitabilityIsComplete
      ? revenue - productCost - totalExpenses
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
        productCost,
        netProfit,
        profitMargin,
        isComplete: profitabilityIsComplete,
      },
    };
  }
}
