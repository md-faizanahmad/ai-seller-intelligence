'use client';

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
import type { CustomerLocationParams } from './customer-location.types';

interface CustomerLocationProps {
  period?: CustomerLocationParams['period'];
  variant?: 'compact' | 'detailed';
}

export function CustomerLocation({
  period = '30d',
  variant = 'compact',
}: CustomerLocationProps) {
  const { data, isPending, isError } = useCustomerLocation({ period });

  if (isPending) {
    return <div className="h-64 animate-pulse bg-muted/50" />;
  }

  if (isError) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-destructive">
        Failed to load customer location data.
      </div>
    );
  }

  const cityData = (data?.byCity ?? [])
    .slice(0, variant === 'compact' ? 5 : 10)
    .map((item) => ({
      city: item.customerCity ?? 'Unknown',
      orders: item._count._all,
    }));

  const hasData =
    cityData.length > 0 ||
    (data?.byState?.length ?? 0) > 0 ||
    (data?.byCountry?.length ?? 0) > 0;

  if (!hasData) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No customer location data available for this period.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {cityData.length > 0 && (
        <div className="space-y-3">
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
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {variant === 'detailed' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <CustomerLocationBreakdown
            title="Orders by State"
            items={data?.byState ?? []}
            locationKey="customerState"
          />

          <CustomerLocationBreakdown
            title="Orders by Country"
            items={data?.byCountry ?? []}
            locationKey="customerCountry"
          />
        </div>
      )}
    </div>
  );
}
