import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FlipkartExpenseMapper } from './flipkart-expense.mapper.js';
import { NormalizedExpenseMapper } from './normalized-expense.mapper.js';

describe('FlipkartExpenseMapper', () => {
  let mapper: FlipkartExpenseMapper;
  let normalizedExpenseMapper: NormalizedExpenseMapper;

  beforeEach(() => {
    normalizedExpenseMapper = new NormalizedExpenseMapper();
    mapper = new FlipkartExpenseMapper(normalizedExpenseMapper);
  });

  it('should normalize valid Flipkart expense rows', () => {
    const result = mapper.mapRows([
      {
        'seller sku': 'SKU-001',
        'fee type': 'shipping',
        amount: '150.50',
        'transaction date': '2026-12-10',
        description: 'Shipping charge',
      },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      sellerSku: 'SKU-001',
      amount: 150.5,
      description: 'Shipping charge',
    });
    expect(result[0]?.expenseDate).toBeInstanceOf(Date);
  });

  it('should support alternative column aliases', () => {
    const result = mapper.mapRows([
      {
        seller_sku: 'SKU-002',
        transaction_type: 'commission',
        total_amount: '200',
        posted_date: '2026-12-11',
      },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      sellerSku: 'SKU-002',
      amount: 200,
      description: null,
    });
  });

  it('should normalize expense types through the shared mapper', () => {
    const result = mapper.mapRows([
      {
        sku: 'SKU-003',
        'expense type': 'marketplace fee',
        amount: '99.99',
        date: '2026-12-12',
      },
    ]);

    expect(result[0]?.type).toBe('MARKETPLACE_FEE');
  });

  it('should trim SKU and description values', () => {
    const result = mapper.mapRows([
      {
        'seller sku': ' SKU-004 ',
        'fee type': 'shipping',
        amount: '50',
        date: '2026-12-12',
        description: '  Delivery fee  ',
      },
    ]);

    expect(result[0]).toMatchObject({
      sellerSku: 'SKU-004',
      description: 'Delivery fee',
    });
  });

  it('should reject rows with invalid expense data', () => {
    expect(() =>
      mapper.mapRows([
        {
          'seller sku': 'SKU-005',
          'fee type': 'unknown-fee',
          amount: '100',
          date: '2026-12-12',
        },
      ]),
    ).toThrow(BadRequestException);
  });

  it('should reject rows with missing required values', () => {
    expect(() =>
      mapper.mapRows([
        {
          'seller sku': 'SKU-006',
          'fee type': 'shipping',
          amount: '',
          date: '2026-12-12',
        },
      ]),
    ).toThrow(BadRequestException);
  });

  it('should identify the invalid row position', () => {
    expect(() =>
      mapper.mapRows([
        {
          'seller sku': 'SKU-007',
          'fee type': 'shipping',
          amount: '50',
          date: '2026-12-12',
        },
        {
          'seller sku': 'SKU-008',
          'fee type': 'invalid',
          amount: '50',
          date: '2026-12-12',
        },
      ]),
    ).toThrow('row at position 2');
  });

  it('should return an empty array for empty input', () => {
    expect(mapper.mapRows([])).toEqual([]);
  });
});
