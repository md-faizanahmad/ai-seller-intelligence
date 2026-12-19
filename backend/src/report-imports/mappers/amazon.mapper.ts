import { Injectable } from '@nestjs/common';
import {
  NormalizedOrderMapper,
  NormalizedOrderRow,
} from './normalized-order.mapper.js';

@Injectable()
export class AmazonMapper {
  constructor(private readonly normalizedOrderMapper: NormalizedOrderMapper) {}

  // Maps Amazon report headers to normalized order fields.
  private readonly headerMappings: Record<string, string> = {
    'amazon-order-id': 'externalOrderId',
    'order-id': 'externalOrderId',
    'purchase-date': 'orderDate',
    'order-date': 'orderDate',
    'order-status': 'orderStatus',
    sku: 'sellerSku',
    'seller-sku': 'sellerSku',
    'product-name': 'productName',
    'product-title': 'productName',
    title: 'productName',
    quantity: 'quantity',
    'quantity-purchased': 'quantity',
    'item-price': 'unitPrice',
    'item-price-amount': 'unitPrice',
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

      // Order ID, SKU, date and quantity are required to identify an order item.
      // Product name and item price are optional.
      if (!externalOrderId || !sellerSku || !orderDate || quantity === null) {
        throw new Error(`Invalid Amazon order data at row ${index + 1}.`);
      }

      return {
        externalOrderId,
        orderDate,
        orderStatus: this.normalizedOrderMapper.normalizeStatus(
          normalizedHeaders.orderStatus ?? '',
        ),
        sellerSku,
        productName: this.normalizedOrderMapper.parseProductName(
          normalizedHeaders.productName ?? '',
        ),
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
