import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ReportValidator } from './report.validator.js';

describe('ReportValidator', () => {
  let validator: ReportValidator;

  beforeEach(() => {
    validator = new ReportValidator();
  });

  it('should accept valid headers', () => {
    const rows = [
      {
        'order-id': 'ORD-001',
        sku: 'SKU-001',
        quantity: '2',
      },
    ];

    const result = validator.validateHeaders(rows);

    expect(result).toEqual(['order-id', 'sku', 'quantity']);
  });

  it('should reject empty rows', () => {
    expect(() => validator.validateHeaders([])).toThrow(
      'Report contains no data rows.',
    );
  });

  it('should reject empty headers', () => {
    const rows = [
      {
        '': 'ORD-001',
        sku: 'SKU-001',
      },
    ];

    expect(() => validator.validateHeaders(rows)).toThrow(BadRequestException);
  });

  it('should reject duplicate headers case-insensitively', () => {
    const rows = [
      {
        SKU: 'SKU-001',
        sku: 'SKU-002',
      },
    ];

    expect(() => validator.validateHeaders(rows)).toThrow(
      'Report contains duplicate column headers.',
    );
  });

  it('should preserve original header names', () => {
    const rows = [
      {
        'Order ID': 'ORD-001',
        'Seller SKU': 'SKU-001',
      },
    ];

    const result = validator.validateHeaders(rows);

    expect(result).toEqual(['Order ID', 'Seller SKU']);
  });
});
