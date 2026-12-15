import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { FlipkartOrdersValidator } from './flipkart-orders.validator.js';

describe('FlipkartOrdersValidator', () => {
  let validator: FlipkartOrdersValidator;

  beforeEach(() => {
    validator = new FlipkartOrdersValidator();
  });

  it('should accept valid Flipkart Orders headers', () => {
    const headers = [
      'order id',
      'order date',
      'seller sku',
      'quantity',
      'order status',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should accept supported header aliases', () => {
    const headers = ['order_id', 'order_date', 'sku', 'qty', 'status'];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should reject missing order ID', () => {
    const headers = ['order date', 'seller sku', 'quantity', 'order status'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should reject missing order date', () => {
    const headers = ['order id', 'seller sku', 'quantity', 'order status'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should reject missing seller SKU', () => {
    const headers = ['order id', 'order date', 'quantity', 'order status'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should reject missing quantity', () => {
    const headers = ['order id', 'order date', 'seller sku', 'order status'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should reject missing order status', () => {
    const headers = ['order id', 'order date', 'seller sku', 'quantity'];

    expect(() => validator.validate(headers)).toThrow(BadRequestException);
  });

  it('should handle uppercase headers and whitespace', () => {
    const headers = [
      ' ORDER ID ',
      ' ORDER DATE ',
      ' SELLER SKU ',
      ' QUANTITY ',
      ' ORDER STATUS ',
    ];

    expect(() => validator.validate(headers)).not.toThrow();
  });

  it('should reject an empty header list', () => {
    expect(() => validator.validate([])).toThrow(BadRequestException);
  });
});
