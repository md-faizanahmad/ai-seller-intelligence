import { describe, expect, it } from 'vitest';
import { OrderGroupMapper } from './order-group.mapper.js';
import {
  NormalizedOrderRow,
  NormalizedOrderStatus,
} from './normalized-order.mapper.js';

describe('OrderGroupMapper', () => {
  const mapper = new OrderGroupMapper();

  const createRow = (
    overrides: Partial<NormalizedOrderRow> = {},
  ): NormalizedOrderRow => ({
    externalOrderId: 'ORDER-1001',
    orderDate: new Date('2026-12-15T10:00:00.000Z'),
    orderStatus: NormalizedOrderStatus.SHIPPED,
    sellerSku: 'SKU-001',
    quantity: 2,
    unitPrice: 500,
    ...overrides,
  });

  it('groups rows with the same order ID', () => {
    const result = mapper.groupRows([
      createRow(),
      createRow({
        sellerSku: 'SKU-002',
        quantity: 1,
        unitPrice: 300,
      }),
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]!.items).toHaveLength(2);
    expect(result[0]!.totalAmount).toBe(1300);
  });

  it('creates separate groups for different orders', () => {
    const result = mapper.groupRows([
      createRow(),
      createRow({ externalOrderId: 'ORDER-1002' }),
    ]);

    expect(result).toHaveLength(2);
  });

  it('calculates line totals correctly', () => {
    const result = mapper.groupRows([
      createRow({ quantity: 3, unitPrice: 125.5 }),
    ]);

    expect(result[0]!.items[0]!.lineTotal).toBe(376.5);
    expect(result[0]!.totalAmount).toBe(376.5);
  });

  it('rejects missing unit prices', () => {
    expect(() => mapper.groupRows([createRow({ unitPrice: null })])).toThrow(
      'Missing unit price',
    );
  });

  it('rejects inconsistent order dates', () => {
    expect(() =>
      mapper.groupRows([
        createRow(),
        createRow({
          orderDate: new Date('2026-12-16T10:00:00.000Z'),
        }),
      ]),
    ).toThrow('Inconsistent order date');
  });

  it('rejects inconsistent order statuses', () => {
    expect(() =>
      mapper.groupRows([
        createRow(),
        createRow({
          orderStatus: NormalizedOrderStatus.DELIVERED,
        }),
      ]),
    ).toThrow('Inconsistent order status');
  });

  it('returns an empty array for empty input', () => {
    expect(mapper.groupRows([])).toEqual([]);
  });
});
