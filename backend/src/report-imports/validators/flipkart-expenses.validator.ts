import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class FlipkartExpensesValidator {
  private readonly requiredColumns = {
    sellerSku: ['seller sku', 'seller_sku', 'seller-sku', 'sku'],
    type: [
      'fee type',
      'fee_type',
      'transaction type',
      'transaction_type',
      'expense type',
      'expense_type',
    ],
    amount: [
      'amount',
      'total amount',
      'total_amount',
      'fee amount',
      'fee_amount',
    ],
    expenseDate: [
      'date',
      'transaction date',
      'transaction_date',
      'posted date',
      'posted_date',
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
        `Invalid Flipkart expense report. Missing required columns: ${missingColumns.join(', ')}.`,
      );
    }
  }
}
