import { Injectable } from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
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
   * Returns delivered order counts and revenue grouped by customer location.
   */
  async getCustomerLocation(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const where = {
      userId,
      orderStatus: OrderStatus.DELIVERED,
      customerCity: { not: null },
      customerState: { not: null },
      ...(startDate &&
        endDate && {
          orderDate: {
            gte: startDate,
            lte: endDate,
          },
        }),
    };

    const [byCity, byState, byCountry] = await Promise.all([
      this.prisma.order.groupBy({
        by: ['customerCity'],
        where,
        _count: { _all: true },
        _sum: { totalAmount: true },
        orderBy: { _count: { id: 'desc' } },
      }),

      this.prisma.order.groupBy({
        by: ['customerState'],
        where,
        _count: { _all: true },
        _sum: { totalAmount: true },
        orderBy: { _count: { id: 'desc' } },
      }),

      this.prisma.order.groupBy({
        by: ['customerCountry'],
        where: {
          ...where,
          customerCountry: { not: null },
        },
        _count: { _all: true },
        _sum: { totalAmount: true },
        orderBy: { _count: { id: 'desc' } },
      }),
    ]);

    return {
      byCity,
      byState,
      byCountry,
    };
  }

  /**
   * Returns delivered order counts and revenue grouped by payment method.
   */

  /**
   * Returns delivered order counts, revenue, and item quantities
   * grouped by payment method.
   */
  async getPaymentMethod(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    const { startDate, endDate } = getAnalyticsDateRange(period);

    const where: Prisma.OrderWhereInput = {
      userId,
      orderStatus: OrderStatus.DELIVERED,
      paymentMethod: { not: null },
      ...(startDate &&
        endDate && {
          orderDate: {
            gte: startDate,
            lte: endDate,
          },
        }),
    };

    const [paymentMethods, orderItems] = await Promise.all([
      this.prisma.order.groupBy({
        by: ['paymentMethod'],
        where,
        _count: {
          _all: true,
        },
        _sum: {
          totalAmount: true,
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
      }),

      this.prisma.orderItem.findMany({
        where: {
          order: where,
        },
        select: {
          quantity: true,
          order: {
            select: {
              paymentMethod: true,
            },
          },
        },
      }),
    ]);

    const itemsByPaymentMethod = new Map<string, number>();

    for (const item of orderItems) {
      const method = item.order.paymentMethod;

      if (!method) continue;

      itemsByPaymentMethod.set(
        method,
        (itemsByPaymentMethod.get(method) ?? 0) + item.quantity,
      );
    }

    return paymentMethods.map((payment) => ({
      ...payment,
      totalItems: payment.paymentMethod
        ? (itemsByPaymentMethod.get(payment.paymentMethod) ?? 0)
        : 0,
    }));
  }

  /**
   * Returns the top 10 products ranked by delivered sales revenue.
   *
   * Products are identified using:
   * 1. Linked product ID.
   * 2. Seller SKU when no product is linked.
   * 3. Product name as the final fallback.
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
        productId: true,
        productName: true,
        sellerSku: true,
        quantity: true,
        unitPrice: true,
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const products = new Map<
      string,
      {
        productId: string | null;
        productName: string;
        sellerSku: string | null;
        unitsSold: number;
        revenue: number | null;
      }
    >();

    for (const item of orderItems) {
      const productId = item.product?.id ?? item.productId ?? null;

      const productName =
        item.product?.name ??
        item.productName ??
        item.sellerSku ??
        'Unknown Product';

      const sellerSku = item.sellerSku ?? null;

      const key = productId
        ? `product:${productId}`
        : sellerSku
          ? `sku:${sellerSku}`
          : `name:${productName}`;

      const existing = products.get(key);

      // Revenue cannot be calculated accurately if unit price is missing.
      const itemRevenue =
        item.unitPrice === null ? null : Number(item.unitPrice) * item.quantity;

      if (existing) {
        existing.unitsSold += item.quantity;

        existing.revenue =
          existing.revenue === null || itemRevenue === null
            ? null
            : existing.revenue + itemRevenue;
      } else {
        products.set(key, {
          productId,
          productName,
          sellerSku,
          unitsSold: item.quantity,
          revenue: itemRevenue,
        });
      }
    }

    return Array.from(products.values())
      .sort((a, b) => {
        // Products with unknown revenue are ranked below known revenue.
        if (a.revenue === null) return 1;
        if (b.revenue === null) return -1;

        return b.revenue - a.revenue;
      })
      .slice(0, 10)
      .map((product) => ({
        ...product,
        revenue:
          product.revenue === null ? null : Number(product.revenue.toFixed(2)),
      }));
  }
}
