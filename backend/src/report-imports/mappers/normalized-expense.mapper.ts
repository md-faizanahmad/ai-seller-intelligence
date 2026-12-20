import { Injectable } from '@nestjs/common';
import { ExpenseType, ExpenseDirection } from '@prisma/client';

export interface NormalizedExpenseRow {
  sellerSku: string | null;
  type: ExpenseType;
  direction: ExpenseDirection;
  amount: number;
  expenseDate: Date;
  description: string | null;
}

@Injectable()
export class NormalizedExpenseMapper {
  private readonly expenseTypeMap: Record<string, ExpenseType> = {
    // Marketplace commissions and fees
    marketplace_fee: ExpenseType.MARKETPLACE_FEE,
    commission: ExpenseType.MARKETPLACE_FEE,
    referral_fee: ExpenseType.MARKETPLACE_FEE,
    closing_fee: ExpenseType.MARKETPLACE_FEE,
    fba_fulfillment_fee: ExpenseType.MARKETPLACE_FEE,
    fulfillment_fee: ExpenseType.MARKETPLACE_FEE,

    // Shipping
    shipping: ExpenseType.SHIPPING,
    shipping_fee: ExpenseType.SHIPPING,
    delivery_fee: ExpenseType.SHIPPING,
    pick_pack_fee: ExpenseType.SHIPPING,
    reverse_shipping_fee: ExpenseType.SHIPPING,

    // Packaging
    packaging: ExpenseType.PACKAGING,
    packaging_fee: ExpenseType.PACKAGING,

    // Advertising
    advertising: ExpenseType.ADVERTISING,
    advertising_fee: ExpenseType.ADVERTISING,
    sponsored_products: ExpenseType.ADVERTISING,

    // Storage
    storage: ExpenseType.STORAGE,
    storage_fee: ExpenseType.STORAGE,
    monthly_storage_fee: ExpenseType.STORAGE,
    long_term_storage_fee: ExpenseType.STORAGE,

    // Returns and RTO
    return_fee: ExpenseType.RETURN_FEE,
    customer_return_fee: ExpenseType.RETURN_FEE,
    return_processing_fee: ExpenseType.RETURN_FEE,

    rto_fee: ExpenseType.RTO_FEE,
    rto_charges: ExpenseType.RTO_FEE,

    // Refunds
    refund: ExpenseType.REFUND,
    refund_fee: ExpenseType.REFUND,

    // Other
    removal_fee: ExpenseType.OTHER,
    other_fee: ExpenseType.OTHER,
    other: ExpenseType.OTHER,
  };

  normalizeType(value: string): ExpenseType {
    const normalized = this.normalizeText(value);

    return this.expenseTypeMap[normalized] ?? ExpenseType.OTHER;
  }

  parseAmount(value: string): number | null {
    let normalized = value.trim();

    if (!normalized) {
      return null;
    }

    // Support currency symbols and thousands separators.
    normalized = normalized.replace(/[₹$€£,\s]/g, '');

    // Support accounting negative values: (125.50).
    normalized = normalized.replace(/^\((.*)\)$/, '-$1');

    // Support trailing negative notation: 125.50-.
    if (normalized.endsWith('-')) {
      normalized = `-${normalized.slice(0, -1)}`;
    }

    const amount = Number(normalized);

    if (!Number.isFinite(amount) || amount === 0) {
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
    sellerSku?: string;
    type: string;
    amount: string;
    expenseDate: string;
    description?: string;
    direction?: ExpenseDirection;
  }): NormalizedExpenseRow | null {
    const sellerSku = row.sellerSku?.trim() || null;
    const rawType = row.type.trim();
    const parsedAmount = this.parseAmount(row.amount);
    const expenseDate = this.parseDate(row.expenseDate);

    if (!rawType || parsedAmount === null || !expenseDate) {
      return null;
    }

    // Negative amounts require explicit marketplace transaction direction.
    // Never infer DEBIT or CREDIT from the amount sign alone.
    if (parsedAmount < 0 && !row.direction) {
      return null;
    }

    const direction = row.direction ?? ExpenseDirection.DEBIT;

    return {
      sellerSku,
      type: this.normalizeType(rawType),
      direction,
      amount: Math.abs(parsedAmount),
      expenseDate,
      description: row.description?.trim() || rawType,
    };
  }

  private normalizeText(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }
}
