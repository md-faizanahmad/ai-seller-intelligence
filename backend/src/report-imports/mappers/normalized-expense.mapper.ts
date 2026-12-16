import { Injectable } from '@nestjs/common';
import { ExpenseType } from '@prisma/client';

export interface NormalizedExpenseRow {
  sellerSku: string;
  type: ExpenseType;
  amount: number;
  expenseDate: Date;
  description: string | null;
}

@Injectable()
export class NormalizedExpenseMapper {
  private readonly expenseTypeMap: Record<string, ExpenseType> = {
    marketplace_fee: ExpenseType.MARKETPLACE_FEE,
    commission: ExpenseType.MARKETPLACE_FEE,
    referral_fee: ExpenseType.MARKETPLACE_FEE,

    shipping: ExpenseType.SHIPPING,
    shipping_fee: ExpenseType.SHIPPING,
    delivery_fee: ExpenseType.SHIPPING,

    packaging: ExpenseType.PACKAGING,
    packaging_fee: ExpenseType.PACKAGING,

    advertising: ExpenseType.ADVERTISING,
    advertising_fee: ExpenseType.ADVERTISING,

    storage: ExpenseType.STORAGE,
    storage_fee: ExpenseType.STORAGE,

    return_fee: ExpenseType.RETURN_FEE,
    customer_return_fee: ExpenseType.RETURN_FEE,

    rto_fee: ExpenseType.RTO_FEE,
    reverse_shipping_fee: ExpenseType.RTO_FEE,

    refund: ExpenseType.REFUND,
    refund_fee: ExpenseType.REFUND,

    other: ExpenseType.OTHER,
  };

  normalizeType(value: string): ExpenseType | null {
    const normalized = value
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');

    return this.expenseTypeMap[normalized] ?? null;
  }

  parseAmount(value: string): number | null {
    const normalized = value.trim().replace(/[₹,\s]/g, '');

    if (!normalized) {
      return null;
    }

    const amount = Number(normalized);

    if (!Number.isFinite(amount) || amount <= 0) {
      return null;
    }

    return Math.round((amount + Number.EPSILON) * 100) / 100;
  }

  parseDate(value: string): Date | null {
    const normalized = value.trim();

    if (!normalized) {
      return null;
    }

    const date = new Date(normalized);

    if (Number.isNaN(date.getTime())) {
      return null;
    }

    return date;
  }

  normalizeRow(row: {
    sellerSku: string;
    type: string;
    amount: string;
    expenseDate: string;
    description?: string;
  }): NormalizedExpenseRow | null {
    const sellerSku = row.sellerSku.trim();
    const type = this.normalizeType(row.type);
    const amount = this.parseAmount(row.amount);
    const expenseDate = this.parseDate(row.expenseDate);

    if (!sellerSku || !type || amount === null || !expenseDate) {
      return null;
    }

    return {
      sellerSku,
      type,
      amount,
      expenseDate,
      description: row.description?.trim() || null,
    };
  }
}
