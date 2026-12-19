import { Injectable } from '@nestjs/common';
import {
  NormalizedOrderMapper,
  NormalizedOrderRow,
} from './normalized-order.mapper.js';

@Injectable()
export class FlipkartMapper {
  constructor(private readonly normalizedOrderMapper: NormalizedOrderMapper) {}

  private readonly headerMappings: Record<string, string> = {
    'order id': 'externalOrderId',
    order_id: 'externalOrderId',
    'order-id': 'externalOrderId',
    'order date': 'orderDate',
    order_date: 'orderDate',
    'order-date': 'orderDate',
    'order status': 'orderStatus',
    order_status: 'orderStatus',
    status: 'orderStatus',
    'product name': 'productName',
    product_name: 'productName',
    'product-name': 'productName',
    'seller sku': 'sellerSku',
    seller_sku: 'sellerSku',
    sku: 'sellerSku',
    quantity: 'quantity',
    qty: 'quantity',
    'selling price': 'unitPrice',
    selling_price: 'unitPrice',
    'unit price': 'unitPrice',
    unit_price: 'unitPrice',
  };

  mapRows(rows: Record<string, string>[]): NormalizedOrderRow[] {
    return rows.map((row, index) => {
      const normalizedHeaders = this.normalizeHeaders(row);

      const externalOrderId = normalizedHeaders.externalOrderId?.trim();
      const sellerSku = normalizedHeaders.sellerSku?.trim();

      const orderDate = this.normalizedOrderMapper.parseDate(
        normalizedHeaders.orderDate ?? '',
      );

      const quantity = this.normalizedOrderMapper.parseQuantity(
        normalizedHeaders.quantity ?? '',
      );

      if (!externalOrderId || !sellerSku || !orderDate || !quantity) {
        throw new Error(`Invalid Flipkart order data at row ${index + 1}.`);
      }

      return {
        externalOrderId,
        orderDate,
        orderStatus: this.normalizedOrderMapper.normalizeStatus(
          normalizedHeaders.orderStatus ?? '',
        ),
        productName: normalizedHeaders.productName?.trim() || null,
        sellerSku,
        quantity,
        unitPrice: this.normalizedOrderMapper.parsePrice(
          normalizedHeaders.unitPrice ?? '',
        ),
      };
    });
  }

  private normalizeHeaders(
    row: Record<string, string>,
  ): Record<string, string> {
    const normalized: Record<string, string> = {};

    for (const [header, value] of Object.entries(row)) {
      const key = header.trim().toLowerCase();
      const mappedKey = this.headerMappings[key];

      if (mappedKey) {
        normalized[mappedKey] = value;
      }
    }

    return normalized;
  }
}
