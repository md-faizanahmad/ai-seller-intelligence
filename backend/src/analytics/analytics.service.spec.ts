import { Test, TestingModule } from '@nestjs/testing';
import { OrderStatus, Marketplace, ExpenseType } from '@prisma/client';
import { AnalyticsService } from './analytics.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  const prismaMock = {
    order: {
      count: jest.fn(),
      aggregate: jest.fn(),
      findMany: jest.fn(),
      groupBy: jest.fn(),
    },
    orderItem: {
      findMany: jest.fn(),
    },
    expense: {
      aggregate: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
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

      prismaMock.order.findMany.mockResolvedValue([
        {
          items: [
            {
              quantity: 5,
              marketplaceListing: {
                sku: { costPrice: 100 },
              },
            },
          ],
        },
      ]);

      prismaMock.expense.aggregate.mockResolvedValue({
        _sum: { amount: 500 },
      });

      const result = await service.getOverview('user-1');

      expect(result).toBeDefined();
      expect(prismaMock.order.count).toHaveBeenCalled();
      expect(prismaMock.order.aggregate).toHaveBeenCalled();
      expect(prismaMock.expense.aggregate).toHaveBeenCalled();
    });
  });

  describe('getSalesTrends', () => {
    it('should return daily sales trends', async () => {
      prismaMock.order.findMany.mockResolvedValue([
        {
          orderDate: new Date('2026-12-15T10:00:00.000Z'),
          totalAmount: 1000,
        },
        {
          orderDate: new Date('2026-12-15T14:00:00.000Z'),
          totalAmount: 500,
        },
      ]);

      const result = await service.getSalesTrends('user-1');

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(
        expect.objectContaining({
          revenue: 1500,
          orders: 2,
        }),
      );

      expect(prismaMock.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-1',
            orderStatus: OrderStatus.DELIVERED,
          }),
        }),
      );
    });
  });

  describe('getOrderStatus', () => {
    it('should return order status breakdown', async () => {
      prismaMock.order.groupBy.mockResolvedValue([
        {
          orderStatus: OrderStatus.DELIVERED,
          _count: { _all: 5 },
        },
        {
          orderStatus: OrderStatus.CANCELLED,
          _count: { _all: 2 },
        },
      ]);

      const result = await service.getOrderStatus('user-1');

      expect(result.totalOrders).toBe(7);
      expect(result.breakdown).toHaveLength(2);
    });
  });

  describe('getMarketplacePerformance', () => {
    it('should return marketplace revenue and order counts', async () => {
      prismaMock.order.groupBy.mockResolvedValue([
        {
          marketplace: Marketplace.AMAZON,
          _count: { _all: 3 },
          _sum: { totalAmount: 3000 },
        },
      ]);

      const result = await service.getMarketplacePerformance('user-1');

      expect(result).toEqual([
        {
          marketplace: Marketplace.AMAZON,
          totalOrders: 3,
          revenue: 3000,
        },
      ]);
    });
  });

  describe('getTopProducts', () => {
    it('should return products ranked by revenue', async () => {
      prismaMock.orderItem.findMany.mockResolvedValue([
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
      ]);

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
    it('should return total expenses and breakdown by type', async () => {
      prismaMock.expense.findMany.mockResolvedValue([
        {
          type: ExpenseType.SHIPPING,
          amount: 100,
        },
        {
          type: ExpenseType.SHIPPING,
          amount: 50,
        },
        {
          type: ExpenseType.PACKAGING,
          amount: 75,
        },
      ]);

      const result = await service.getExpenseAnalytics('user-1');

      expect(result.totalExpenses).toBe(225);
      expect(result.breakdown).toEqual(
        expect.arrayContaining([
          {
            type: ExpenseType.SHIPPING,
            amount: 150,
          },
          {
            type: ExpenseType.PACKAGING,
            amount: 75,
          },
        ]),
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
  });
});
