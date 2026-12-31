'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSalesTrends } from '../hooks/use-sales-trends';
import type { AnalyticsPeriod } from '../types/dashboard.types';

interface SalesTrendsChartProps {
  period: AnalyticsPeriod;
}

interface DailySales {
  date: string;
  revenue: number;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function aggregateSalesByDate(records: readonly object[]): DailySales[] {
  const dailySales = new Map<string, number>();

  for (const item of records) {
    const record = item as Record<string, unknown>;
    const date = record.date ?? record.sale_date ?? record.created_at;
    const revenue =
      record.revenue ?? record.total_revenue ?? record.total_sales;

    if (typeof date !== 'string' || revenue == null) continue;

    const day = date.slice(0, 10);
    const amount = Number(revenue);

    if (!Number.isFinite(amount)) continue;

    dailySales.set(day, (dailySales.get(day) ?? 0) + amount);
  }

  return Array.from(dailySales, ([date, revenue]) => ({
    date,
    revenue,
  })).sort((a, b) => a.date.localeCompare(b.date));
}

export function SalesTrendsChart({ period }: SalesTrendsChartProps) {
  const { data, isPending, isError } = useSalesTrends(period);

  if (isPending) {
    return <div className="h-80 animate-pulse rounded-xl bg-muted" />;
  }

  if (isError) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-destructive">
        Failed to load sales trends.
      </div>
    );
  }

  const chartData = aggregateSalesByDate(data ?? []);

  if (chartData.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-muted-foreground">
        No sales data available for this period.
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 12, right: 12, left: 12, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value: string) =>
              new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
              })
            }
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={formatCurrency}
            tickLine={false}
            axisLine={false}
            width={90}
          />
          <Tooltip
            labelFormatter={(value) => String(value)}
            formatter={(value) => [formatCurrency(Number(value)), 'Revenue']}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="var(--color-primary)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
