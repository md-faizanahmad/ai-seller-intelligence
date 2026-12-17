import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OrderStatus } from '@prisma/client';
import { AnalyticsOverviewService } from './services/analytics-overview.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AnalyticsOverviewService', () => {
  const prismaMock = {
    order: {
      count: vi.fn(),
      aggregate: vi.fn(),
    },
    orderItem: {
      findMany: vi.fn(),
    },
    expense: {
      aggregate: vi.fn(),
    },
  };

  let service: AnalyticsOverviewService;

  beforeEach(() => {
    vi.clearAllMocks();

    service = new AnalyticsOverviewService(
      prismaMock as unknown as PrismaService,
    );

    prismaMock.order.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(1);

    prismaMock.order.aggregate.mockResolvedValue({
      _sum: { totalAmount: 5000 },
    });

    prismaMock.orderItem.findMany.mockResolvedValue([
      {
        quantity: 5,
        marketplaceListing: {
          sku: { costPrice: 100 },
        },
      },
    ]);

    prismaMock.expense.aggregate.mockResolvedValue({
      _sum: { amount: 500 },
    });
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should calculate dashboard overview correctly', async () => {
    const result = await service.getOverview('user-1');

    expect(result).toEqual({
      sales: {
        totalRevenue: 5000,
        totalOrders: 10,
        unitsSold: 5,
      },
      orderStatus: {
        delivered: 5,
        cancelled: 2,
        returned: 1,
        rto: 1,
      },
      expenses: {
        total: 500,
      },
      profitability: {
        productCost: 500,
        netProfit: 4000,
        profitMargin: 80,
      },
    });
  });

  it('should scope all queries to the authenticated seller', async () => {
    await service.getOverview('user-1');

    expect(prismaMock.order.count).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId: 'user-1' }),
      }),
    );

    expect(prismaMock.order.aggregate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: 'user-1',
          orderStatus: OrderStatus.DELIVERED,
        }),
      }),
    );

    expect(prismaMock.orderItem.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          order: expect.objectContaining({
            userId: 'user-1',
            orderStatus: OrderStatus.DELIVERED,
          }),
        }),
      }),
    );

    expect(prismaMock.expense.aggregate).toHaveBeenCalledWith(
      expect.objectContaining({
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

  it('should return zero profit margin when revenue is zero', async () => {
    prismaMock.order.aggregate.mockResolvedValue({
      _sum: { totalAmount: null },
    });

    prismaMock.orderItem.findMany.mockResolvedValue([]);

    prismaMock.expense.aggregate.mockResolvedValue({
      _sum: { amount: 100 },
    });

    const result = await service.getOverview('user-1');

    expect(result.sales.totalRevenue).toBe(0);
    expect(result.profitability.productCost).toBe(0);
    expect(result.profitability.netProfit).toBe(-100);
    expect(result.profitability.profitMargin).toBe(0);
  });

  it('should apply the selected reporting period to date filters', async () => {
    await service.getOverview('user-1', '7d');

    expect(prismaMock.order.count).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          orderDate: expect.objectContaining({
            gte: expect.any(Date),
            lte: expect.any(Date),
          }),
        }),
      }),
    );

    expect(prismaMock.expense.aggregate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          expenseDate: expect.objectContaining({
            gte: expect.any(Date),
            lte: expect.any(Date),
          }),
        }),
      }),
    );
  });
});
