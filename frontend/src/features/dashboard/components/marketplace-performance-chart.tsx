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
import { useMarketplacePerformance } from '../hooks/use-marketplace-performance';
import type { AnalyticsPeriod } from '../types/dashboard.types';

interface MarketplacePerformanceChartProps {
  period: AnalyticsPeriod;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function MarketplacePerformanceChart({
  period,
}: MarketplacePerformanceChartProps) {
  const { data, isPending, isError } = useMarketplacePerformance(period);

  if (isPending) {
    return <div className="h-80 animate-pulse rounded-xl bg-muted" />;
  }

  if (isError) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-destructive">
        Failed to load marketplace performance.
      </div>
    );
  }

  const chartData = (data ?? []).map((item) => ({
    marketplace: item.marketplace,
    revenue: Number(item._sum.totalAmount ?? 0),
    orders: item._count._all,
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-muted-foreground">
        No marketplace sales data available for this period.
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 12, right: 12, left: 12, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="marketplace" tickLine={false} axisLine={false} />
          <YAxis
            tickFormatter={formatCurrency}
            tickLine={false}
            axisLine={false}
            width={90}
          />
          <Tooltip
            formatter={(value, name) => {
              if (name === 'Revenue') {
                return [formatCurrency(Number(value)), name];
              }

              return [value, name];
            }}
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            fill="var(--color-primary)"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
