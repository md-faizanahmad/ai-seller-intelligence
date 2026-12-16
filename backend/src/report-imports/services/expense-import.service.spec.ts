import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Marketplace, ExpenseType } from '@prisma/client';

import { ExpenseImportService } from './expense-import.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { GroupedExpense } from '../mappers/expense-group.mapper.js';

describe('ExpenseImportService', () => {
  let service: ExpenseImportService;

  const mockPrisma = {
    marketplaceListing: {
      findMany: vi.fn(),
    },
    expense: {
      create: vi.fn(),
    },
  };

  const createExpense = (
    overrides: Partial<GroupedExpense> = {},
  ): GroupedExpense => ({
    sellerSku: 'SKU-001',
    type: ExpenseType.MARKETPLACE_FEE,
    amount: 100,
    expenseDate: new Date('2026-12-15'),
    description: 'Amazon commission fee',
    ...overrides,
  });

  beforeEach(() => {
    vi.clearAllMocks();

    service = new ExpenseImportService(mockPrisma as unknown as PrismaService);

    mockPrisma.expense.create.mockResolvedValue({
      id: 'expense-001',
    });
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return empty results for empty expenses', async () => {
    const result = await service.importExpenses({
      userId: 'user-001',
      marketplace: Marketplace.AMAZON,
      expenses: [],
    });

    expect(result).toEqual({
      importedExpenses: 0,
      skippedExpenses: 0,
      unmatchedSkus: [],
    });

    expect(mockPrisma.marketplaceListing.findMany).not.toHaveBeenCalled();
  });

  it('should successfully import an expense', async () => {
    mockPrisma.marketplaceListing.findMany.mockResolvedValue([
      { skuId: 'sku-001', sellerSku: 'SKU-001' },
    ]);

    const result = await service.importExpenses({
      userId: 'user-001',
      marketplace: Marketplace.AMAZON,
      expenses: [createExpense()],
    });

    expect(result.importedExpenses).toBe(1);
    expect(result.skippedExpenses).toBe(0);
    expect(result.unmatchedSkus).toEqual([]);

    expect(mockPrisma.expense.create).toHaveBeenCalledWith({
      data: {
        skuId: 'sku-001',
        type: ExpenseType.MARKETPLACE_FEE,
        amount: expect.anything(),
        description: 'Amazon commission fee',
        expenseDate: new Date('2026-12-15'),
      },
    });
  });

  it('should skip expenses with unmatched SKUs', async () => {
    mockPrisma.marketplaceListing.findMany.mockResolvedValue([]);

    const result = await service.importExpenses({
      userId: 'user-001',
      marketplace: Marketplace.AMAZON,
      expenses: [createExpense()],
    });

    expect(result).toEqual({
      importedExpenses: 0,
      skippedExpenses: 1,
      unmatchedSkus: ['SKU-001'],
    });

    expect(mockPrisma.expense.create).not.toHaveBeenCalled();
  });

  it('should import multiple expenses', async () => {
    mockPrisma.marketplaceListing.findMany.mockResolvedValue([
      { skuId: 'sku-001', sellerSku: 'SKU-001' },
      { skuId: 'sku-002', sellerSku: 'SKU-002' },
    ]);

    const result = await service.importExpenses({
      userId: 'user-001',
      marketplace: Marketplace.AMAZON,
      expenses: [
        createExpense({ sellerSku: 'SKU-001' }),
        createExpense({ sellerSku: 'SKU-002', amount: 150 }),
      ],
    });

    expect(result.importedExpenses).toBe(2);
    expect(result.skippedExpenses).toBe(0);
    expect(mockPrisma.expense.create).toHaveBeenCalledTimes(2);
  });

  it('should reject duplicate seller SKUs in marketplace listings', async () => {
    mockPrisma.marketplaceListing.findMany.mockResolvedValue([
      { skuId: 'sku-001', sellerSku: 'SKU-001' },
      { skuId: 'sku-002', sellerSku: 'SKU-001' },
    ]);

    await expect(
      service.importExpenses({
        userId: 'user-001',
        marketplace: Marketplace.AMAZON,
        expenses: [createExpense()],
      }),
    ).rejects.toThrow('Duplicate seller SKU "SKU-001" found for AMAZON.');

    expect(mockPrisma.expense.create).not.toHaveBeenCalled();
  });

  it('should skip an expense when database creation fails', async () => {
    mockPrisma.marketplaceListing.findMany.mockResolvedValue([
      { skuId: 'sku-001', sellerSku: 'SKU-001' },
    ]);

    mockPrisma.expense.create.mockRejectedValue(
      new Error('Database connection failed'),
    );

    const result = await service.importExpenses({
      userId: 'user-001',
      marketplace: Marketplace.AMAZON,
      expenses: [createExpense()],
    });

    expect(result.importedExpenses).toBe(0);
    expect(result.skippedExpenses).toBe(1);
  });

  it('should remove duplicate unmatched SKUs from the result', async () => {
    mockPrisma.marketplaceListing.findMany.mockResolvedValue([]);

    const result = await service.importExpenses({
      userId: 'user-001',
      marketplace: Marketplace.AMAZON,
      expenses: [
        createExpense({ sellerSku: 'SKU-001' }),
        createExpense({ sellerSku: 'SKU-001', amount: 200 }),
      ],
    });

    expect(result.skippedExpenses).toBe(2);
    expect(result.unmatchedSkus).toEqual(['SKU-001']);
  });
});
