'use client';

import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { useCustomerLocation } from './use-customer-location';
import { CustomerLocationBreakdown } from './components/customer-location-breakdown';
import { CustomerLocationHeader } from './components/customer-location-header';
import type { CustomerLocationParams } from './customer-location.types';

interface CustomerLocationProps {
  period?: CustomerLocationParams['period'];
  variant?: 'compact' | 'detailed';
}

export function CustomerLocation({
  period: initialPeriod = '30d',
  variant = 'compact',
}: CustomerLocationProps) {
  const [period, setPeriod] =
    useState<NonNullable<CustomerLocationParams['period']>>(initialPeriod);

  const { data, isPending, isError } = useCustomerLocation({ period });

  const cityData = (data?.byCity ?? [])
    .slice(0, variant === 'compact' ? 5 : 10)
    .map((item) => ({
      city: item.customerCity ?? 'Unknown',
      orders: item._count._all,
    }));

  const totalOrders = (data?.byCity ?? []).reduce(
    (total, item) => total + item._count._all,
    0,
  );

  const hasData =
    cityData.length > 0 ||
    (data?.byState?.length ?? 0) > 0 ||
    (data?.byCountry?.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      <CustomerLocationHeader period={period} onPeriodChange={setPeriod} />

      {isPending ? (
        <div className="space-y-6">
          <div className="h-24 animate-pulse rounded-xl border border-border bg-muted/40" />
          <div className="h-64 animate-pulse rounded-xl border border-border bg-muted/40" />
        </div>
      ) : isError ? (
        <div className="flex min-h-48 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/5 px-4 text-center text-sm text-destructive">
          Failed to load customer location data.
        </div>
      ) : !hasData ? (
        <div className="flex min-h-48 items-center justify-center rounded-xl border border-border bg-muted/20 px-4 text-center text-sm text-muted-foreground">
          No customer location data available for this period.
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <p className="text-sm font-medium text-muted-foreground">
              Total Orders with Location Data
            </p>

            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {totalOrders.toLocaleString('en-IN')}
            </p>
          </div>

          {cityData.length > 0 && (
            <section className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
              <h3 className="text-sm font-semibold">Orders by City</h3>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={cityData}
                    margin={{
                      top: 12,
                      right: 12,
                      left: 0,
                      bottom: 4,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--border)"
                    />

                    <XAxis
                      dataKey="city"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11 }}
                      tickMargin={8}
                    />

                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11 }}
                      width={35}
                    />

                    <Tooltip
                      cursor={{
                        fill: 'var(--muted)',
                        opacity: 0.35,
                      }}
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--background)',
                        fontSize: '12px',
                      }}
                    />

                    <Bar
                      dataKey="orders"
                      name="Orders"
                      fill="#2874F0"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {variant === 'detailed' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
                <CustomerLocationBreakdown
                  title="Orders by State"
                  items={data?.byState ?? []}
                  locationKey="customerState"
                />
              </div>

              <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
                <CustomerLocationBreakdown
                  title="Orders by Country"
                  items={data?.byCountry ?? []}
                  locationKey="customerCountry"
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
