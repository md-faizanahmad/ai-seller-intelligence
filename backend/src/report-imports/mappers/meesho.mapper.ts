import { BadRequestException, Injectable } from '@nestjs/common';

import {
  NormalizedOrderMapper,
  NormalizedOrderRow,
} from './normalized-order.mapper.js';

@Injectable()
export class MeeshoMapper {
  constructor(private readonly normalizedOrderMapper: NormalizedOrderMapper) {}

  mapRows(rows: Record<string, string>[]): NormalizedOrderRow[] {
    return rows.map((row, index) => {
      const externalOrderId = this.getValue(row, ['sub order no', 'order id']);

      const orderDateValue = this.getValue(row, [
        'order date',
        'order placed date',
      ]);

      const orderStatusValue = this.getValue(row, ['order status', 'status']);

      const sellerSku = this.getValue(row, [
        'supplier sku',
        'seller sku',
        'sku',
      ]);

      const productName = this.getValue(row, ['product name', 'product title']);

      const quantityValue = this.getValue(row, [
        'quantity',
        'qty',
        'product quantity',
      ]);

      const priceValue = this.getValue(row, [
        'supplier listed price',
        'selling price',
        'product price',
      ]);

      const orderDate = this.normalizedOrderMapper.parseDate(orderDateValue);
      const quantity = this.normalizedOrderMapper.parseQuantity(quantityValue);

      const unitPrice = priceValue
        ? this.normalizedOrderMapper.parsePrice(priceValue)
        : null;

      if (
        !externalOrderId ||
        !sellerSku ||
        !orderDate ||
        quantity === null ||
        quantity <= 0
      ) {
        throw new BadRequestException(
          `Invalid Meesho order row at row ${index + 2}.`,
        );
      }

      return {
        externalOrderId,
        orderDate,
        orderStatus:
          this.normalizedOrderMapper.normalizeStatus(orderStatusValue),
        sellerSku,
        productName: this.normalizedOrderMapper.parseProductName(productName),
        quantity,
        unitPrice,
      };
    });
  }

  private getValue(row: Record<string, string>, aliases: string[]): string {
    const normalizedAliases = aliases.map((alias) =>
      this.normalizeHeader(alias),
    );

    for (const [key, value] of Object.entries(row)) {
      const normalizedKey = this.normalizeHeader(key);

      if (
        normalizedAliases.includes(normalizedKey) &&
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ''
      ) {
        return String(value).trim();
      }
    }

    return '';
  }

  private normalizeHeader(header: string): string {
    return header
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }
}
