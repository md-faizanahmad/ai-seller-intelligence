'use client';

import { useQuery } from '@tanstack/react-query';
import {
  AnalyticsPeriod,
  getAnalyticsOverview,
} from '../services/analytics.service';

function currency(value: number | string | null | undefined) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
}

function number(value: number | undefined) {
  return new Intl.NumberFormat('en-IN').format(value ?? 0);
}

function MetricCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description?: string;
}) {
  return (
    <div className="bg-white p-5 shadow-sm dark:bg-gray-900">
      <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">
        {value}
      </p>
      {description && (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}

export function AnalyticsOverview({ period }: { period: AnalyticsPeriod }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['analytics', 'overview', period],
    queryFn: () => getAnalyticsOverview(period),
  });

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse bg-gray-100 dark:bg-gray-800"
          />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="bg-white p-5 text-sm text-red-600 shadow-sm dark:bg-gray-900">
        Unable to load analytics overview.
        <button
          type="button"
          onClick={() => void refetch()}
          className="ml-2 font-medium underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={currency(data.sales.totalRevenue)}
          description="Revenue from orders"
        />

        <MetricCard
          title="Total Orders"
          value={number(data.sales.totalOrders)}
          description="Orders in selected period"
        />

        <MetricCard
          title="Units Sold"
          value={number(data.sales.unitsSold)}
          description="Total units sold"
        />

        <MetricCard
          title="Net Profit"
          value={currency(data.profitability.netProfit)}
          description={`Profit margin: ${Number(
            data.profitability.profitMargin ?? 0,
          ).toFixed(2)}%`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Delivered Orders"
          value={number(data.orderStatus.delivered)}
        />

        <MetricCard
          title="Cancelled Orders"
          value={number(data.orderStatus.cancelled)}
        />

        <MetricCard
          title="Returned Orders"
          value={number(data.orderStatus.returned)}
        />

        <MetricCard title="RTO Orders" value={number(data.orderStatus.rto)} />
      </div>

      <section className="bg-white p-5 shadow-sm dark:bg-gray-900">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          Financial Summary
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Product Cost
            </p>
            <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
              {currency(data.profitability.productCost)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Expenses
            </p>
            <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
              {currency(data.expenses.total)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Net Profit
            </p>
            <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
              {currency(data.profitability.netProfit)}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
