import type { PaymentMethodItem } from '../payment-method.types';

interface PaymentMethodBreakdownProps {
  items: PaymentMethodItem[];
}

function formatCurrency(value: number | string | null) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
}

function formatPaymentMethod(method: string | null) {
  if (!method) return 'Unknown';

  const normalized = method.toUpperCase();

  if (normalized === 'COD') return 'Cash on Delivery';
  if (normalized === 'PREPAID') return 'Prepaid';

  return method;
}

export function PaymentMethodBreakdown({ items }: PaymentMethodBreakdownProps) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={`${item.paymentMethod ?? 'unknown'}-${index}`}
          className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-0"
        >
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-semibold">
              {formatPaymentMethod(item.paymentMethod)}
            </p>

            <p className="text-xs text-muted-foreground">
              {item._count._all} orders
            </p>

            <p className="text-xs text-muted-foreground">
              {formatCurrency(item._sum.totalAmount)}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-lg font-semibold tabular-nums">
              {item.totalItems}
            </p>
            <p className="text-xs text-muted-foreground">Items</p>
          </div>
        </div>
      ))}
    </div>
  );
}
