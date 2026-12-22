'use client';

import { RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { AnalyticsPeriod } from '@/features/dashboard/services/dashboard.service';

export const periods: { label: string; value: AnalyticsPeriod }[] = [
  { label: 'Today', value: 'today' },
  { label: '7 Days', value: '7d' },
  { label: '30 Days', value: '30d' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
  { label: 'All Time', value: 'all' },
];

interface DashboardHeaderProps {
  period: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
  onRefresh: () => void;
  isFetching: boolean;
}

export function DashboardHeader({
  period,
  onPeriodChange,
  onRefresh,
  isFetching,
}: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your seller business performance.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={period}
          onChange={(event) =>
            onPeriodChange(event.target.value as AnalyticsPeriod)
          }
          className="h-9 rounded-md border bg-background px-3 text-sm"
          aria-label="Analytics period"
        >
          {periods.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <Button
          variant="outline"
          size="icon"
          onClick={onRefresh}
          disabled={isFetching}
          aria-label="Refresh dashboard"
        >
          <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
        </Button>
      </div>
    </div>
  );
}
