'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { usePaymentMethod } from './use-payment-method';
import { PaymentMethodBreakdown } from './components/payment-method-breakdown';

interface PaymentMethodProps {
  period?: '7d' | '30d' | '90d' | '12m' | 'all';
}

const PAYMENT_COLORS: Record<string, string> = {
  COD: '#F59E0B',
  PREPAID: '#2874F0',
};

export function PaymentMethod({ period = '30d' }: PaymentMethodProps) {
  const { data, isPending, isError } = usePaymentMethod({ period });

  if (isPending) {
    return <div className="h-64 animate-pulse rounded-lg bg-muted/50" />;
  }

  if (isError) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-destructive">
        Failed to load payment method data.
      </div>
    );
  }

  const items = data?.byPaymentMethod ?? [];

  const chartData = items
    .filter((item) => item.totalItems > 0)
    .map((item) => ({
      name: item.paymentMethod ?? 'Unknown',
      items: item.totalItems,
    }));

  const totalItems = chartData.reduce((total, item) => total + item.items, 0);

  if (totalItems === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No delivered payment data available for this period.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Items by Payment Method</h3>

        <div className="relative h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="items"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={3}
              >
                {chartData.map((item, index) => (
                  <Cell
                    key={`${item.name}-${index}`}
                    fill={PAYMENT_COLORS[item.name.toUpperCase()] ?? '#64748B'}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) => [`${value} items`, 'Quantity']}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--background)',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tabular-nums">
              {totalItems}
            </span>
            <span className="text-xs text-muted-foreground">Total Items</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Payment Breakdown</h3>
        <PaymentMethodBreakdown items={items} />
      </div>
    </div>
  );
}
