'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

import {
  getOrders,
  type Marketplace,
  type Order,
  type OrderStatus,
} from '@/features/orders/services/orders.service';

const PAGE_SIZE = 20;

const statusStyles: Record<OrderStatus, string> = {
  PENDING: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  CONFIRMED: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  SHIPPED: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  DELIVERED: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  CANCELLED: 'bg-red-500/10 text-red-600 dark:text-red-400',
  RETURN_REQUESTED: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  RETURNED: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  RTO_INITIATED: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
};

const marketplaceStyles: Record<Marketplace, string> = {
  AMAZON: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  FLIPKART: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  MEESHO: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
};

const statuses: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'RETURN_REQUESTED',
  'RETURNED',
  'RTO_INITIATED',
];

const formatCurrency = (amount: string | number | null) => {
  if (amount === null) return '—';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const getItemCount = (order: Order) => order.items.length;

const getTotalUnits = (order: Order) =>
  order.items.reduce((total, item) => total + item.quantity, 0);

export function OrdersPage() {
  const [search, setSearch] = useState('');
  const [marketplace, setMarketplace] = useState<Marketplace | 'ALL'>('ALL');
  const [orderStatus, setOrderStatus] = useState<OrderStatus | 'ALL'>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const queryParams = useMemo(
    () => ({
      ...(marketplace !== 'ALL' && { marketplace }),
      ...(orderStatus !== 'ALL' && { orderStatus }),
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
      page,
      limit: PAGE_SIZE,
    }),
    [marketplace, orderStatus, startDate, endDate, page],
  );

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['orders', queryParams],
    queryFn: () => getOrders(queryParams),
    placeholderData: (previousData) => previousData,
  });

  const orders = useMemo(() => data?.data ?? [], [data?.data]);
  const pagination = data?.pagination;

  // Search is limited to the currently fetched page.
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return orders;

    return orders.filter((order) =>
      order.externalOrderId.toLowerCase().includes(query),
    );
  }, [orders, search]);

  const handleFilterChange = () => {
    setPage(1);
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground">
            View and manage your marketplace orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-input px-3 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Search */}
      <div className="relative w-full sm:max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search order ID on this page..."
          className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
        />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={marketplace}
          onChange={(event) => {
            setMarketplace(event.target.value as Marketplace | 'ALL');
            handleFilterChange();
          }}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring"
        >
          <option value="ALL">All Marketplaces</option>
          <option value="AMAZON">Amazon</option>
          <option value="FLIPKART">Flipkart</option>
          <option value="MEESHO">Meesho</option>
        </select>

        <select
          value={orderStatus}
          onChange={(event) => {
            setOrderStatus(event.target.value as OrderStatus | 'ALL');
            handleFilterChange();
          }}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring"
        >
          <option value="ALL">All Statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.replaceAll('_', ' ')}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={startDate}
          onChange={(event) => {
            setStartDate(event.target.value);
            handleFilterChange();
          }}
          aria-label="Start date"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring"
        />

        <input
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={(event) => {
            setEndDate(event.target.value);
            handleFilterChange();
          }}
          aria-label="End date"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring"
        />
      </div>

      {/* List heading */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">All Orders</h2>
        <span className="text-sm text-muted-foreground">
          {pagination?.total ?? 0} orders
        </span>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="rounded-xl border border-border p-12 text-center">
          <RefreshCw className="mx-auto size-5 animate-spin text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            Loading orders...
          </p>
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="rounded-xl border border-destructive/30 p-8 text-center">
          <p className="text-sm font-medium text-destructive">
            Failed to load orders.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Please refresh and try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg border border-input px-4 py-2 text-sm hover:bg-muted"
          >
            Try again
          </button>
        </div>
      )}

      {/* Orders list */}
      {!isLoading && !isError && (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {filteredOrders.length > 0 ? (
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
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="grid grid-cols-1 gap-3 px-4 py-4 transition-colors hover:bg-muted/30 sm:px-5 lg:grid-cols-12 lg:items-center lg:gap-4"
                  >
                    {/* Order ID */}
                    <div className="min-w-0 lg:col-span-3">
                      <p className="truncate text-sm font-medium">
                        #{order.externalOrderId}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {getItemCount(order)}{' '}
                        {getItemCount(order) === 1 ? 'item' : 'items'}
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
                      <span className="text-xs text-muted-foreground lg:hidden">
                        Amount
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>

                    {/* Status */}
                    <div className="flex justify-between lg:col-span-2 lg:justify-end">
                      <span className="text-xs text-muted-foreground lg:hidden">
                        Status
                      </span>
                      <span
                        className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${
                          statusStyles[order.orderStatus]
                        }`}
                      >
                        {order.orderStatus.replaceAll('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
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
          )}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !isError && pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
            {' · '}
            {pagination.total} orders
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-input px-3 text-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-4" />
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages || isFetching}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-input px-3 text-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
