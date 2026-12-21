'use client';

import {
  Boxes,
  IndianRupee,
  ShoppingCart,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';

import { useDashboardOverview } from '@/features/dashboard/hooks/use-dashboard-overview';
import type { AnalyticsPeriod } from '@/features/dashboard/services/dashboard.service';

import React from 'react';
import { Button } from '../../../components/ui/button';
import { SalesTrendsChart } from '@/features/dashboard/components/sales-trends-chart';
import { ProfitTrendsChart } from '@/features/dashboard/components/profit-trends-chart';
import { OrderStatusChart } from '@/features/dashboard/components/order-status-chart';
import { MarketplacePerformanceChart } from '@/features/dashboard/components/marketplace-performance-chart';
import { TopProductsTable } from '@/features/dashboard/components/top-products-table';
import { ExpenseBreakdownChart } from '@/features/dashboard/components/expense-breakdown-chart';

export const periods: { label: string; value: AnalyticsPeriod }[] = [
  { label: 'Today', value: 'today' },
  { label: '7 Days', value: '7d' },
  { label: '30 Days', value: '30d' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
  { label: 'All Time', value: 'all' },
];

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export default function DashboardPage() {
  const [period, setPeriod] = React.useState<AnalyticsPeriod>('30d');

  const { data, isPending, isError, error, refetch, isFetching } =
    useDashboardOverview(period);

  const metrics = data
    ? [
        {
          title: 'Total Revenue',
          value: currencyFormatter.format(data.sales.totalRevenue),
          description: 'Revenue from delivered orders',
          icon: IndianRupee,
        },
        {
          title: 'Total Orders',
          value: data.sales.totalOrders.toLocaleString('en-IN'),
          description: 'Orders in selected period',
          icon: ShoppingCart,
        },
        {
          title: 'Units Sold',
          value: data.sales.unitsSold.toLocaleString('en-IN'),
          description: 'Units from delivered orders',
          icon: Boxes,
        },
        {
          title: 'Net Profit',
          value: currencyFormatter.format(data.profitability.netProfit),
          description: `${data.profitability.profitMargin}% profit margin`,
          icon: TrendingUp,
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Overview of your seller business performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(event) =>
              setPeriod(event.target.value as AnalyticsPeriod)
            }
            className="h-9 rounded-md border bg-background px-3 text-sm"
            aria-label="Analytics period"
          >
            {periods.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            size="icon"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh dashboard"
          >
            <RefreshCw
              className={`size-4 ${isFetching ? 'animate-spin' : ''}`}
            />
          </Button>
        </div>
      </div>

      {isError && (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-destructive">
            {error.message || 'Unable to load dashboard analytics.'}
          </p>

          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isPending
          ? Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse rounded-xl border bg-muted/50"
              />
            ))
          : metrics.map((metric) => {
              const Icon = metric.icon;

              return (
                <div
                  key={metric.title}
                  className="rounded-xl border bg-background p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-muted-foreground">
                      {metric.title}
                    </p>

                    <div className="rounded-lg bg-muted p-2">
                      <Icon className="size-4 text-muted-foreground" />
                    </div>
                  </div>

                  <p className="mt-4 text-2xl font-bold tracking-tight">
                    {metric.value}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {metric.description}
                  </p>
                </div>
              );
            })}
      </section>

      {data && (
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border bg-background p-5 shadow-sm">
            <h2 className="font-semibold">Order Status</h2>

            <div className="mt-5 grid grid-cols-2 gap-4">
              {Object.entries(data.orderStatus).map(([status, count]) => (
                <div key={status}>
                  <p className="text-sm capitalize text-muted-foreground">
                    {status}
                  </p>
                  <p className="mt-1 text-xl font-semibold">
                    {count.toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border bg-background p-5 shadow-sm">
            <h2 className="font-semibold">Profitability</h2>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-muted-foreground">Product Cost</span>
                <span className="font-medium">
                  {currencyFormatter.format(data.profitability.productCost)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-sm">
                <span className="text-muted-foreground">Total Expenses</span>
                <span className="font-medium">
                  {currencyFormatter.format(data.expenses.total)}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t pt-4 text-sm">
                <span className="font-medium">Net Profit</span>
                <span className="font-semibold">
                  {currencyFormatter.format(data.profitability.netProfit)}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-xl border bg-card p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold">Sales Trends</h2>
            <p className="text-sm text-muted-foreground">
              Daily revenue from delivered orders
            </p>
          </div>

          <SalesTrendsChart period={period} />
        </section>

        <section className="rounded-xl border bg-card p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold">Profit Trends</h2>
            <p className="text-sm text-muted-foreground">
              Revenue, costs, expenses and net profit
            </p>
          </div>

          <ProfitTrendsChart period={period} />
        </section>
      </div>

      <section className="rounded-xl border bg-card p-5">
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Order Status</h2>
          <p className="text-sm text-muted-foreground">
            Distribution of orders by status
          </p>
        </div>

        <OrderStatusChart period={period} />
      </section>

      <section className="rounded-xl border bg-card p-5">
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Marketplace Performance</h2>
          <p className="text-sm text-muted-foreground">
            Delivered revenue by marketplace
          </p>
        </div>

        <MarketplacePerformanceChart period={period} />
      </section>

      <section className="rounded-xl border bg-card p-5">
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Top Products</h2>
          <p className="text-sm text-muted-foreground">
            Best-performing products by delivered sales revenue
          </p>
        </div>

        <TopProductsTable period={period} />
      </section>

      <section className="rounded-xl border bg-card p-5">
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Expense Breakdown</h2>
          <p className="text-sm text-muted-foreground">
            Expenses grouped by category
          </p>
        </div>

        <ExpenseBreakdownChart period={period} />
      </section>
    </div>
  );
}
