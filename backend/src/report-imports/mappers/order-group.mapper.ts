import { Injectable, BadRequestException } from '@nestjs/common';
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
        if (
          existing.orderDate.getTime() !== row.orderDate.getTime() ||
          existing.orderStatus !== row.orderStatus
        ) {
          throw new BadRequestException(
            `Inconsistent data found for order ${row.externalOrderId}`,
          );
        }

        existing.items.push({
          sellerSku: row.sellerSku,
          productName: row.productName,
          quantity: row.quantity,
          unitPrice: row.unitPrice,
          lineTotal,
        });

        if (existing.totalAmount !== null && lineTotal !== null) {
          existing.totalAmount = this.roundAmount(
            existing.totalAmount + lineTotal,
          );
        } else {
          existing.totalAmount = null;
        }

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
