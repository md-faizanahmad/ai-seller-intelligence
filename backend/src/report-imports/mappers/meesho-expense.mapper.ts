import { BadRequestException, Injectable } from '@nestjs/common';

import {
  NormalizedExpenseMapper,
  NormalizedExpenseRow,
} from './normalized-expense.mapper.js';

type ReportRow = Record<string, string>;

@Injectable()
export class MeeshoExpenseMapper {
  constructor(
    private readonly normalizedExpenseMapper: NormalizedExpenseMapper,
  ) {}

  mapRows(rows: ReportRow[]): NormalizedExpenseRow[] {
    return rows.map((row, index) => {
      const sellerSku = this.getValue(row, [
        'supplier sku',
        'supplier_sku',
        'supplier-sku',
        'seller sku',
        'seller_sku',
        'seller-sku',
        'sku',
        'product sku',
      ]);

      const description = this.getValue(row, [
        'description',
        'transaction description',
        'transaction_description',
        'details',
        'remarks',
        'payment description',
        'payment_description',
        'particulars',
      ]);

      const expenseType =
        this.getValue(row, [
          'fee type',
          'fee_type',
          'fee-type',
          'transaction type',
          'transaction_type',
          'transaction-type',
          'expense type',
          'expense_type',
          'expense-type',
          'charge type',
          'charge_type',
        ]) || description;

      const amount = this.getValue(row, [
        'amount',
        'total amount',
        'total_amount',
        'total-amount',
        'fee amount',
        'fee_amount',
        'fee-amount',
        'debit',
        'expense amount',
        'expense_amount',
      ]);

      const expenseDate = this.getValue(row, [
        'date',
        'transaction date',
        'transaction_date',
        'transaction-date',
        'posted date',
        'posted_date',
        'posted-date',
        'payment date',
        'payment_date',
      ]);

      const normalized = this.normalizedExpenseMapper.normalizeRow({
        sellerSku,
        type: expenseType,
        amount,
        expenseDate,
        description,
      });

      if (!normalized) {
        throw new BadRequestException(
          `Invalid Meesho expense data at row ${index + 1}. Check transaction type, amount, and date.`,
        );
      }

      return normalized;
    });
  }

  private getValue(row: ReportRow, aliases: string[]): string {
    const normalizedAliases = new Set(
      aliases.map((alias) => this.normalizeHeader(alias)),
    );

    for (const [header, value] of Object.entries(row)) {
      if (
        normalizedAliases.has(this.normalizeHeader(header)) &&
        value?.trim()
      ) {
        return value.trim();
      }
    }

    return '';
  }

  private normalizeHeader(header: string): string {
    return header
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }
}
