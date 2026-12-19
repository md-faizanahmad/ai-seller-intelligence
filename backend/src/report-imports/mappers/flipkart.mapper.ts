import { Injectable } from '@nestjs/common';
import {
  NormalizedOrderMapper,
  NormalizedOrderRow,
} from './normalized-order.mapper.js';

@Injectable()
export class FlipkartMapper {
  constructor(private readonly normalizedOrderMapper: NormalizedOrderMapper) {}

  private readonly headerMappings: Record<string, string> = {
    orderid: 'externalOrderId',
    orderdate: 'orderDate',
    orderstatus: 'orderStatus',
    status: 'orderStatus',

    productname: 'productName',
    producttitle: 'productName',
    title: 'productName',

    sellersku: 'sellerSku',
    sku: 'sellerSku',

    quantity: 'quantity',
    qty: 'quantity',

    sellingprice: 'unitPrice',
    unitprice: 'unitPrice',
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

      if (!externalOrderId || !sellerSku || !orderDate || quantity === null) {
        throw new Error(`Invalid Flipkart order data at row ${index + 1}.`);
      }

      return {
        externalOrderId,
        orderDate,
        orderStatus: this.normalizedOrderMapper.normalizeStatus(
          normalizedHeaders.orderStatus ?? '',
        ),
        productName: this.normalizedOrderMapper.parseProductName(
          normalizedHeaders.productName ?? '',
        ),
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
      const key = header.toLowerCase().replace(/[^a-z0-9]/g, '');
      const mappedKey = this.headerMappings[key];

      if (mappedKey) {
        normalized[mappedKey] = value;
      }
    }

    return normalized;
  }
}
