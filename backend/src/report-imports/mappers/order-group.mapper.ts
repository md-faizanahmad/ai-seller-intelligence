import { Injectable } from '@nestjs/common';
import {
  NormalizedOrderRow,
  NormalizedOrderStatus,
} from './normalized-order.mapper.js';

export interface GroupedOrderItem {
  sellerSku: string;
  productName: string | null;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
}

export interface GroupedOrder {
  externalOrderId: string;
  orderDate: Date;
  orderStatus: NormalizedOrderStatus;
  items: GroupedOrderItem[];
  totalAmount: number | null;
}

@Injectable()
export class OrderGroupMapper {
  groupRows(rows: NormalizedOrderRow[]): GroupedOrder[] {
    const groups = new Map<string, GroupedOrder>();

    for (const row of rows) {
      const lineTotal =
        row.unitPrice === null
          ? null
          : this.calculateLineTotal(row.quantity, row.unitPrice);

      const existing = groups.get(row.externalOrderId);

      if (existing) {
        if (existing.orderDate.getTime() !== row.orderDate.getTime()) {
          throw new Error(
            `Inconsistent order date for order ${row.externalOrderId}.`,
          );
        }

        if (existing.orderStatus !== row.orderStatus) {
          throw new Error(
            `Inconsistent order status for order ${row.externalOrderId}.`,
          );
        }

        existing.items.push({
          sellerSku: row.sellerSku,
          productName: row.productName,
          quantity: row.quantity,
          unitPrice: row.unitPrice,
          lineTotal,
        });

        // Avoid reporting incomplete order totals as complete revenue.
        existing.totalAmount =
          existing.totalAmount === null || lineTotal === null
            ? null
            : this.roundAmount(existing.totalAmount + lineTotal);

        continue;
      }

      groups.set(row.externalOrderId, {
        externalOrderId: row.externalOrderId,
        orderDate: row.orderDate,
        orderStatus: row.orderStatus,
        items: [
          {
            sellerSku: row.sellerSku,
            productName: row.productName,
            quantity: row.quantity,
            unitPrice: row.unitPrice,
            lineTotal,
          },
        ],
        totalAmount: lineTotal,
      });
    }

    return Array.from(groups.values());
  }

  private calculateLineTotal(quantity: number, unitPrice: number): number {
    return this.roundAmount(quantity * unitPrice);
  }

  private roundAmount(amount: number): number {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
  }
}
