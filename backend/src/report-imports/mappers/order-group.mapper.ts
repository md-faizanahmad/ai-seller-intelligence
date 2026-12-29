import { Injectable } from '@nestjs/common';
import {
  NormalizedOrderRow,
  NormalizedOrderStatus,
} from './normalized-order.mapper.js';

export interface GroupedOrderItem {
  sellerSku: string | null;
  productName: string | null;
  quantity: number | null;
  unitPrice: number | null;
  lineTotal: number | null;
}

export interface GroupedOrder {
  externalOrderId: string | null;
  orderDate: Date | null;
  orderStatus: NormalizedOrderStatus;
  items: GroupedOrderItem[];
  totalAmount: number | null;
}

@Injectable()
export class OrderGroupMapper {
  groupRows(rows: NormalizedOrderRow[]): GroupedOrder[] {
    const groups = new Map<string, GroupedOrder>();
    let unidentifiedRowCount = 0;

    for (const row of rows) {
      const lineTotal =
        row.quantity === null || row.unitPrice === null
          ? null
          : this.calculateLineTotal(row.quantity, row.unitPrice);

      // Rows without an order ID stay separate.
      const groupKey = row.externalOrderId
        ? `order:${row.externalOrderId}`
        : `unidentified:${unidentifiedRowCount++}`;

      const existing = groups.get(groupKey);

      const item: GroupedOrderItem = {
        sellerSku: row.sellerSku,
        productName: row.productName,
        quantity: row.quantity,
        unitPrice: row.unitPrice,
        lineTotal,
      };

      if (existing) {
        existing.items.push(item);

        // Keep the first available date.
        if (existing.orderDate === null && row.orderDate !== null) {
          existing.orderDate = row.orderDate;
        }

        // Keep the first recognized status.
        if (
          existing.orderStatus === NormalizedOrderStatus.UNKNOWN &&
          row.orderStatus !== NormalizedOrderStatus.UNKNOWN
        ) {
          existing.orderStatus = row.orderStatus;
        }

        // Keep total only when every item has a valid line total.
        if (existing.totalAmount !== null && lineTotal !== null) {
          existing.totalAmount = this.roundAmount(
            existing.totalAmount + lineTotal,
          );
        } else {
          existing.totalAmount = null;
        }

        continue;
      }

      groups.set(groupKey, {
        externalOrderId: row.externalOrderId,
        orderDate: row.orderDate,
        orderStatus: row.orderStatus,
        items: [item],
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
