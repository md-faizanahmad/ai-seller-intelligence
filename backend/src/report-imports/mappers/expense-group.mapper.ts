import { Injectable } from '@nestjs/common';
import { ExpenseType } from '@prisma/client';

import { NormalizedExpenseRow } from './normalized-expense.mapper.js';

export interface GroupedExpense {
  sellerSku: string | null;
  type: ExpenseType;
  amount: number;
  expenseDate: Date;
  description: string | null;
}

@Injectable()
export class ExpenseGroupMapper {
  // Preserve each marketplace transaction as a separate expense.
  groupRows(rows: NormalizedExpenseRow[]): GroupedExpense[] {
    return rows.map((row) => ({
      sellerSku: row.sellerSku,
      type: row.type,
      amount: this.round(row.amount),
      expenseDate: row.expenseDate,
      description: row.description,
    }));
  }

  private round(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
