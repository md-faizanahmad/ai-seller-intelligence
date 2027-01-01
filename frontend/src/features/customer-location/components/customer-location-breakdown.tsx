import type { CustomerLocationItem } from '../customer-location.types';

interface CustomerLocationBreakdownProps {
  title: string;
  items: CustomerLocationItem[];
  locationKey: 'customerState' | 'customerCountry';
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function CustomerLocationBreakdown({
  title,
  items,
  locationKey,
}: CustomerLocationBreakdownProps) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">{title}</h3>

      {items.map((item, index) => (
        <div
          key={`${item[locationKey] ?? 'unknown'}-${index}`}
          className="flex items-center justify-between gap-4 border-b border-border pb-2 last:border-0"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {item[locationKey] ?? 'Unknown'}
            </p>

            <p className="text-xs text-muted-foreground">
              {item._count._all} orders
            </p>
          </div>

          <p className="shrink-0 text-sm font-medium">
            {formatCurrency(Number(item._sum.totalAmount ?? 0))}
          </p>
        </div>
      ))}
    </div>
  );
}
