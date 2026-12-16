import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, beforeEach } from 'vitest';
import { MeeshoExpensesValidator } from './meesho-expenses.validator.js';

describe('MeeshoExpensesValidator', () => {
  let validator: MeeshoExpensesValidator;

  beforeEach(() => {
    validator = new MeeshoExpensesValidator();
  });

  it('should be defined', () => {
    expect(validator).toBeDefined();
  });

  it('should accept all required columns using primary aliases', () => {
    const headers = ['supplier sku', 'fee type', 'amount', 'date'];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should accept alternative aliases for all required columns', () => {
    const headers = [
      'seller_sku',
      'transaction_type',
      'fee_amount',
      'transaction_date',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should accept headers with uppercase characters', () => {
    const headers = ['SUPPLIER SKU', 'FEE TYPE', 'AMOUNT', 'DATE'];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should accept headers with leading and trailing whitespace', () => {
    const headers = [
      '  supplier sku  ',
      '  fee type  ',
      '  amount  ',
      '  date  ',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should accept all supported aliases', () => {
    const aliasGroups = [
      [
        'supplier sku',
        'supplier_sku',
        'supplier-sku',
        'seller sku',
        'seller_sku',
        'sku',
      ],
      [
        'fee type',
        'fee_type',
        'fee-type',
        'transaction type',
        'transaction_type',
        'transaction-type',
        'expense type',
        'expense_type',
      ],
      [
        'amount',
        'total amount',
        'total_amount',
        'total-amount',
        'fee amount',
        'fee_amount',
      ],
      [
        'date',
        'transaction date',
        'transaction_date',
        'transaction-date',
        'posted date',
        'posted_date',
        'posted-date',
      ],
    ];

    for (let groupIndex = 0; groupIndex < aliasGroups.length; groupIndex++) {
      for (const alias of aliasGroups[groupIndex]!) {
        const headers = ['supplier sku', 'fee type', 'amount', 'date'];

        headers[groupIndex] = alias;

        expect(() => validator.validate(headers)).not.toThrow();
      }
    }
  });

  it('should throw BadRequestException when all required columns are missing', () => {
    expect(() => validator.validate(['order id', 'description'])).toThrow(
      BadRequestException,
    );

    expect(() => validator.validate(['order id', 'description'])).toThrow(
      'Invalid Meesho expenses report. Missing required columns: sellerSku, expenseType, amount, expenseDate.',
    );
  });

  it('should report only the missing required columns', () => {
    expect(() => validator.validate(['supplier sku', 'amount'])).toThrow(
      'Invalid Meesho expenses report. Missing required columns: expenseType, expenseDate.',
    );
  });

  it('should reject an empty headers array', () => {
    expect(() => validator.validate([])).toThrow(BadRequestException);
  });

  it('should reject headers containing only whitespace', () => {
    expect(() => validator.validate([' ', '  ', '\t'])).toThrow(
      BadRequestException,
    );
  });

  it('should not accept partial column-name matches', () => {
    const headers = ['supplier', 'fee', 'amount value', 'transaction'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });
});
