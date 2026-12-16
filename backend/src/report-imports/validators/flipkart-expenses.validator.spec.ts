import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, beforeEach } from 'vitest';
import { FlipkartExpensesValidator } from './flipkart-expenses.validator.js';

describe('FlipkartExpensesValidator', () => {
  let validator: FlipkartExpensesValidator;

  beforeEach(() => {
    validator = new FlipkartExpensesValidator();
  });

  it('should accept valid Flipkart expense headers', () => {
    expect(() =>
      validator.validate([
        'seller sku',
        'fee type',
        'amount',
        'transaction date',
      ]),
    ).not.toThrow();
  });

  it('should accept supported header aliases', () => {
    expect(() =>
      validator.validate([
        'seller_sku',
        'transaction_type',
        'total_amount',
        'posted_date',
      ]),
    ).not.toThrow();
  });

  it('should accept case-insensitive headers', () => {
    expect(() =>
      validator.validate([
        'SELLER SKU',
        'FEE TYPE',
        'AMOUNT',
        'TRANSACTION DATE',
      ]),
    ).not.toThrow();
  });

  it('should reject reports with missing required columns', () => {
    expect(() => validator.validate(['seller sku', 'amount'])).toThrow(
      BadRequestException,
    );
  });

  it('should include missing column names in the error', () => {
    try {
      validator.validate(['seller sku', 'amount']);
      throw new Error('Expected validation to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect((error as BadRequestException).message).toContain('type');
      expect((error as BadRequestException).message).toContain('expenseDate');
    }
  });

  it('should reject empty headers', () => {
    expect(() => validator.validate([])).toThrow(BadRequestException);
  });
});
