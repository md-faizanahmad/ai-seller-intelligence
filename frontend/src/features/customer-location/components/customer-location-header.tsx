'use client';

import type { CustomerLocationParams } from '../customer-location.types';
import { PERIOD_OPTIONS } from '../customer-location.types';

interface CustomerLocationHeaderProps {
  period: NonNullable<CustomerLocationParams['period']>;
  onPeriodChange: (
    period: NonNullable<CustomerLocationParams['period']>,
  ) => void;
}

export function CustomerLocationHeader({
  period,
  onPeriodChange,
}: CustomerLocationHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">Customer Location</h2>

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
          className="h-9 rounded-md border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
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
