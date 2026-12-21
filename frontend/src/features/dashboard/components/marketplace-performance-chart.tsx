'use client';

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

import { useMarketplacePerformance } from '../hooks/use-marketplace-performance';
import type { AnalyticsPeriod } from '../types/dashboard.types';

interface MarketplacePerformanceChartProps {
  period: AnalyticsPeriod;
}

const MARKETPLACE_COLORS: Record<string, string> = {
  AMAZON: '#FF9900',
  FLIPKART: '#2874F0',
  MEESHO: '#E91E63',
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatMarketplace(value: string) {
  const names: Record<string, string> = {
    AMAZON: 'Amazon',
    FLIPKART: 'Flipkart',
    MEESHO: 'Meesho',
  };

  return names[value.toUpperCase()] ?? value;
}

export function MarketplacePerformanceChart({
  period,
}: MarketplacePerformanceChartProps) {
  const { data, isPending, isError } = useMarketplacePerformance(period);

  if (isPending) {
    return <div className="h-64 animate-pulse bg-muted/50" />;
  }

  if (isError) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-destructive">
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
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No marketplace sales data available for this period.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 12,
            right: 12,
            left: 12,
            bottom: 4,
          }}
          barSize={42}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--border)"
          />

          <XAxis
            dataKey="marketplace"
            tickFormatter={formatMarketplace}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
          />

          <YAxis
            tickFormatter={formatCurrency}
            tickLine={false}
            axisLine={false}
            width={85}
            tick={{ fontSize: 11 }}
          />

          <Tooltip
            cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
            formatter={(value, name) => {
              if (name === 'Revenue') {
                return [formatCurrency(Number(value)), name];
              }

              return [value, name];
            }}
            labelFormatter={(label) => formatMarketplace(String(label))}
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--background)',
              fontSize: '12px',
            }}
          />

          <Bar dataKey="revenue" name="Revenue" radius={[5, 5, 0, 0]}>
            {chartData.map((item) => (
              <Cell
                key={item.marketplace}
                fill={
                  MARKETPLACE_COLORS[item.marketplace.toUpperCase()] ??
                  '#64748B'
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
