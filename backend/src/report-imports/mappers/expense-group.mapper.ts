import { Injectable } from '@nestjs/common';
import { ExpenseType } from '@prisma/client';
import { NormalizedExpenseRow } from './normalized-expense.mapper.js';

export interface GroupedExpense {
  sellerSku: string;
  type: ExpenseType;
  amount: number;
  expenseDate: Date;
  description: string | null;
}

@Injectable()
export class ExpenseGroupMapper {
  groupRows(rows: NormalizedExpenseRow[]): GroupedExpense[] {
    const groups = new Map<string, GroupedExpense>();

    for (const row of rows) {
      const dateKey = row.expenseDate.toISOString();

      const key = [
        row.sellerSku,
        row.type,
        dateKey,
        row.description ?? '',
      ].join('|');

      const existing = groups.get(key);

      if (existing) {
        existing.amount = this.round(existing.amount + row.amount);
        continue;
      }

      groups.set(key, {
        sellerSku: row.sellerSku,
        type: row.type,
        amount: this.round(row.amount),
        expenseDate: row.expenseDate,
        description: row.description,
      });
    }

    return Array.from(groups.values());
  }

  private round(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
