'use client';

import React from 'react';

import { Button } from '@/components/ui/button';

import { useDashboardOverview } from '@/features/dashboard/hooks/use-dashboard-overview';
import type { AnalyticsPeriod } from '@/features/dashboard/services/dashboard.service';

import { DashboardHeader } from '@/features/dashboard/components/dashboard-header';
import { DashboardMetrics } from '@/features/dashboard/components/dashboard-metrics';
import { DashboardFinancialSummary } from '@/features/dashboard/components/dashboard-financial-summary';
import { DashboardVisualizations } from '@/features/dashboard/components/dashboard-visualizations';

export default function DashboardPage() {
  const [period, setPeriod] = React.useState<AnalyticsPeriod>('30d');

  const { data, isPending, isError, error, refetch, isFetching } =
    useDashboardOverview(period);

  return (
    <div className="space-y-8">
      {/* Header */}
      <DashboardHeader
        period={period}
        onPeriodChange={setPeriod}
        onRefresh={() => void refetch()}
        isFetching={isFetching}
      />

      {/* Error State */}
      {isError && (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-destructive">
            {error.message || 'Unable to load dashboard analytics.'}
          </p>

          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}

      {/* Overview Metrics */}
      <DashboardMetrics data={data} isPending={isPending} />

      {/* Financial Summary */}
      {data && <DashboardFinancialSummary data={data} />}

      {/* Charts and Tables */}
      <DashboardVisualizations period={period} />
    </div>
  );
}
