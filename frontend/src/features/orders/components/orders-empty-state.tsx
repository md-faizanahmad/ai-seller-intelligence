import { Search, ShoppingBag } from 'lucide-react';

interface OrdersEmptyStateProps {
  search: string;
}

export function OrdersEmptyState({ search }: OrdersEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
        {search ? (
          <Search className="size-5 text-muted-foreground" />
        ) : (
          <ShoppingBag className="size-5 text-muted-foreground" />
        )}
      </div>

      <h3 className="text-sm font-semibold">
        {search ? 'No orders found' : 'No orders yet'}
      </h3>

      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {search
          ? 'Try another order ID.'
          : 'Orders will appear here after importing marketplace order reports.'}
      </p>
    </div>
  );
}
