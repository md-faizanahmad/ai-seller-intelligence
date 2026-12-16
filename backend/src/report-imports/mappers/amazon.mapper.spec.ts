import { beforeEach, describe, expect, it } from 'vitest';
import {
  NormalizedOrderMapper,
  NormalizedOrderStatus,
} from './normalized-order.mapper.js';
import { AmazonMapper } from './amazon.mapper.js';

describe('AmazonMapper', () => {
  let mapper: AmazonMapper;

  beforeEach(() => {
    mapper = new AmazonMapper(new NormalizedOrderMapper());
  });

  it('maps Amazon order headers to normalized fields', () => {
    const result = mapper.mapRows([
      {
        'amazon-order-id': 'ORDER-1001',
        'purchase-date': '2026-12-15',
        'order-status': 'Shipped',
        sku: 'SKU-001',
        quantity: '2',
        'item-price': '₹1,500.00',
      },
    ]);

    expect(result).toEqual([
      {
        externalOrderId: 'ORDER-1001',
        orderDate: new Date('2026-12-15'),
        orderStatus: NormalizedOrderStatus.SHIPPED,
        sellerSku: 'SKU-001',
        quantity: 2,
        unitPrice: 1500,
      },
    ]);
  });

  it('supports alternative Amazon headers', () => {
    const result = mapper.mapRows([
      {
        'order-id': 'ORDER-1002',
        'order-date': '2026-12-14',
        'order-status': 'Delivered',
        'seller-sku': 'SKU-002',
        'quantity-purchased': '1',
        'item-price-amount': '999',
      },
    ]);

    expect(result[0]).toMatchObject({
      externalOrderId: 'ORDER-1002',
      orderStatus: NormalizedOrderStatus.DELIVERED,
      sellerSku: 'SKU-002',
      quantity: 1,
      unitPrice: 999,
    });
  });

  it('rejects rows with missing required fields', () => {
    expect(() =>
      mapper.mapRows([
        {
          'amazon-order-id': 'ORDER-1003',
          sku: 'SKU-003',
          quantity: '1',
        },
      ]),
    ).toThrow('Invalid Amazon order data at row 1.');
  });

  it('rejects invalid quantities', () => {
    expect(() =>
      mapper.mapRows([
        {
          'amazon-order-id': 'ORDER-1004',
          'purchase-date': '2026-12-15',
          sku: 'SKU-004',
          quantity: '0',
        },
      ]),
    ).toThrow('Invalid Amazon order data at row 1.');
  });

  it('maps unknown statuses to UNKNOWN', () => {
    const result = mapper.mapRows([
      {
        'amazon-order-id': 'ORDER-1005',
        'purchase-date': '2026-12-15',
        'order-status': 'Some New Status',
        sku: 'SKU-005',
        quantity: '1',
      },
    ]);

    expect(result[0]!.orderStatus).toBe(NormalizedOrderStatus.UNKNOWN);
  });
});
