import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OrderStatus } from '@prisma/client';
import { AnalyticsTrendsService } from './services/analytics-trends.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AnalyticsTrendsService', () => {
  const prismaMock = {
    order: {
      findMany: vi.fn(),
    },
    expense: {
      findMany: vi.fn(),
    },
  };

  let service: AnalyticsTrendsService;

  beforeEach(() => {
    vi.clearAllMocks();

    service = new AnalyticsTrendsService(
      prismaMock as unknown as PrismaService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSalesTrends', () => {
    it('should return delivered order records sorted by date', async () => {
      const orders = [
        {
          orderDate: new Date('2026-12-15T10:00:00.000Z'),
          totalAmount: 1000,
        },
        {
          orderDate: new Date('2026-12-16T10:00:00.000Z'),
          totalAmount: 1500,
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
          orderBy: { orderDate: 'asc' },
        }),
      );
    });

    it('should apply the selected reporting period', async () => {
      prismaMock.order.findMany.mockResolvedValue([]);

      await service.getSalesTrends('user-1', '7d');

      expect(prismaMock.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            orderDate: {
              gte: expect.any(Date),
              lte: expect.any(Date),
            },
          }),
        }),
      );
    });
  });

  describe('getProfitTrends', () => {
    it('should calculate daily revenue, product cost, expenses and net profit', async () => {
      const firstDay = new Date(2026, 11, 15, 10);
      const secondDay = new Date(2026, 11, 17, 10);

      prismaMock.order.findMany.mockResolvedValue([
        {
          orderDate: firstDay,
          totalAmount: 1000,
          items: [
            {
              quantity: 2,
              marketplaceListing: {
                sku: { costPrice: 100 },
              },
            },
          ],
        },
        {
          orderDate: secondDay,
          totalAmount: 500,
          items: [
            {
              quantity: 1,
              marketplaceListing: {
                sku: { costPrice: 100 },
              },
            },
          ],
        },
      ]);

      prismaMock.expense.findMany.mockResolvedValue([
        {
          expenseDate: firstDay,
          amount: 50,
        },
        {
          expenseDate: new Date(2026, 11, 16, 12),
          amount: 25,
        },
      ]);

      const result = await service.getProfitTrends('user-1', 'all');

      expect(result).toEqual([
        {
          date: '2026-12-15',
          revenue: 1000,
          productCost: 200,
          expenses: 50,
          netProfit: 750,
        },
        {
          date: '2026-12-16',
          revenue: 0,
          productCost: 0,
          expenses: 25,
          netProfit: -25,
        },
        {
          date: '2026-12-17',
          revenue: 500,
          productCost: 100,
          expenses: 0,
          netProfit: 400,
        },
      ]);
    });

    it('should scope order and expense queries to the seller', async () => {
      prismaMock.order.findMany.mockResolvedValue([]);
      prismaMock.expense.findMany.mockResolvedValue([]);

      await service.getProfitTrends('user-1', 'all');

      expect(prismaMock.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-1',
            orderStatus: OrderStatus.DELIVERED,
          }),
        }),
      );

      expect(prismaMock.expense.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            sku: {
              product: {
                userId: 'user-1',
              },
            },
          },
        }),
      );
    });

    it('should return an empty array when no records exist for all time', async () => {
      prismaMock.order.findMany.mockResolvedValue([]);
      prismaMock.expense.findMany.mockResolvedValue([]);

      const result = await service.getProfitTrends('user-1', 'all');

      expect(result).toEqual([]);
    });
  });
});
