import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AmazonExpenseMapper } from './amazon-expense.mapper.js';
import { NormalizedExpenseMapper } from './normalized-expense.mapper.js';
import { ExpenseType } from '@prisma/client';

describe('AmazonExpenseMapper', () => {
  let mapper: AmazonExpenseMapper;
  let normalizedMapper: NormalizedExpenseMapper;

  beforeEach(() => {
    normalizedMapper = new NormalizedExpenseMapper();
    mapper = new AmazonExpenseMapper(normalizedMapper);
  });

  it('should be defined', () => {
    expect(mapper).toBeDefined();
  });

  it('should map valid Amazon expense rows', () => {
    const rows = [
      {
        sku: 'SKU-001',
        'fee-type': 'commission',
        amount: '120.50',
        date: '2026-12-15',
        description: 'Amazon commission fee',
      },
    ];

    const result = mapper.mapRows(rows);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      sellerSku: 'SKU-001',
      type: ExpenseType.MARKETPLACE_FEE,
      amount: 120.5,
      expenseDate: new Date('2026-12-15'),
      description: 'Amazon commission fee',
    });
  });

  it('should map shipping expenses', () => {
    const result = mapper.mapRows([
      {
        sku: 'SKU-002',
        'fee-type': 'shipping fee',
        amount: '75',
        date: '2026-12-15',
      },
    ]);

    expect(result[0]!.type).toBe(ExpenseType.SHIPPING);
  });

  it('should support alternative column names', () => {
    const result = mapper.mapRows([
      {
        'seller sku': 'SKU-003',
        'transaction type': 'advertising',
        'total amount': '250',
        'posted date': '2026-12-15',
      },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]!.sellerSku).toBe('SKU-003');
    expect(result[0]!.type).toBe(ExpenseType.ADVERTISING);
  });

  it('should return null description when missing', () => {
    const result = mapper.mapRows([
      {
        sku: 'SKU-004',
        'fee-type': 'storage',
        amount: '50',
        date: '2026-12-15',
      },
    ]);

    expect(result[0]!.description).toBeNull();
  });

  it('should reject invalid expense rows', () => {
    expect(() =>
      mapper.mapRows([
        {
          sku: '',
          'fee-type': 'commission',
          amount: '100',
          date: '2026-12-15',
        },
      ]),
    ).toThrow('Invalid Amazon expense data at row 2.');
  });

  it('should reject unsupported expense types', () => {
    expect(() =>
      mapper.mapRows([
        {
          sku: 'SKU-005',
          'fee-type': 'unknown-fee',
          amount: '100',
          date: '2026-12-15',
        },
      ]),
    ).toThrow();
  });

  it('should reject invalid amounts', () => {
    expect(() =>
      mapper.mapRows([
        {
          sku: 'SKU-006',
          'fee-type': 'commission',
          amount: 'invalid',
          date: '2026-12-15',
        },
      ]),
    ).toThrow();
  });

  it('should reject invalid dates', () => {
    expect(() =>
      mapper.mapRows([
        {
          sku: 'SKU-007',
          'fee-type': 'commission',
          amount: '100',
          date: 'invalid-date',
        },
      ]),
    ).toThrow();
  });
});
