import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class AmazonOrdersValidator {
  private readonly requiredHeaderGroups = [
    ['amazon order id', 'order id'],
    ['purchase date', 'order date'],
    ['order status'],
    ['sku', 'seller sku'],
    ['quantity', 'quantity purchased'],
  ];

  private normalizeHeader(header: string): string {
    return header
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  validate(headers: string[]): void {
    const normalizedHeaders = headers.map((header) =>
      this.normalizeHeader(header),
    );

    const missingHeaders = this.requiredHeaderGroups
      .filter(
        (aliases) =>
          !aliases.some((alias) =>
            normalizedHeaders.includes(this.normalizeHeader(alias)),
          ),
      )
      .map((aliases) => aliases.join(' OR '));

    if (missingHeaders.length > 0) {
      throw new BadRequestException({
        message: 'Invalid Amazon orders report format.',
        missingHeaders,
      });
    }
  }
}
