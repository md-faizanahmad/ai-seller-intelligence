import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MeeshoMapper } from './meesho.mapper.js';
import { NormalizedOrderMapper } from './normalized-order.mapper.js';

describe('MeeshoMapper', () => {
  let mapper: MeeshoMapper;

  const normalizedOrderMapper = {
    parseDate: vi.fn(),
    parseQuantity: vi.fn(),
    parsePrice: vi.fn(),
    normalizeStatus: vi.fn(),
  };

  beforeEach(() => {
    vi.resetAllMocks();

    normalizedOrderMapper.parseDate.mockReturnValue(
      new Date('2026-12-01T00:00:00.000Z'),
    );
    normalizedOrderMapper.parseQuantity.mockReturnValue(2);
    normalizedOrderMapper.parsePrice.mockReturnValue(499.5);
    normalizedOrderMapper.normalizeStatus.mockReturnValue('SHIPPED');

    mapper = new MeeshoMapper(
      normalizedOrderMapper as unknown as NormalizedOrderMapper,
    );
  });

  it('should be defined', () => {
    expect(mapper).toBeDefined();
  });

  it('should map valid Meesho order rows', () => {
    const rows = [
      {
        'Sub Order No': 'SUB-001',
        'Order Date': '2026-12-01',
        'Order Status': 'Shipped',
        'Supplier SKU': 'SKU-001',
        Quantity: '2',
        'Supplier Listed Price': '499.50',
      },
    ];

    const result = mapper.mapRows(rows);

    expect(result).toEqual([
      {
        externalOrderId: 'SUB-001',
        orderDate: new Date('2026-12-01T00:00:00.000Z'),
        orderStatus: 'SHIPPED',
        sellerSku: 'SKU-001',
        quantity: 2,
        unitPrice: 499.5,
      },
    ]);

    expect(normalizedOrderMapper.parseDate).toHaveBeenCalledWith('2026-12-01');
    expect(normalizedOrderMapper.parseQuantity).toHaveBeenCalledWith('2');
    expect(normalizedOrderMapper.parsePrice).toHaveBeenCalledWith('499.50');
    expect(normalizedOrderMapper.normalizeStatus).toHaveBeenCalledWith(
      'Shipped',
    );
  });

  it('should support snake_case column names', () => {
    const rows = [
      {
        sub_order_no: 'SUB-002',
        order_date: '2026-12-01',
        order_status: 'Delivered',
        supplier_sku: 'SKU-002',
        quantity: '1',
        supplier_listed_price: '299',
      },
    ];

    expect(mapper.mapRows(rows)).toHaveLength(1);
  });

  it('should return null unitPrice when price is missing', () => {
    const rows = [
      {
        'Sub Order No': 'SUB-003',
        'Order Date': '2026-12-01',
        'Order Status': 'Pending',
        'Supplier SKU': 'SKU-003',
        Quantity: '1',
      },
    ];

    const result = mapper.mapRows(rows);

    expect(result[0]!.unitPrice).toBeNull();
    expect(normalizedOrderMapper.parsePrice).not.toHaveBeenCalled();
  });

  it('should reject rows with missing order IDs', () => {
    const rows = [
      {
        'Order Date': '2026-12-01',
        'Order Status': 'Shipped',
        'Supplier SKU': 'SKU-001',
        Quantity: '2',
      },
    ];

    expect(() => mapper.mapRows(rows)).toThrow(BadRequestException);
  });

  it('should reject rows with missing seller SKUs', () => {
    const rows = [
      {
        'Sub Order No': 'SUB-001',
        'Order Date': '2026-12-01',
        'Order Status': 'Shipped',
        Quantity: '2',
      },
    ];

    expect(() => mapper.mapRows(rows)).toThrow(BadRequestException);
  });

  it('should reject rows with invalid dates', () => {
    normalizedOrderMapper.parseDate.mockReturnValue(null);

    const rows = [
      {
        'Sub Order No': 'SUB-001',
        'Order Date': 'invalid-date',
        'Order Status': 'Shipped',
        'Supplier SKU': 'SKU-001',
        Quantity: '2',
      },
    ];

    expect(() => mapper.mapRows(rows)).toThrow(BadRequestException);
  });

  it('should reject rows with invalid quantities', () => {
    normalizedOrderMapper.parseQuantity.mockReturnValue(null);

    const rows = [
      {
        'Sub Order No': 'SUB-001',
        'Order Date': '2026-12-01',
        'Order Status': 'Shipped',
        'Supplier SKU': 'SKU-001',
        Quantity: 'invalid',
      },
    ];

    expect(() => mapper.mapRows(rows)).toThrow(BadRequestException);
  });

  it('should reject zero or negative quantities', () => {
    normalizedOrderMapper.parseQuantity.mockReturnValue(0);

    const rows = [
      {
        'Sub Order No': 'SUB-001',
        'Order Date': '2026-12-01',
        'Order Status': 'Shipped',
        'Supplier SKU': 'SKU-001',
        Quantity: '0',
      },
    ];

    expect(() => mapper.mapRows(rows)).toThrow(BadRequestException);
  });
});
