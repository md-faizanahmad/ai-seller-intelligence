'use client';

import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

import {
  getOrders,
  type Marketplace,
  type OrderStatus,
} from '@/features/orders/services/orders.service';

import { Pagination } from '@/components/ui/pagination';

import { OrdersHeader } from './components/orders-header';
import { OrdersFilters } from './components/orders-filters';
import { OrdersList } from './components/orders-list';

import { PAGE_SIZE } from './orders.constants';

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

  // Search is limited to the currently fetched server page.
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
      <OrdersHeader isFetching={isFetching} onRefresh={() => refetch()} />

      {/* Search and filters */}
      <OrdersFilters
        search={search}
        marketplace={marketplace}
        orderStatus={orderStatus}
        startDate={startDate}
        endDate={endDate}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onMarketplaceChange={(value) => {
          setMarketplace(value);
          handleFilterChange();
        }}
        onStatusChange={(value) => {
          setOrderStatus(value);
          handleFilterChange();
        }}
        onStartDateChange={(value) => {
          setStartDate(value);
          handleFilterChange();
        }}
        onEndDateChange={(value) => {
          setEndDate(value);
          handleFilterChange();
        }}
      />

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
        <>
          <OrdersList orders={filteredOrders} search={search} />

          {/* Pagination */}
          {pagination && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
              isDisabled={isFetching}
            />
          )}
        </>
      )}
    </div>
  );
}
