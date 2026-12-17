import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AnalyticsBreakdownService } from './services/analytics-breakdown.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AnalyticsBreakdownService', () => {
  const prisma = {
    order: {
      groupBy: vi.fn(),
    },
    orderItem: {
      findMany: vi.fn(),
    },
    expense: {
      groupBy: vi.fn(),
    },
  };

  let service: AnalyticsBreakdownService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AnalyticsBreakdownService(prisma as unknown as PrismaService);
  });

  it('should return order counts grouped by status', async () => {
    const result = [
      { orderStatus: 'DELIVERED', _count: { _all: 5 } },
      { orderStatus: 'CANCELLED', _count: { _all: 2 } },
    ];

    prisma.order.groupBy.mockResolvedValue(result);

    await expect(service.getOrderStatus('user-1')).resolves.toEqual(result);

    expect(prisma.order.groupBy).toHaveBeenCalledWith(
      expect.objectContaining({
        by: ['orderStatus'],
        where: expect.objectContaining({
          userId: 'user-1',
        }),
      }),
    );
  });

  it('should return marketplace performance grouped by marketplace', async () => {
    const result = [
      {
        marketplace: 'AMAZON',
        _count: { _all: 5 },
        _sum: { totalAmount: 5000 },
      },
    ];

    prisma.order.groupBy.mockResolvedValue(result);

    await expect(service.getMarketplacePerformance('user-1')).resolves.toEqual(
      result,
    );

    expect(prisma.order.groupBy).toHaveBeenCalledWith(
      expect.objectContaining({
        by: ['marketplace'],
        where: expect.objectContaining({
          userId: 'user-1',
          orderStatus: 'DELIVERED',
        }),
      }),
    );
  });

  it('should return top products ranked by revenue', async () => {
    prisma.orderItem.findMany.mockResolvedValue([
      {
        quantity: 2,
        unitPrice: 100,
        marketplaceListing: {
          sku: {
            product: { id: 'product-1', name: 'Product A' },
          },
        },
      },
      {
        quantity: 1,
        unitPrice: 300,
        marketplaceListing: {
          sku: {
            product: { id: 'product-2', name: 'Product B' },
          },
        },
      },
    ]);

    const result = await service.getTopProducts('user-1');

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          productId: 'product-2',
          productName: 'Product B',
          unitsSold: 1,
          revenue: 300,
        }),
        expect.objectContaining({
          productId: 'product-1',
          productName: 'Product A',
          unitsSold: 2,
          revenue: 200,
        }),
      ]),
    );

    expect(result[0]!.productId).toBe('product-2');

    expect(prisma.orderItem.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          order: expect.objectContaining({
            userId: 'user-1',
            orderStatus: 'DELIVERED',
          }),
        }),
      }),
    );
  });

  it('should return expenses grouped by type', async () => {
    const result = [
      {
        type: 'SHIPPING',
        _sum: { amount: 500 },
        _count: { _all: 3 },
      },
    ];

    prisma.expense.groupBy.mockResolvedValue(result);

    await expect(service.getExpenseAnalytics('user-1')).resolves.toEqual(
      result,
    );

    expect(prisma.expense.groupBy).toHaveBeenCalledWith(
      expect.objectContaining({
        by: ['type'],
        where: expect.objectContaining({
          sku: {
            product: {
              userId: 'user-1',
            },
          },
        }),
      }),
    );
  });
});
