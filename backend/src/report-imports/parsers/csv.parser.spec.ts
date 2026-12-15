import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { CsvParser } from './csv.parser.js';

describe('CsvParser', () => {
  let parser: CsvParser;

  beforeEach(() => {
    parser = new CsvParser();
  });

  it('should parse a valid CSV file', () => {
    const buffer = Buffer.from('order-id,sku,quantity\nORD-001,SKU-001,2');

    const result = parser.parseFile(buffer);

    expect(result).toEqual([
      {
        'order-id': 'ORD-001',
        sku: 'SKU-001',
        quantity: '2',
      },
    ]);
  });

  it('should handle UTF-8 BOM', () => {
    const buffer = Buffer.from('\uFEFForder-id,sku\nORD-001,SKU-001');

    const result = parser.parseFile(buffer);

    expect(result[0]).toHaveProperty('order-id', 'ORD-001');
  });

  it('should reject an empty file', () => {
    const buffer = Buffer.alloc(0);

    expect(() => parser.parseFile(buffer)).toThrow(BadRequestException);
  });

  it('should reject a CSV without data rows', () => {
    const buffer = Buffer.from('order-id,sku');

    expect(() => parser.parseFile(buffer)).toThrow(
      'The CSV file contains no data rows.',
    );
  });

  it('should reject duplicate headers', () => {
    const buffer = Buffer.from('order-id,SKU,sku\nORD-001,SKU-001,SKU-002');

    expect(() => parser.parseFile(buffer)).toThrow(
      'The CSV file contains duplicate column headers.',
    );
  });

  it('should reject empty headers', () => {
    const buffer = Buffer.from('order-id,,quantity\nORD-001,SKU-001,2');

    expect(() => parser.parseFile(buffer)).toThrow(
      'The CSV file contains an empty column header.',
    );
  });

  it('should reject inconsistent column counts', () => {
    const buffer = Buffer.from('order-id,sku,quantity\nORD-001,SKU-001');

    expect(() => parser.parseFile(buffer)).toThrow(BadRequestException);
  });
});
