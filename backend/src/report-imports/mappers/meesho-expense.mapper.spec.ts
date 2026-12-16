import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import {
  NormalizedExpenseMapper,
  type NormalizedExpenseRow,
} from './normalized-expense.mapper.js';
import { MeeshoExpenseMapper } from './meesho-expense.mapper.js';

describe('MeeshoExpenseMapper', () => {
  const normalizedExpense: NormalizedExpenseRow = {
    sellerSku: 'SKU-001',
    type: 'MARKETPLACE_FEE',
    amount: 25.5,
    expenseDate: new Date('2026-12-10'),
    description: 'Meesho marketplace fee',
  };

  const createMapper = () => {
    const normalizedExpenseMapper = {
      normalizeRow: vi.fn().mockReturnValue(normalizedExpense),
    };

    const mapper = new MeeshoExpenseMapper(
      normalizedExpenseMapper as unknown as NormalizedExpenseMapper,
    );

    return { mapper, normalizedExpenseMapper };
  };

  it('should map Meesho expense rows', () => {
    const { mapper, normalizedExpenseMapper } = createMapper();

    const result = mapper.mapRows([
      {
        'supplier sku': 'SKU-001',
        'fee type': 'marketplace fee',
        amount: '25.50',
        date: '2026-12-10',
        description: 'Meesho marketplace fee',
      },
    ]);

    expect(result).toEqual([normalizedExpense]);
    expect(normalizedExpenseMapper.normalizeRow).toHaveBeenCalledWith({
      sellerSku: 'SKU-001',
      type: 'marketplace fee',
      amount: '25.50',
      expenseDate: '2026-12-10',
      description: 'Meesho marketplace fee',
    });
  });

  it('should support alternative Meesho column names', () => {
    const { mapper, normalizedExpenseMapper } = createMapper();

    mapper.mapRows([
      {
        supplier_sku: 'SKU-002',
        transaction_type: 'shipping',
        total_amount: '15.00',
        transaction_date: '2026-12-10',
        remarks: 'Shipping charge',
      },
    ]);

    expect(normalizedExpenseMapper.normalizeRow).toHaveBeenCalledWith({
      sellerSku: 'SKU-002',
      type: 'shipping',
      amount: '15.00',
      expenseDate: '2026-12-10',
      description: 'Shipping charge',
    });
  });

  it('should throw when a row cannot be normalized', () => {
    const { mapper } = createMapper();

    const invalidMapper = new MeeshoExpenseMapper({
      normalizeRow: vi.fn().mockReturnValue(null),
    } as unknown as NormalizedExpenseMapper);

    expect(() =>
      invalidMapper.mapRows([
        {
          'supplier sku': 'SKU-001',
          amount: 'invalid',
        },
      ]),
    ).toThrow(BadRequestException);
  });

  it('should include the row number in the error', () => {
    const mapper = new MeeshoExpenseMapper({
      normalizeRow: vi
        .fn()
        .mockReturnValueOnce(normalizedExpense)
        .mockReturnValue(null),
    } as unknown as NormalizedExpenseMapper);

    expect(() =>
      mapper.mapRows([
        { 'supplier sku': 'SKU-001' },
        { 'supplier sku': 'SKU-002' },
      ]),
    ).toThrow('Invalid Meesho expense data at row 2.');
  });

  it('should return an empty array when there are no rows', () => {
    const { mapper } = createMapper();

    expect(mapper.mapRows([])).toEqual([]);
  });
});
