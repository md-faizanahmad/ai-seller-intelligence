import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class MeeshoExpensesValidator {
  private readonly requiredColumns = {
    expenseType: [
      'fee type',
      'fee_type',
      'fee-type',
      'transaction type',
      'transaction_type',
      'transaction-type',
      'expense type',
      'expense_type',
      'expense-type',
    ],
    amount: [
      'amount',
      'total amount',
      'total_amount',
      'total-amount',
      'fee amount',
      'fee_amount',
      'fee-amount',
    ],
    expenseDate: [
      'date',
      'transaction date',
      'transaction_date',
      'transaction-date',
      'posted date',
      'posted_date',
      'posted-date',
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
        `Invalid Meesho expenses report. Missing required columns: ${missingColumns.join(', ')}.`,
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
