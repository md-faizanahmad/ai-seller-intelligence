import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrderStatus, Prisma } from '@prisma/client';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(userId: string) {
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
        where: { userId },
      }),

      this.prisma.order.count({
        where: { userId, orderStatus: OrderStatus.DELIVERED },
      }),

      this.prisma.order.count({
        where: { userId, orderStatus: OrderStatus.CANCELLED },
      }),

      this.prisma.order.count({
        where: { userId, orderStatus: OrderStatus.RETURNED },
      }),

      this.prisma.order.count({
        where: {
          userId,
          orderStatus: {
            in: [OrderStatus.RTO, OrderStatus.RTO_INITIATED],
          },
        },
      }),

      this.prisma.order.aggregate({
        where: { userId, orderStatus: OrderStatus.DELIVERED },
        _sum: { totalAmount: true },
      }),

      this.prisma.orderItem.findMany({
        where: {
          order: {
            userId,
            orderStatus: OrderStatus.DELIVERED,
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
            product: { userId },
          },
        },
        _sum: { amount: true },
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
}
