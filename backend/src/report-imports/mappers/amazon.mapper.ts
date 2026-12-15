import { Injectable } from '@nestjs/common';

@Injectable()
export class AmazonMapper {
  private readonly headerMappings: Record<string, string> = {
    'amazon-order-id': 'externalOrderId',
    'order-id': 'externalOrderId',
    'purchase-date': 'orderDate',
    'order-date': 'orderDate',
    'order-status': 'orderStatus',
    sku: 'sellerSku',
    'seller-sku': 'sellerSku',
    quantity: 'quantity',
    'quantity-purchased': 'quantity',
    'item-price': 'unitPrice',
    'item-price-amount': 'unitPrice',
  };

  mapRows(rows: Record<string, string>[]): Record<string, string>[] {
    return rows.map((row) => {
      const normalizedRow: Record<string, string> = {};

      for (const [header, value] of Object.entries(row)) {
        const normalizedHeader = header.trim().toLowerCase();
        const internalField = this.headerMappings[normalizedHeader];

        if (internalField) {
          normalizedRow[internalField] = value;
        }
      }

      return normalizedRow;
    });
  }
}
