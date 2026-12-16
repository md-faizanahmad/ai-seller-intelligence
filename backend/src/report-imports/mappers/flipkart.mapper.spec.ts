import { beforeEach, describe, expect, it } from 'vitest';
import {
  NormalizedOrderMapper,
  NormalizedOrderStatus,
} from './normalized-order.mapper.js';
import { FlipkartMapper } from './flipkart.mapper.js';

describe('FlipkartMapper', () => {
  let mapper: FlipkartMapper;

  beforeEach(() => {
    mapper = new FlipkartMapper(new NormalizedOrderMapper());
  });

  it('maps Flipkart order headers to normalized fields', () => {
    const result = mapper.mapRows([
      {
        'order id': 'FK-1001',
        'order date': '2026-12-15',
        'order status': 'Shipped',
        'seller sku': 'SKU-101',
        quantity: '2',
        'selling price': '1500',
      },
    ]);

    expect(result).toEqual([
      {
        externalOrderId: 'FK-1001',
        orderDate: new Date('2026-12-15'),
        orderStatus: NormalizedOrderStatus.SHIPPED,
        sellerSku: 'SKU-101',
        quantity: 2,
        unitPrice: 1500,
      },
    ]);
  });

  it('supports alternative Flipkart headers', () => {
    const result = mapper.mapRows([
      {
        order_id: 'FK-1002',
        order_date: '2026-12-14',
        order_status: 'Delivered',
        seller_sku: 'SKU-102',
        qty: '1',
        selling_price: '999',
      },
    ]);

    expect(result[0]).toMatchObject({
      externalOrderId: 'FK-1002',
      orderStatus: NormalizedOrderStatus.DELIVERED,
      sellerSku: 'SKU-102',
      quantity: 1,
      unitPrice: 999,
    });
  });

  it('supports generic status and SKU headers', () => {
    const result = mapper.mapRows([
      {
        'order-id': 'FK-1003',
        'order-date': '2026-12-13',
        status: 'Cancelled',
        sku: 'SKU-103',
        quantity: '3',
        unit_price: '500',
      },
    ]);

    expect(result[0]).toMatchObject({
      externalOrderId: 'FK-1003',
      orderStatus: NormalizedOrderStatus.CANCELLED,
      sellerSku: 'SKU-103',
      quantity: 3,
      unitPrice: 500,
    });
  });

  it('rejects rows with missing required fields', () => {
    expect(() =>
      mapper.mapRows([
        {
          'order id': 'FK-1004',
          'seller sku': 'SKU-104',
          quantity: '1',
        },
      ]),
    ).toThrow('Invalid Flipkart order data at row 1.');
  });

  it('rejects invalid quantities', () => {
    expect(() =>
      mapper.mapRows([
        {
          'order id': 'FK-1005',
          'order date': '2026-12-15',
          'seller sku': 'SKU-105',
          quantity: '0',
        },
      ]),
    ).toThrow('Invalid Flipkart order data at row 1.');
  });

  it('maps unknown statuses to UNKNOWN', () => {
    const result = mapper.mapRows([
      {
        'order id': 'FK-1006',
        'order date': '2026-12-15',
        'order status': 'New Marketplace Status',
        'seller sku': 'SKU-106',
        quantity: '1',
      },
    ]);

    expect(result[0]!.orderStatus).toBe(NormalizedOrderStatus.UNKNOWN);
  });
});
