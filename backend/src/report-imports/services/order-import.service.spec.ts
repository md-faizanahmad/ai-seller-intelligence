import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Marketplace, Prisma } from '@prisma/client';
import { OrderImportService } from './order-import.service.js';
import { GroupedOrder } from '../mappers/order-group.mapper.js';
import { NormalizedOrderStatus } from '../mappers/normalized-order.mapper.js';

const { mockPrisma, mockTransaction } = vi.hoisted(() => {
  const mockTransaction = vi.fn();

  return {
    mockTransaction,
    mockPrisma: {
      marketplaceListing: {
        findMany: vi.fn(),
      },
      $transaction: mockTransaction,
    },
  };
});

vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

describe('OrderImportService', () => {
  let service: OrderImportService;

  const userId = 'user-uuid-001';

  const createOrder = (
    overrides: Partial<GroupedOrder> = {},
  ): GroupedOrder => ({
    externalOrderId: 'ORDER-1001',
    orderDate: new Date('2026-12-15T10:00:00.000Z'),
    orderStatus: NormalizedOrderStatus.SHIPPED,
    items: [
      {
        sellerSku: 'SKU-001',
        quantity: 2,
        unitPrice: 500,
        lineTotal: 1000,
      },
    ],
    totalAmount: 1000,
    ...overrides,
  });

  beforeEach(() => {
    vi.clearAllMocks();

    service = new OrderImportService(mockPrisma as never);

    mockPrisma.marketplaceListing.findMany.mockResolvedValue([
      {
        id: 'listing-uuid-001',
        sellerSku: 'SKU-001',
      },
      {
        id: 'listing-uuid-002',
        sellerSku: 'SKU-002',
      },
    ]);

    mockTransaction.mockImplementation(
      async (callback: (tx: unknown) => Promise<unknown>) =>
        callback({
          order: {
            findUnique: vi.fn().mockResolvedValue(null),
            create: vi.fn().mockResolvedValue({
              id: 'order-uuid-001',
            }),
          },
        }),
    );
  });

  it('imports an order and its items successfully', async () => {
    const result = await service.importOrders({
      userId,
      marketplace: Marketplace.AMAZON,
      orders: [createOrder()],
    });

    expect(result).toEqual({
      importedOrders: 1,
      importedItems: 1,
      skippedOrders: 0,
      unmatchedSkus: [],
      duplicateOrders: [],
    });

    expect(mockPrisma.marketplaceListing.findMany).toHaveBeenCalled();
    expect(mockTransaction).toHaveBeenCalledOnce();
  });

  it('imports multiple orders in one request', async () => {
    const result = await service.importOrders({
      userId,
      marketplace: Marketplace.AMAZON,
      orders: [
        createOrder(),
        createOrder({
          externalOrderId: 'ORDER-1002',
          items: [
            {
              sellerSku: 'SKU-002',
              quantity: 1,
              unitPrice: 300,
              lineTotal: 300,
            },
          ],
          totalAmount: 300,
        }),
      ],
    });

    expect(result.importedOrders).toBe(2);
    expect(result.importedItems).toBe(2);
    expect(result.skippedOrders).toBe(0);
  });

  it('skips an order containing an unmatched SKU', async () => {
    const result = await service.importOrders({
      userId,
      marketplace: Marketplace.AMAZON,
      orders: [
        createOrder({
          items: [
            {
              sellerSku: 'UNKNOWN-SKU',
              quantity: 1,
              unitPrice: 500,
              lineTotal: 500,
            },
          ],
        }),
      ],
    });

    expect(result.skippedOrders).toBe(1);
    expect(result.importedOrders).toBe(0);
    expect(result.unmatchedSkus).toEqual(['UNKNOWN-SKU']);
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it('skips an order when any item has an unmatched SKU', async () => {
    const result = await service.importOrders({
      userId,
      marketplace: Marketplace.AMAZON,
      orders: [
        createOrder({
          items: [
            {
              sellerSku: 'SKU-001',
              quantity: 1,
              unitPrice: 500,
              lineTotal: 500,
            },
            {
              sellerSku: 'UNKNOWN-SKU',
              quantity: 1,
              unitPrice: 300,
              lineTotal: 300,
            },
          ],
        }),
      ],
    });

    expect(result.skippedOrders).toBe(1);
    expect(result.importedOrders).toBe(0);
    expect(result.unmatchedSkus).toEqual(['UNKNOWN-SKU']);
  });

  it('does not import an existing order', async () => {
    mockTransaction.mockImplementationOnce(
      async (callback: (tx: unknown) => Promise<unknown>) =>
        callback({
          order: {
            findUnique: vi.fn().mockResolvedValue({
              id: 'existing-order-uuid',
            }),
            create: vi.fn(),
          },
        }),
    );

    const result = await service.importOrders({
      userId,
      marketplace: Marketplace.AMAZON,
      orders: [createOrder()],
    });

    expect(result.duplicateOrders).toEqual(['ORDER-1001']);
    expect(result.importedOrders).toBe(0);
    expect(result.skippedOrders).toBe(0);
  });

  it('handles duplicate constraint errors', async () => {
    mockTransaction.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '7.10.1',
      }),
    );

    const result = await service.importOrders({
      userId,
      marketplace: Marketplace.AMAZON,
      orders: [createOrder()],
    });

    expect(result.duplicateOrders).toEqual(['ORDER-1001']);
    expect(result.importedOrders).toBe(0);
  });

  it('skips an order when the database transaction fails', async () => {
    mockTransaction.mockRejectedValueOnce(
      new Error('Database connection failed'),
    );

    const result = await service.importOrders({
      userId,
      marketplace: Marketplace.AMAZON,
      orders: [createOrder()],
    });

    expect(result.skippedOrders).toBe(1);
    expect(result.importedOrders).toBe(0);
  });

  it('returns empty results when there are no orders', async () => {
    const result = await service.importOrders({
      userId,
      marketplace: Marketplace.AMAZON,
      orders: [],
    });

    expect(result).toEqual({
      importedOrders: 0,
      importedItems: 0,
      skippedOrders: 0,
      unmatchedSkus: [],
      duplicateOrders: [],
    });

    expect(mockPrisma.marketplaceListing.findMany).not.toHaveBeenCalled();
  });

  it('deduplicates unmatched SKU values in the result', async () => {
    const result = await service.importOrders({
      userId,
      marketplace: Marketplace.AMAZON,
      orders: [
        createOrder({
          externalOrderId: 'ORDER-1001',
          items: [
            {
              sellerSku: 'UNKNOWN-SKU',
              quantity: 1,
              unitPrice: 100,
              lineTotal: 100,
            },
          ],
        }),
        createOrder({
          externalOrderId: 'ORDER-1002',
          items: [
            {
              sellerSku: 'UNKNOWN-SKU',
              quantity: 1,
              unitPrice: 200,
              lineTotal: 200,
            },
          ],
        }),
      ],
    });

    expect(result.unmatchedSkus).toEqual(['UNKNOWN-SKU']);
    expect(result.skippedOrders).toBe(2);
  });
});
