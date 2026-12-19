import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class MeeshoOrdersValidator {
  private readonly requiredColumns = {
    externalOrderId: ['sub order no', 'order id'],
    orderDate: ['order date', 'order placed date'],
    sellerSku: ['supplier sku', 'seller sku', 'sku'],
    quantity: ['quantity', 'qty', 'product quantity'],
    orderStatus: ['order status', 'status'],
  };

  private normalizeHeader(header: string): string {
    return header
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  validate(headers: string[]): void {
    const normalizedHeaders = new Set(
      headers.map((header) => this.normalizeHeader(header)),
    );

    const missingColumns = Object.entries(this.requiredColumns)
      .filter(
        ([, aliases]) =>
          !aliases.some((alias) =>
            normalizedHeaders.has(this.normalizeHeader(alias)),
          ),
      )
      .map(([field]) => field);

    if (missingColumns.length > 0) {
      throw new BadRequestException(
        `Invalid Meesho orders report. Missing required columns: ${missingColumns.join(', ')}.`,
      );
    }
  }
}
