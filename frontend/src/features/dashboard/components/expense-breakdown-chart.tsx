'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useExpenses } from '../hooks/use-expenses';
import type { AnalyticsPeriod } from '../types/dashboard.types';

interface ExpenseBreakdownChartProps {
  period: AnalyticsPeriod;
}

const COLORS = [
  '#3b82f6',
  '#f59e0b',
  '#16a34a',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

export function ExpenseBreakdownChart({ period }: ExpenseBreakdownChartProps) {
  const { data, isPending, isError } = useExpenses(period);

  if (isPending) {
    return <div className="h-80 animate-pulse rounded-xl bg-muted" />;
  }

  if (isError) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-destructive">
        Failed to load expense breakdown.
      </div>
    );
  }

  const chartData = (data ?? []).map((item) => ({
    name: item.type.replaceAll('_', ' '),
    amount: Number(item._sum.amount ?? 0),
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-muted-foreground">
        No expense data available for this period.
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="amount"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={105}
            paddingAngle={3}
          >
            {chartData.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>

          <Tooltip formatter={(value) => formatCurrency(Number(value))} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
