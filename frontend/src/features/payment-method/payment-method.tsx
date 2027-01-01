'use client';

import { PaymentMethodBreakdown } from './components/payment-method-breakdown';
import { PaymentMethodChart } from './components/payment-method-chart';
import { usePaymentMethod } from './use-payment-method';
import type { PaymentMethodParams } from './payment-method.types';

interface PaymentMethodProps {
  period?: PaymentMethodParams['period'];
}

export function PaymentMethod({ period = 'all' }: PaymentMethodProps) {
  const { data, isPending, isError } = usePaymentMethod({ period });

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-xl bg-muted/50" />
        <div className="h-80 animate-pulse rounded-xl bg-muted/50" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/5 text-sm text-destructive">
        Failed to load payment method data.
      </div>
    );
  }

  const items = data ?? [];

  if (items.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-muted/20 text-sm text-muted-foreground">
        No delivered payment data available for this period.
      </div>
    );
  }

  const chartData = items
    .map((item) => ({
      name: item.paymentMethod ?? 'Unknown',
      items: Number(item.totalItems ?? 0),
    }))
    .filter((item) => item.items > 0);

  const totalItems = chartData.reduce((total, item) => total + item.items, 0);

  const totalOrders = items.reduce(
    (total, item) => total + item._count._all,
    0,
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <PaymentMethodChart data={chartData} totalItems={totalItems} />

      <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="space-y-1">
          <h3 className="text-base font-semibold">Payment Breakdown</h3>
          <p className="text-sm text-muted-foreground">
            Orders, revenue and item quantities
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">Total Orders</p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {totalOrders.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="rounded-lg bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">Total Items</p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {totalItems.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <PaymentMethodBreakdown items={items} />
        </div>
      </div>
    </div>
  );
}
