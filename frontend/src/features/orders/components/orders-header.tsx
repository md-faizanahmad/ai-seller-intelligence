import { RefreshCw } from 'lucide-react';

interface OrdersHeaderProps {
  isFetching: boolean;
  onRefresh: () => void;
}

export function OrdersHeader({ isFetching, onRefresh }: OrdersHeaderProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          View and manage your marketplace orders.
        </p>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={isFetching}
        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-input px-3 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
      >
        <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
        Refresh
      </button>
    </div>
  );
}
