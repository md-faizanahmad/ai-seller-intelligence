'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useOrderStatus } from '../hooks/use-order-status';
import type { AnalyticsPeriod } from '../types/dashboard.types';

interface OrderStatusChartProps {
  period: AnalyticsPeriod;
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#f59e0b',
  CONFIRMED: '#3b82f6',
  SHIPPED: '#8b5cf6',
  DELIVERED: '#16a34a',
  CANCELLED: '#ef4444',
  RETURN_REQUESTED: '#f97316',
  RETURNED: '#64748b',
  RTO_INITIATED: '#ec4899',
  RTO: '#dc2626',
};

export function OrderStatusChart({ period }: OrderStatusChartProps) {
  const { data, isPending, isError } = useOrderStatus(period);

  if (isPending) {
    return <div className="h-80 animate-pulse rounded-xl bg-muted" />;
  }

  if (isError) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-destructive">
        Failed to load order status.
      </div>
    );
  }

  const chartData = (data ?? []).map((item) => ({
    name: item.orderStatus.replaceAll('_', ' '),
    value: item._count._all,
    color: STATUS_COLORS[item.orderStatus] ?? '#94a3b8',
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-muted-foreground">
        No order data available for this period.
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={105}
            paddingAngle={3}
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
