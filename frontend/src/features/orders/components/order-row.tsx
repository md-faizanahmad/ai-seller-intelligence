import type { Order } from '../services/orders.service';
import {
  formatCurrency,
  formatDate,
  getItemCount,
  getTotalUnits,
  marketplaceStyles,
  statusStyles,
} from '../orders.constants';

interface OrderRowProps {
  order: Order;
}

export function OrderRow({ order }: OrderRowProps) {
  return (
    <div className="grid grid-cols-1 gap-3 px-4 py-4 transition-colors hover:bg-muted/30 sm:px-5 lg:grid-cols-12 lg:items-center lg:gap-4">
      {/* Order ID */}
      <div className="min-w-0 lg:col-span-3">
        <p className="truncate text-sm font-medium">#{order.externalOrderId}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {getItemCount(order)} {getItemCount(order) === 1 ? 'item' : 'items'}
        </p>
      </div>

      {/* Marketplace */}
      <div className="lg:col-span-2">
        <span
          className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${
            marketplaceStyles[order.marketplace]
          }`}
        >
          {order.marketplace}
        </span>
      </div>

      {/* Date */}
      <div className="flex justify-between text-sm lg:col-span-2 lg:block">
        <span className="text-xs text-muted-foreground lg:hidden">
          Order Date
        </span>
        <span>{formatDate(order.orderDate)}</span>
      </div>

      {/* Items and units */}
      <div className="flex justify-between text-sm lg:col-span-2 lg:justify-center">
        <span className="text-xs text-muted-foreground lg:hidden">
          Items / Units
        </span>
        <span className="tabular-nums">
          {getItemCount(order)} / {getTotalUnits(order)}
        </span>
      </div>

      {/* Amount */}
      <div className="flex justify-between text-sm lg:col-span-1 lg:justify-end">
        <span className="text-xs text-muted-foreground lg:hidden">Amount</span>
        <span className="font-semibold tabular-nums">
          {formatCurrency(order.totalAmount)}
        </span>
      </div>

      {/* Status */}
      <div className="flex justify-between lg:col-span-2 lg:justify-end">
        <span className="text-xs text-muted-foreground lg:hidden">Status</span>
        <span
          className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${
            statusStyles[order.orderStatus]
          }`}
        >
          {order.orderStatus.replaceAll('_', ' ')}
        </span>
      </div>
    </div>
  );
}
