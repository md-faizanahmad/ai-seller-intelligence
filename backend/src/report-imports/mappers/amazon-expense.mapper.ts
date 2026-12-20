import { BadRequestException, Injectable } from '@nestjs/common';
import { ExpenseDirection } from '@prisma/client';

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
    return rows.map((row, index) => {
      const sellerSku = this.getValue(row, [
        'sku',
        'seller-sku',
        'seller sku',
        'merchant-sku',
        'merchant sku',
        'product-sku',
      ]);

      const description = this.getValue(row, [
        'description',
        'transaction-description',
        'transaction description',
        'details',
        'product-description',
        'fee-description',
        'event-type',
      ]);

      const expenseType =
        this.getValue(row, [
          'fee-type',
          'fee type',
          'transaction-type',
          'transaction type',
          'expense-type',
          'expense type',
          'amount-description',
          'transaction-category',
          'transaction category',
        ]) || description;

      const amount = this.getValue(row, [
        'amount',
        'total-amount',
        'total amount',
        'fee-amount',
        'fee amount',
        'total',
        'debit',
        'expense-amount',
      ]);

      const expenseDate = this.getValue(row, [
        'date',
        'posted-date',
        'posted date',
        'transaction-date',
        'transaction date',
        'posted-at',
        'transaction-timestamp',
      ]);

      const directionValue = this.getValue(row, [
        'direction',
        'transaction-direction',
        'transaction direction',
        'debit-credit',
        'debit credit',
      ]);

      const direction = this.parseDirection(directionValue);

      if (directionValue && !direction) {
        throw new BadRequestException(
          `Invalid Amazon expense direction at row ${index + 2}.`,
        );
      }

      const expense = this.normalizedExpenseMapper.normalizeRow({
        sellerSku,
        type: expenseType,
        amount,
        expenseDate,
        description,
        direction: direction ?? undefined,
      });

      if (!expense) {
        throw new BadRequestException(
          `Invalid Amazon expense data at row ${index + 2}. Check transaction type, amount, date, and direction.`,
        );
      }

      return expense;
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
