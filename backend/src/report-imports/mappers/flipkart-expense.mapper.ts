import { Injectable, BadRequestException } from '@nestjs/common';
import {
  NormalizedExpenseMapper,
  NormalizedExpenseRow,
} from './normalized-expense.mapper.js';

@Injectable()
export class FlipkartExpenseMapper {
  constructor(
    private readonly normalizedExpenseMapper: NormalizedExpenseMapper,
  ) {}

  mapRows(rows: Record<string, string>[]): NormalizedExpenseRow[] {
    return rows.map((row, index) => {
      const normalized = this.normalizedExpenseMapper.normalizeRow({
        sellerSku: this.getValue(row, [
          'seller sku',
          'seller_sku',
          'seller-sku',
          'sku',
        ]),
        type: this.getValue(row, [
          'fee type',
          'fee_type',
          'transaction type',
          'transaction_type',
          'expense type',
          'expense_type',
        ]),
        amount: this.getValue(row, [
          'amount',
          'total amount',
          'total_amount',
          'fee amount',
          'fee_amount',
        ]),
        expenseDate: this.getValue(row, [
          'date',
          'transaction date',
          'transaction_date',
          'posted date',
          'posted_date',
        ]),
        description: this.getValue(row, [
          'description',
          'transaction description',
          'transaction_description',
          'details',
        ]),
      });

      if (!normalized) {
        throw new BadRequestException(
          `Invalid Flipkart expense row at position ${index + 1}.`,
        );
      }

      return normalized;
    });
  }

  private getValue(row: Record<string, string>, aliases: string[]): string {
    for (const alias of aliases) {
      const value = row[alias];

      if (value !== undefined && value.trim() !== '') {
        return value.trim();
      }
    }

    return '';
  }
}
