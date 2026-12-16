import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class AmazonExpensesValidator {
  private readonly requiredColumns = {
    sellerSku: ['sku', 'seller-sku', 'seller sku', 'merchant-sku'],
    type: [
      'fee-type',
      'fee type',
      'transaction-type',
      'transaction type',
      'expense-type',
      'expense type',
    ],
    amount: [
      'amount',
      'total-amount',
      'total amount',
      'fee-amount',
      'fee amount',
    ],
    expenseDate: [
      'date',
      'posted-date',
      'posted date',
      'transaction-date',
      'transaction date',
    ],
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
        `Invalid Amazon expense report. Missing required columns: ${missingColumns.join(', ')}.`,
      );
    }
  }
}
