import { Injectable } from '@nestjs/common';
import {
  NormalizedOrderRow,
  NormalizedOrderStatus,
} from './normalized-order.mapper.js';

export interface GroupedOrderItem {
  sellerSku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface GroupedOrder {
  externalOrderId: string;
  orderDate: Date;
  orderStatus: NormalizedOrderStatus;
  items: GroupedOrderItem[];
  totalAmount: number;
}

@Injectable()
export class OrderGroupMapper {
  groupRows(rows: NormalizedOrderRow[]): GroupedOrder[] {
    const groups = new Map<string, GroupedOrder>();

    for (const row of rows) {
      if (row.unitPrice === null) {
        throw new Error(
          `Missing unit price for order ${row.externalOrderId}, SKU ${row.sellerSku}.`,
        );
      }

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
          quantity: row.quantity,
          unitPrice: row.unitPrice,
          lineTotal: this.calculateLineTotal(row.quantity, row.unitPrice),
        });

        existing.totalAmount = this.roundAmount(
          existing.totalAmount +
            this.calculateLineTotal(row.quantity, row.unitPrice),
        );

        continue;
      }

      const lineTotal = this.calculateLineTotal(row.quantity, row.unitPrice);

      groups.set(row.externalOrderId, {
        externalOrderId: row.externalOrderId,
        orderDate: row.orderDate,
        orderStatus: row.orderStatus,
        items: [
          {
            sellerSku: row.sellerSku,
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
