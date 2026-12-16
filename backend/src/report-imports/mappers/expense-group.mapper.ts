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
    const groups = new Map<
      string,
      { expense: GroupedExpense; totalAmount: number }
    >();

    for (const row of rows) {
      const key = JSON.stringify([
        row.sellerSku,
        row.type,
        row.expenseDate.toISOString(),
        row.description,
      ]);

      const existing = groups.get(key);

      if (existing) {
        existing.totalAmount += row.amount;
        existing.expense.amount = this.round(existing.totalAmount);
        continue;
      }

      groups.set(key, {
        totalAmount: row.amount,
        expense: {
          sellerSku: row.sellerSku,
          type: row.type,
          amount: this.round(row.amount),
          expenseDate: row.expenseDate,
          description: row.description,
        },
      });
    }

    return Array.from(groups.values(), (group) => group.expense);
  }

  private round(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
