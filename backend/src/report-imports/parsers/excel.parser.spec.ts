import { BadRequestException } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { beforeEach, describe, expect, it } from 'vitest';
import { ExcelParser } from './excel.parser.js';

describe('ExcelParser', () => {
  let parser: ExcelParser;

  beforeEach(() => {
    parser = new ExcelParser();
  });

  it('should parse a valid Excel workbook', () => {
    const worksheet = XLSX.utils.aoa_to_sheet([
      ['order-id', 'sku', 'quantity'],
      ['ORD-001', 'SKU-001', 2],
    ]);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');

    const buffer = XLSX.write(workbook, {
      type: 'buffer',
      bookType: 'xlsx',
    });

    const result = parser.parseFile(buffer);

    expect(result).toEqual([
      {
        'order-id': 'ORD-001',
        sku: 'SKU-001',
        quantity: '2',
      },
    ]);
  });

  it('should reject an empty file', () => {
    expect(() => parser.parseFile(Buffer.alloc(0))).toThrow(
      BadRequestException,
    );
  });

  it('should reject an Excel workbook without worksheets', () => {
    const workbook = XLSX.utils.book_new();

    const buffer = XLSX.write(workbook, {
      type: 'buffer',
      bookType: 'xlsx',
    });

    expect(() => parser.parseFile(buffer)).toThrow(
      'Excel file does not contain any worksheets.',
    );
  });

  it('should reject a workbook with no data rows', () => {
    const worksheet = XLSX.utils.aoa_to_sheet([['order-id', 'sku']]);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');

    const buffer = XLSX.write(workbook, {
      type: 'buffer',
      bookType: 'xlsx',
    });

    expect(() => parser.parseFile(buffer)).toThrow(BadRequestException);
  });

  it('should reject an invalid Excel buffer', () => {
    const buffer = Buffer.from('This is not an Excel file');

    expect(() => parser.parseFile(buffer)).toThrow(BadRequestException);
  });
});
