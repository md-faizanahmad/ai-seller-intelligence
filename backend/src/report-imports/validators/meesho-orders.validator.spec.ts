import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';

import { MeeshoOrdersValidator } from './meesho-orders.validator.js';

describe('MeeshoOrdersValidator', () => {
  let validator: MeeshoOrdersValidator;

  beforeEach(() => {
    validator = new MeeshoOrdersValidator();
  });

  it('should accept valid Meesho order report headers', () => {
    const headers = [
      'Sub Order No',
      'Order Date',
      'Supplier SKU',
      'Quantity',
      'Order Status',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should accept supported column aliases', () => {
    const headers = [
      'order_id',
      'order_date',
      'seller_sku',
      'qty',
      'order_status',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should normalize header casing and whitespace', () => {
    const headers = [
      ' SUB ORDER NO ',
      ' ORDER DATE ',
      ' SUPPLIER SKU ',
      ' QUANTITY ',
      ' ORDER STATUS ',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should reject reports missing required columns', () => {
    const headers = ['Sub Order No', 'Supplier SKU'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);

    expect(() => validator.validate(headers)).toThrow(
      'Missing required columns: orderDate, quantity, orderStatus.',
    );
  });

  it('should reject empty headers', () => {
    expect(() => validator.validate([])).toThrow(BadRequestException);
  });

  it('should reject unrelated report headers', () => {
    expect(() =>
      validator.validate(['product name', 'selling price', 'inventory']),
    ).toThrow(BadRequestException);
  });
});
