import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OrderStatus, Marketplace, ExpenseType } from '@prisma/client';
import { AnalyticsService } from './analytics.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AnalyticsService', () => {
  const prismaMock = {
    order: {
      count: vi.fn(),
      aggregate: vi.fn(),
      findMany: vi.fn(),
      groupBy: vi.fn(),
    },
    orderItem: {
      findMany: vi.fn(),
    },
    expense: {
      aggregate: vi.fn(),
      findMany: vi.fn(),
      groupBy: vi.fn(),
    },
  };

  const createService = () =>
    new AnalyticsService(prismaMock as unknown as PrismaService);

  let service: AnalyticsService;

  beforeEach(() => {
    vi.clearAllMocks();

    prismaMock.orderItem.findMany.mockResolvedValue([
      {
        quantity: 5,
        marketplaceListing: {
          sku: {
            costPrice: 100,
          },
        },
      },
    ]);

    service = createService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getOverview', () => {
    it('should calculate dashboard overview', async () => {
      prismaMock.order.count
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1);

      prismaMock.order.aggregate.mockResolvedValue({
        _sum: { totalAmount: 5000 },
      });

      prismaMock.expense.aggregate.mockResolvedValue({
        _sum: { amount: 500 },
      });

      const result = await service.getOverview('user-1');

      expect(result).toBeDefined();
      expect(prismaMock.order.count).toHaveBeenCalledTimes(5);
      expect(prismaMock.order.aggregate).toHaveBeenCalled();
      expect(prismaMock.orderItem.findMany).toHaveBeenCalled();
      expect(prismaMock.expense.aggregate).toHaveBeenCalled();
    });
  });

  describe('getSalesTrends', () => {
    it('should return sales trends for delivered orders', async () => {
      const orders = [
        {
          orderDate: new Date('2026-12-15T10:00:00.000Z'),
          totalAmount: 1000,
        },
        {
          orderDate: new Date('2026-12-15T14:00:00.000Z'),
          totalAmount: 500,
        },
      ];

      prismaMock.order.findMany.mockResolvedValue(orders);

      const result = await service.getSalesTrends('user-1');

      expect(result).toEqual(orders);

      expect(prismaMock.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-1',
            orderStatus: OrderStatus.DELIVERED,
          }),
          orderBy: {
            orderDate: 'asc',
          },
        }),
      );
    });

    it('should apply the selected reporting period', async () => {
      prismaMock.order.findMany.mockResolvedValue([]);

      await service.getSalesTrends('user-1', '7d');

      expect(prismaMock.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-1',
            orderStatus: OrderStatus.DELIVERED,
            orderDate: {
              gte: expect.any(Date),
              lte: expect.any(Date),
            },
          }),
        }),
      );
    });
  });

  describe('getOrderStatus', () => {
    it('should return order status groupBy results', async () => {
      const orderStatuses = [
        {
          orderStatus: OrderStatus.DELIVERED,
          _count: { _all: 5 },
        },
        {
          orderStatus: OrderStatus.CANCELLED,
          _count: { _all: 2 },
        },
      ];

      prismaMock.order.groupBy.mockResolvedValue(orderStatuses);

      const result = await service.getOrderStatus('user-1');

      expect(result).toEqual(orderStatuses);
      expect(result).toHaveLength(2);
    });
  });

  describe('getMarketplacePerformance', () => {
    it('should return raw marketplace groupBy results', async () => {
      const performance = [
        {
          marketplace: Marketplace.AMAZON,
          _count: { _all: 3 },
          _sum: { totalAmount: 3000 },
        },
      ];

      prismaMock.order.groupBy.mockResolvedValue(performance);

      const result = await service.getMarketplacePerformance('user-1');

      expect(result).toEqual(performance);

      expect(prismaMock.order.groupBy).toHaveBeenCalledWith(
        expect.objectContaining({
          by: ['marketplace'],
          where: expect.objectContaining({
            userId: 'user-1',
            orderStatus: OrderStatus.DELIVERED,
          }),
        }),
      );
    });

    it('should apply the selected reporting period', async () => {
      prismaMock.order.groupBy.mockResolvedValue([]);

      await service.getMarketplacePerformance('user-1', '7d');

      expect(prismaMock.order.groupBy).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-1',
            orderDate: {
              gte: expect.any(Date),
              lte: expect.any(Date),
            },
          }),
        }),
      );
    });
  });

  describe('getTopProducts', () => {
    it('should return products ranked by revenue', async () => {
      const orderItems = [
        {
          quantity: 2,
          unitPrice: 100,
          marketplaceListing: {
            sku: {
              product: {
                id: 'product-1',
                name: 'Product A',
              },
            },
          },
        },
        {
          quantity: 3,
          unitPrice: 200,
          marketplaceListing: {
            sku: {
              product: {
                id: 'product-2',
                name: 'Product B',
              },
            },
          },
        },
      ];

      prismaMock.orderItem.findMany.mockResolvedValue(orderItems);

      const result = await service.getTopProducts('user-1');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        productId: 'product-2',
        productName: 'Product B',
        unitsSold: 3,
        revenue: 600,
      });
      expect(result[1]!.revenue).toBe(200);
    });
  });
  describe('getExpenseAnalytics', () => {
    it('should return expense groupBy results', async () => {
      const expenses = [
        {
          type: ExpenseType.SHIPPING,
          _sum: { amount: 150 },
          _count: { _all: 2 },
        },
        {
          type: ExpenseType.PACKAGING,
          _sum: { amount: 75 },
          _count: { _all: 1 },
        },
      ];

      prismaMock.expense.groupBy.mockResolvedValue(expenses);

      const result = await service.getExpenseAnalytics('user-1');

      expect(result).toEqual(expenses);
      expect(result).toHaveLength(2);

      expect(prismaMock.expense.groupBy).toHaveBeenCalledWith(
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

  describe('getProfitTrends', () => {
    it('should calculate daily revenue, product cost, expenses, and net profit', async () => {
      prismaMock.order.findMany.mockResolvedValue([
        {
          orderDate: new Date(2026, 11, 10, 10, 0, 0),
          totalAmount: 1000,
          items: [
            {
              quantity: 2,
              marketplaceListing: {
                sku: {
                  costPrice: 200,
                },
              },
            },
          ],
        },
      ]);

      prismaMock.expense.findMany.mockResolvedValue([
        {
          expenseDate: new Date(2026, 11, 10, 12, 0, 0),
          amount: 100,
        },
      ]);

      const result = await service.getProfitTrends('user-1', 'all');

      expect(result).toEqual([
        {
          date: '2026-12-10',
          revenue: 1000,
          productCost: 400,
          expenses: 100,
          netProfit: 500,
        },
      ]);
    });

    it('should return an empty array when there are no orders or expenses', async () => {
      prismaMock.order.findMany.mockResolvedValue([]);
      prismaMock.expense.findMany.mockResolvedValue([]);

      const result = await service.getProfitTrends('user-1', 'all');

      expect(result).toEqual([]);
    });

    it('should apply the selected reporting period', async () => {
      prismaMock.order.findMany.mockResolvedValue([]);
      prismaMock.expense.findMany.mockResolvedValue([]);

      await service.getProfitTrends('user-1', '7d');

      expect(prismaMock.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-1',
            orderStatus: OrderStatus.DELIVERED,
            orderDate: {
              gte: expect.any(Date),
              lte: expect.any(Date),
            },
          }),
        }),
      );

      expect(prismaMock.expense.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            expenseDate: {
              gte: expect.any(Date),
              lte: expect.any(Date),
            },
          }),
        }),
      );
    });
  });
});
