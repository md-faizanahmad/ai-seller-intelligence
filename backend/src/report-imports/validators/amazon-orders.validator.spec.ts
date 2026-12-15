import { describe, expect, it } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { AmazonOrdersValidator } from './amazon-orders.validator.js';

describe('AmazonOrdersValidator', () => {
  let validator: AmazonOrdersValidator;

  beforeEach(() => {
    validator = new AmazonOrdersValidator();
  });

  it('should accept valid Amazon Orders headers', () => {
    const headers = [
      'amazon-order-id',
      'purchase-date',
      'order-status',
      'sku',
      'quantity',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should accept supported header aliases', () => {
    const headers = [
      'order-id',
      'order-date',
      'order-status',
      'seller-sku',
      'quantity-purchased',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should reject missing order ID', () => {
    const headers = ['purchase-date', 'order-status', 'sku', 'quantity'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should reject missing purchase date', () => {
    const headers = ['amazon-order-id', 'order-status', 'sku', 'quantity'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should reject missing order status', () => {
    const headers = ['amazon-order-id', 'purchase-date', 'sku', 'quantity'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should reject missing SKU', () => {
    const headers = [
      'amazon-order-id',
      'purchase-date',
      'order-status',
      'quantity',
    ];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should reject missing quantity', () => {
    const headers = ['amazon-order-id', 'purchase-date', 'order-status', 'sku'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should handle headers with uppercase characters and whitespace', () => {
    const headers = [
      ' AMAZON-ORDER-ID ',
      ' PURCHASE-DATE ',
      ' ORDER-STATUS ',
      ' SKU ',
      ' QUANTITY ',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should reject an empty header list', () => {
    expect(() => validator.validate([])).toThrow(BadRequestException);
  });
});
