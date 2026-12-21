import type { Order } from '../services/orders.service';
import { OrderRow } from './order-row';
import { OrdersEmptyState } from './orders-empty-state';

interface OrdersListProps {
  orders: Order[];
  search: string;
}

export function OrdersList({ orders, search }: OrdersListProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {orders.length > 0 ? (
        <>
          {/* Desktop heading */}
          <div className="hidden grid-cols-12 gap-4 border-b border-border bg-muted/40 px-5 py-3 text-xs font-medium text-muted-foreground lg:grid">
            <div className="col-span-3">Order</div>
            <div className="col-span-2">Marketplace</div>
            <div className="col-span-2">Date</div>
            <div className="col-span-2 text-center">Items / Units</div>
            <div className="col-span-1 text-right">Amount</div>
            <div className="col-span-2 text-right">Status</div>
          </div>

          <div className="divide-y divide-border">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </div>
        </>
      ) : (
        <OrdersEmptyState search={search} />
      )}
    </div>
  );
}
