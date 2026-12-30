import { OrderStatus } from '@prisma/client';

import { GroupedOrder } from '../mappers/order-group.mapper.js';
import { NormalizedOrderStatus } from '../mappers/normalized-order.mapper.js';

export type OrderValidationError =
  | 'UNSUPPORTED_STATUS'
  | 'NO_ITEMS'
  | 'INVALID_ORDER_DATE'
  | 'INVALID_TOTAL_AMOUNT'
  | 'INVALID_QUANTITY'
  | 'INVALID_UNIT_PRICE';

export interface OrderValidationResult {
  valid: boolean;
  status: OrderStatus | null;
  error?: OrderValidationError;
}

const ORDER_STATUS_MAP: Record<NormalizedOrderStatus, OrderStatus | null> = {
  PENDING: OrderStatus.PENDING,
  CONFIRMED: OrderStatus.CONFIRMED,
  SHIPPED: OrderStatus.SHIPPED,
  DELIVERED: OrderStatus.DELIVERED,
  CANCELLED: OrderStatus.CANCELLED,
  RETURN_REQUESTED: OrderStatus.RETURN_REQUESTED,
  RETURNED: OrderStatus.RETURNED,
  RTO_INITIATED: OrderStatus.RTO_INITIATED,
  RTO: OrderStatus.RTO,
  UNKNOWN: null,
};

export class OrderImportValidator {
  static validate(order: GroupedOrder): OrderValidationResult {
    if (!order.items.length) {
      return { valid: false, status: null, error: 'NO_ITEMS' };
    }

    if (
      !(order.orderDate instanceof Date) ||
      Number.isNaN(order.orderDate.getTime())
    ) {
      return { valid: false, status: null, error: 'INVALID_ORDER_DATE' };
    }

    if (
      order.totalAmount !== null &&
      (!Number.isFinite(order.totalAmount) || order.totalAmount < 0)
    ) {
      return { valid: false, status: null, error: 'INVALID_TOTAL_AMOUNT' };
    }

    for (const item of order.items) {
      if (
        item.quantity !== null &&
        (!Number.isInteger(item.quantity) || item.quantity <= 0)
      ) {
        return { valid: false, status: null, error: 'INVALID_QUANTITY' };
      }

      if (
        item.unitPrice !== null &&
        (!Number.isFinite(item.unitPrice) || item.unitPrice < 0)
      ) {
        return { valid: false, status: null, error: 'INVALID_UNIT_PRICE' };
      }
    }

    const status = ORDER_STATUS_MAP[order.orderStatus];

    if (status === null) {
      return {
        valid: true,
        status: null,
        error: 'UNSUPPORTED_STATUS',
      };
    }

    return {
      valid: true,
      status,
    };
  }
}
