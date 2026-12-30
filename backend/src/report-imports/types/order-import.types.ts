import { Marketplace } from '@prisma/client';

import { GroupedOrder } from '../mappers/order-group.mapper.js';
import { OrderValidationError } from '../services/order-import.validator.js';

export interface ImportOrdersInput {
  userId: string;
  marketplace: Marketplace;
  orders: GroupedOrder[];
  reportImportId: string;
}

export interface SkippedOrderDetail {
  externalOrderId: string;
  reason:
    | OrderValidationError
    | 'MISSING_REQUIRED_FIELDS'
    | 'NO_ITEMS'
    | 'DATABASE_ERROR';
}

export interface ImportOrdersResult {
  importedOrders: number;
  importedItems: number;
  skippedOrders: number;
  duplicateOrders: string[];
  skippedOrderDetails: SkippedOrderDetail[];
}
