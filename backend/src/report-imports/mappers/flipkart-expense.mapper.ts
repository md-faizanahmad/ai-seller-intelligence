import { BadRequestException, Injectable } from '@nestjs/common';
import { ExpenseDirection } from '@prisma/client';

import {
  NormalizedExpenseMapper,
  NormalizedExpenseRow,
} from './normalized-expense.mapper.js';

type ReportRow = Record<string, string>;

@Injectable()
export class FlipkartExpenseMapper {
  constructor(
    private readonly normalizedExpenseMapper: NormalizedExpenseMapper,
  ) {}

  mapRows(rows: ReportRow[]): NormalizedExpenseRow[] {
    return rows.map((row, index) => {
      const sellerSku = this.getValue(row, [
        'seller sku',
        'seller_sku',
        'seller-sku',
        'sku',
        'product sku',
        'product_sku',
      ]);

      const description = this.getValue(row, [
        'description',
        'transaction description',
        'transaction_description',
        'details',
        'fee description',
        'fee_description',
        'particulars',
        'remarks',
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
        'settlement date',
        'settlement_date',
      ]);

      const directionValue = this.getValue(row, [
        'direction',
        'transaction direction',
        'transaction_direction',
        'debit credit',
        'debit_credit',
      ]);

      const direction = this.parseDirection(directionValue);

      if (directionValue && !direction) {
        throw new BadRequestException(
          `Invalid Flipkart expense direction at row ${index + 1}.`,
        );
      }

      const normalized = this.normalizedExpenseMapper.normalizeRow({
        sellerSku,
        type: expenseType,
        amount,
        expenseDate,
        description,
        direction: direction ?? undefined,
      });

      if (!normalized) {
        throw new BadRequestException(
          `Invalid Flipkart expense row at position ${index + 1}. Check transaction type, amount, date, and direction.`,
        );
      }

      return normalized;
    });
  }

  private parseDirection(value: string): ExpenseDirection | null {
    const normalized = value.trim().toLowerCase();

    if (!normalized) {
      return null;
    }

    if (['debit', 'charge', 'charged', 'fee'].includes(normalized)) {
      return ExpenseDirection.DEBIT;
    }

    if (
      ['credit', 'reimbursement', 'reimbursed', 'reversal'].includes(normalized)
    ) {
      return ExpenseDirection.CREDIT;
    }

    return null;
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
