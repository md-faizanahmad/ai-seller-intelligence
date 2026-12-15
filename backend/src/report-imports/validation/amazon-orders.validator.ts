import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class AmazonOrdersValidator {
  private readonly requiredHeaders = [
    'amazon-order-id',
    'purchase-date',
    'order-status',
    'sku',
    'quantity',
  ];

  validate(headers: string[]): void {
    const normalizedHeaders = headers.map((header) =>
      header.trim().toLowerCase(),
    );

    const missingHeaders = this.requiredHeaders.filter(
      (requiredHeader) => !normalizedHeaders.includes(requiredHeader),
    );

    if (missingHeaders.length > 0) {
      throw new BadRequestException({
        message: 'Invalid Amazon orders report format.',
        missingHeaders,
      });
    }
  }
}
