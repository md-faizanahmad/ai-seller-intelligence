import { BadRequestException, Injectable } from '@nestjs/common';
import {
  NormalizedExpenseMapper,
  type NormalizedExpenseRow,
} from './normalized-expense.mapper.js';

@Injectable()
export class MeeshoExpenseMapper {
  constructor(
    private readonly normalizedExpenseMapper: NormalizedExpenseMapper,
  ) {}

  mapRows(rows: Record<string, string>[]): NormalizedExpenseRow[] {
    return rows.map((row, index) => {
      const normalized = this.normalizedExpenseMapper.normalizeRow({
        sellerSku: this.getValue(row, [
          'supplier sku',
          'supplier_sku',
          'supplier-sku',
          'seller sku',
          'seller_sku',
          'sku',
        ]),
        type: this.getValue(row, [
          'fee type',
          'fee_type',
          'fee-type',
          'transaction type',
          'transaction_type',
          'transaction-type',
          'expense type',
          'expense_type',
        ]),
        amount: this.getValue(row, [
          'amount',
          'total amount',
          'total_amount',
          'total-amount',
          'fee amount',
          'fee_amount',
        ]),
        expenseDate: this.getValue(row, [
          'date',
          'transaction date',
          'transaction_date',
          'transaction-date',
          'posted date',
          'posted_date',
          'posted-date',
        ]),
        description: this.getValue(row, [
          'description',
          'transaction description',
          'transaction_description',
          'details',
          'remarks',
        ]),
      });

      if (!normalized) {
        throw new BadRequestException(
          `Invalid Meesho expense data at row ${index + 1}.`,
        );
      }

      return normalized;
    });
  }

  private getValue(row: Record<string, string>, aliases: string[]): string {
    for (const alias of aliases) {
      const value = row[alias];

      if (value?.trim()) {
        return value.trim();
      }
    }

    return '';
  }
}
