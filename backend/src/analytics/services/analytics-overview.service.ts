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

      // Revenue includes delivered orders only.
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

      // Fetch delivered items to calculate units sold and product cost.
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

      // Expenses are filtered independently using their expense date.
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

    // Uses the current SKU cost price, not historical cost at order time.
    const productCost = deliveredItems.reduce(
      (total, item) =>
        total + Number(item.marketplaceListing.sku.costPrice) * item.quantity,
      0,
    );

    const totalExpenses = Number(expenses._sum.amount ?? 0);

    // Net profit = delivered revenue - product cost - recorded expenses.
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
}
