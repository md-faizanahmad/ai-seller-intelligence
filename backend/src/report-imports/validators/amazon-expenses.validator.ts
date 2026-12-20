import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class AmazonExpensesValidator {
  private readonly requiredColumns = {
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
        `Invalid Amazon expense report. Missing required columns: ${missingColumns.join(', ')}.`,
      );
    }
  }

  private normalizeHeader(header: string): string {
    return header
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }
}
