import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';

import { AmazonExpensesValidator } from './amazon-expenses.validator.js';

describe('AmazonExpensesValidator', () => {
  let validator: AmazonExpensesValidator;

  beforeEach(() => {
    validator = new AmazonExpensesValidator();
  });

  it('should be defined', () => {
    expect(validator).toBeDefined();
  });

  it('should accept valid Amazon expense report headers', () => {
    const headers = ['sku', 'fee-type', 'amount', 'posted-date', 'description'];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should accept alternative column names', () => {
    const headers = [
      'seller sku',
      'transaction type',
      'fee amount',
      'transaction date',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should accept headers regardless of letter case', () => {
    const headers = ['SKU', 'FEE-TYPE', 'AMOUNT', 'POSTED-DATE'];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should reject reports missing the SKU column', () => {
    const headers = ['fee-type', 'amount', 'posted-date'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should reject reports missing required columns', () => {
    const headers = ['sku', 'description'];

    expect(() => validator.validate(headers)).toThrow(
      'Invalid Amazon expense report. Missing required columns:',
    );
  });

  it('should reject empty headers', () => {
    expect(() => validator.validate([])).toThrow(BadRequestException);
  });
});
