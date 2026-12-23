'use client';

import { useMemo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useCountUp } from '../hooks/use-count-up';

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  animated?: boolean;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
}

export default function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  animated = true,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1800,
}: MetricCardProps) {
  const targetValue =
    typeof value === 'number'
      ? value
      : value.trim() === ''
        ? Number.NaN
        : Number(value);

  const isNumeric = Number.isFinite(targetValue);

  const displayValue = useCountUp(isNumeric ? targetValue : 0, {
    enabled: animated && isNumeric,
    duration,
  });

  const formatter = useMemo(
    () =>
      new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [decimals],
  );

  const formattedValue = isNumeric
    ? formatter.format(displayValue)
    : String(value);

  return (
    <div className="rounded-xl border bg-background p-5 shadow-sm transition-shadow duration-300 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>

        {Icon && (
          <div className="rounded-lg bg-muted p-2">
            <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
        )}
      </div>

      <p
        className="mt-4 text-2xl font-semibold tracking-tight tabular-nums"
        aria-live="off"
      >
        {prefix}
        {formattedValue}
        {suffix}
      </p>

      {description && (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
