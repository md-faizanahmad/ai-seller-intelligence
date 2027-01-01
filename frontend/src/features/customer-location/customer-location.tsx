'use client';

import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { useCustomerLocation } from './use-customer-location';
import { CustomerLocationBreakdown } from './components/customer-location-breakdown';
import { CustomerLocationHeader } from './components/customer-location-header';
import { IndiaOrdersMap } from './components/india-orders-map';
import type { CustomerLocationParams } from './customer-location.types';

interface CustomerLocationProps {
  period?: CustomerLocationParams['period'];
  variant?: 'compact' | 'detailed';
}

const STATE_COLORS = [
  '#2874F0',
  '#16A34A',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#0891B2',
];

const CITY_COLORS = [
  '#8B5CF6',
  '#EC4899',
  '#0891B2',
  '#EA580C',
  '#16A34A',
  '#2874F0',
];

export function CustomerLocation({
  period: initialPeriod = '30d',
  variant = 'compact',
}: CustomerLocationProps) {
  const [period, setPeriod] =
    useState<NonNullable<CustomerLocationParams['period']>>(initialPeriod);

  const [view, setView] = useState<'chart' | 'map'>('chart');

  const { data, isPending, isError } = useCustomerLocation({ period });

  const stateData = (data?.byState ?? [])
    .slice(0, variant === 'compact' ? 5 : 10)
    .map((item) => ({
      name: item.customerState ?? 'Unknown',
      orders: item._count._all,
    }));

  const cityData = (data?.byCity ?? [])
    .slice(0, variant === 'compact' ? 5 : 10)
    .map((item) => ({
      name: item.customerCity ?? 'Unknown',
      orders: item._count._all,
    }));

  const totalOrders = (data?.byState ?? []).reduce(
    (total, item) => total + item._count._all,
    0,
  );

  const hasData =
    stateData.length > 0 ||
    cityData.length > 0 ||
    (data?.byCountry?.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      <CustomerLocationHeader period={period} onPeriodChange={setPeriod} />

      {isPending ? (
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-xl bg-muted/50" />
          <div className="h-64 animate-pulse rounded-xl bg-muted/50" />
        </div>
      ) : isError ? (
        <div className="flex min-h-48 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/5 text-sm text-destructive">
          Failed to load customer location data.
        </div>
      ) : !hasData ? (
        <div className="flex min-h-48 items-center justify-center rounded-xl border border-border bg-muted/20 text-sm text-muted-foreground">
          No customer location data available for this period.
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">
              Total Orders with Location Data
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {totalOrders.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="space-y-5 rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold">
                {view === 'chart'
                  ? 'Location Distribution'
                  : 'India Orders Map'}
              </h3>

              <button
                type="button"
                onClick={() =>
                  setView((current) => (current === 'chart' ? 'map' : 'chart'))
                }
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {view === 'chart' ? 'Map' : 'Chart'}
              </button>
            </div>

            {view === 'chart' ? (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {stateData.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-muted-foreground">
                      Orders by State
                    </h4>

                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={stateData}
                          margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="var(--border)"
                          />
                          <XAxis
                            dataKey="name"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 11 }}
                            interval={0}
                          />
                          <YAxis
                            allowDecimals={false}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 11 }}
                            width={35}
                          />
                          <Tooltip
                            cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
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
                            radius={[5, 5, 0, 0]}
                          >
                            {stateData.map((item, index) => (
                              <Cell
                                key={`${item.name}-${index}`}
                                fill={STATE_COLORS[index % STATE_COLORS.length]}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {cityData.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-muted-foreground">
                      Orders by City
                    </h4>

                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={cityData}
                          margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="var(--border)"
                          />
                          <XAxis
                            dataKey="name"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 11 }}
                            interval={0}
                          />
                          <YAxis
                            allowDecimals={false}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 11 }}
                            width={35}
                          />
                          <Tooltip
                            cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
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
                            radius={[5, 5, 0, 0]}
                          >
                            {cityData.map((item, index) => (
                              <Cell
                                key={`${item.name}-${index}`}
                                fill={CITY_COLORS[index % CITY_COLORS.length]}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <IndiaOrdersMap items={data?.byState ?? []} />
            )}
          </div>

          {variant === 'detailed' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-4">
                <CustomerLocationBreakdown
                  title="Orders by State"
                  items={data?.byState ?? []}
                  locationKey="customerState"
                />
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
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
