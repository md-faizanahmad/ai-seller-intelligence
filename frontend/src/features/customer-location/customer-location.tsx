'use client';

import { useState } from 'react';

import { CustomerLocationBreakdown } from './components/customer-location-breakdown';
import { CustomerLocationHeader } from './components/customer-location-header';
import { CityOrdersChart } from './components/city-orders-chart';
import { IndiaOrdersMap } from './components/india-orders-map';
import { StateOrdersChart } from './components/state-orders-chart';

import { useCustomerLocation } from './use-customer-location';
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
      <CustomerLocationHeader
        period={period}
        totalOrders={totalOrders}
        onPeriodChange={setPeriod}
      />

      {isPending ? (
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-xl bg-muted/50" />
          <div className="h-64 animate-pulse rounded-xl bg-muted/50" />
        </div>
      ) : isError ? (
        <div className="flex min-h-48 items-center justify-center  bg-destructive/5 text-sm text-destructive">
          Failed to load customer location data.
        </div>
      ) : !hasData ? (
        <div className="flex min-h-48 items-center justify-center rounded-xl border border-border bg-muted/20 text-sm text-muted-foreground">
          No customer location data available for this period.
        </div>
      ) : (
        <>
          <div className="space-y-5  bg-card p-4 sm:p-5">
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
                className="inline-flex h-9 items-center gap-2 border-2 rounded-3xl border-red-500  px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {view === 'chart' ? 'Map' : 'Chart'}
              </button>
            </div>

            {view === 'chart' ? (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {stateData.length > 0 && <StateOrdersChart data={stateData} />}

                {cityData.length > 0 && <CityOrdersChart data={cityData} />}
              </div>
            ) : (
              <IndiaOrdersMap items={data?.byState ?? []} />
            )}
          </div>

          {variant === 'detailed' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl  bg-card p-4">
                <CustomerLocationBreakdown
                  title="Orders by State"
                  items={data?.byState ?? []}
                  locationKey="customerState"
                />
              </div>

              <div className="rounded-xl  bg-card p-4">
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
