import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class FlipkartOrdersValidator {
  private readonly requiredHeaderGroups = [
    ['order id', 'order_id', 'order-id'],
    ['order date', 'order_date', 'order-date'],
    ['seller sku', 'seller_sku', 'sku'],
    ['quantity', 'qty'],
    ['order status', 'order_status', 'status'],
  ];

  validate(headers: string[]): void {
    const normalizedHeaders = headers.map((header) =>
      header.trim().toLowerCase(),
    );

    const missingHeaders = this.requiredHeaderGroups
      .filter(
        (aliases) =>
          !aliases.some((alias) => normalizedHeaders.includes(alias)),
      )
      .map((aliases) => aliases.join(' OR '));

    if (missingHeaders.length > 0) {
      throw new BadRequestException({
        message: 'Invalid Flipkart orders report format.',
        missingHeaders,
      });
    }
  }
}
