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
      const externalOrderId = this.getValue(row, [
        'sub order no',
        'sub_order_no',
        'sub-order-no',
        'order id',
        'order_id',
        'order-id',
      ]);

      const orderDateValue = this.getValue(row, [
        'order date',
        'order_date',
        'order-date',
        'order placed date',
      ]);

      const orderStatusValue = this.getValue(row, [
        'order status',
        'order_status',
        'order-status',
        'status',
      ]);

      const sellerSku = this.getValue(row, [
        'supplier sku',
        'supplier_sku',
        'seller sku',
        'seller_sku',
        'sku',
      ]);

      const productName = this.getValue(row, [
        'product name',
        'product_name',
        'product-name',
        'product title',
        'product_title',
      ]);

      const quantityValue = this.getValue(row, [
        'quantity',
        'qty',
        'product quantity',
      ]);

      const priceValue = this.getValue(row, [
        'supplier listed price',
        'supplier_listed_price',
        'selling price',
        'selling_price',
        'product price',
        'product_price',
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
        productName: productName?.trim() || null,
        quantity,
        unitPrice,
      };
    });
  }

  private getValue(row: Record<string, string>, aliases: string[]): string {
    for (const [key, value] of Object.entries(row)) {
      const normalizedKey = key.trim().toLowerCase();

      if (
        aliases.includes(normalizedKey) &&
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ''
      ) {
        return String(value).trim();
      }
    }

    return '';
  }
}
