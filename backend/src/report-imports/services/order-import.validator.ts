import { OrderStatus } from '@prisma/client';
import { GroupedOrder } from '../mappers/order-group.mapper.js';
import { NormalizedOrderStatus } from '../mappers/normalized-order.mapper.js';

export interface OrderValidationResult {
  valid: boolean;
  status: OrderStatus | null;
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
    const status = ORDER_STATUS_MAP[order.orderStatus] ?? null;

    return {
      valid: true,
      status,
    };
  }
}
