import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class MeeshoOrdersValidator {
  private readonly requiredColumns = {
    externalOrderId: [
      'sub order no',
      'sub_order_no',
      'sub-order-no',
      'order id',
      'order_id',
      'order-id',
    ],
    orderDate: ['order date', 'order_date', 'order-date', 'order placed date'],
    sellerSku: [
      'supplier sku',
      'supplier_sku',
      'seller sku',
      'seller_sku',
      'sku',
    ],
    quantity: ['quantity', 'qty', 'product quantity'],
    orderStatus: ['order status', 'order_status', 'order-status', 'status'],
  };

  validate(headers: string[]): void {
    const normalizedHeaders = new Set(
      headers.map((header) => header.trim().toLowerCase()),
    );

    const missingColumns = Object.entries(this.requiredColumns)
      .filter(
        ([, aliases]) => !aliases.some((alias) => normalizedHeaders.has(alias)),
      )
      .map(([field]) => field);

    if (missingColumns.length > 0) {
      throw new BadRequestException(
        `Invalid Meesho orders report. Missing required columns: ${missingColumns.join(', ')}.`,
      );
    }
  }
}
