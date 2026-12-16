import { Injectable } from '@nestjs/common';
import {
  NormalizedExpenseMapper,
  NormalizedExpenseRow,
} from './normalized-expense.mapper.js';

type ReportRow = Record<string, string>;

@Injectable()
export class AmazonExpenseMapper {
  constructor(
    private readonly normalizedExpenseMapper: NormalizedExpenseMapper,
  ) {}

  mapRows(rows: ReportRow[]): NormalizedExpenseRow[] {
    const expenses: NormalizedExpenseRow[] = [];

    for (const [index, row] of rows.entries()) {
      const sellerSku = this.getValue(row, [
        'sku',
        'seller-sku',
        'seller sku',
        'merchant-sku',
      ]);

      const expenseType = this.getValue(row, [
        'fee-type',
        'fee type',
        'transaction-type',
        'transaction type',
        'expense-type',
        'expense type',
      ]);

      const amount = this.getValue(row, [
        'amount',
        'total-amount',
        'total amount',
        'fee-amount',
        'fee amount',
      ]);

      const expenseDate = this.getValue(row, [
        'date',
        'posted-date',
        'posted date',
        'transaction-date',
        'transaction date',
      ]);

      const description = this.getValue(row, [
        'description',
        'transaction-description',
        'transaction description',
        'details',
      ]);

      const expense = this.normalizedExpenseMapper.normalizeRow({
        sellerSku,
        type: expenseType,
        amount,
        expenseDate,
        description,
      });

      if (!expense) {
        throw new Error(`Invalid Amazon expense data at row ${index + 2}.`);
      }

      expenses.push(expense);
    }

    return expenses;
  }

  private getValue(row: ReportRow, aliases: string[]): string {
    for (const alias of aliases) {
      const value = row[alias];

      if (value !== undefined && value.trim() !== '') {
        return value.trim();
      }
    }

    return '';
  }
}
