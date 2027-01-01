'use client';

import { Banknote, CreditCard, Package, ShoppingBag } from 'lucide-react';

import { useCountUp } from '@/features/analytics/hooks/use-count-up';
import type { PaymentMethodItem } from '../payment-method.types';

interface PaymentMethodBreakdownProps {
  items: PaymentMethodItem[];
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number) {
  return Math.round(value).toLocaleString('en-IN');
}

function getPaymentDetails(method: string | null) {
  const normalized = method?.toUpperCase();

  if (normalized === 'COD') {
    return {
      label: 'Cash on Delivery',
      icon: Banknote,
      color: 'text-amber-600',
      background: 'bg-amber-500/10',
    };
  }

  if (normalized === 'PREPAID') {
    return {
      label: 'Prepaid',
      icon: CreditCard,
      color: 'text-blue-600',
      background: 'bg-blue-500/10',
    };
  }

  return {
    label: method ?? 'Unknown',
    icon: ShoppingBag,
    color: 'text-muted-foreground',
    background: 'bg-muted',
  };
}

function PaymentMethodCard({ item }: { item: PaymentMethodItem }) {
  const payment = getPaymentDetails(item.paymentMethod);
  const Icon = payment.icon;

  const animatedOrders = useCountUp(item._count._all);
  const animatedItems = useCountUp(item.totalItems);
  const animatedRevenue = useCountUp(Number(item._sum.totalAmount ?? 0));

  return (
    <div className="rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/20">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${payment.background} ${payment.color}`}
        >
          <Icon size={21} strokeWidth={2} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold">{payment.label}</p>
          <p className="text-xs text-muted-foreground">Payment Method</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-muted/40 p-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ShoppingBag size={14} />
            <span className="text-xs">Orders</span>
          </div>

          <p className="mt-2 text-lg font-semibold tabular-nums">
            {formatNumber(animatedOrders)}
          </p>
        </div>

        <div className="rounded-lg bg-muted/40 p-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Package size={14} />
            <span className="text-xs">Items</span>
          </div>

          <p className="mt-2 text-lg font-semibold tabular-nums">
            {formatNumber(animatedItems)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-lg border border-border px-3 py-3">
        <div>
          <p className="text-xs text-muted-foreground">Total Revenue</p>

          <p className="mt-1 text-base font-bold tabular-nums">
            {formatCurrency(animatedRevenue)}
          </p>
        </div>

        <div
          className={`rounded-lg p-2 ${payment.background} ${payment.color}`}
        >
          <Banknote size={19} />
        </div>
      </div>
    </div>
  );
}

export function PaymentMethodBreakdown({ items }: PaymentMethodBreakdownProps) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <PaymentMethodCard
          key={`${item.paymentMethod ?? 'unknown'}-${index}`}
          item={item}
        />
      ))}
    </div>
  );
}
