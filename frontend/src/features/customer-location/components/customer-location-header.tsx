'use client';

import type { CustomerLocationParams } from '../customer-location.types';
import { PERIOD_OPTIONS } from '../customer-location.types';

interface CustomerLocationHeaderProps {
  period: NonNullable<CustomerLocationParams['period']>;
  totalOrders: number;
  onPeriodChange: (
    period: NonNullable<CustomerLocationParams['period']>,
  ) => void;
}

export function CustomerLocationHeader({
  period,
  totalOrders,
  onPeriodChange,
}: CustomerLocationHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm text-muted-foreground">
          Total Orders with Location Data
        </p>
        <p className="text-2xl font-bold tabular-nums">
          {totalOrders.toLocaleString('en-IN')}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <label
          htmlFor="customer-location-period"
          className="text-sm text-muted-foreground"
        >
          Period
        </label>

        <select
          id="customer-location-period"
          value={period}
          onChange={(event) =>
            onPeriodChange(
              event.target.value as NonNullable<
                CustomerLocationParams['period']
              >,
            )
          }
          className="h-9 rounded-md border border-black bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
          {PERIOD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
