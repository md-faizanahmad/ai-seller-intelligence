'use client';

import React from 'react';
import { AnalyticsPeriod } from './services/analytics.service';
import { AnalyticsOverview } from './components/analytics-overview';
import { AnalyticsCharts } from './components/analytics-charts';

const PERIOD_OPTIONS: {
  label: string;
  value: AnalyticsPeriod;
}[] = [
  { label: 'Today', value: 'today' },
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'This month', value: 'month' },
  { label: 'This year', value: 'year' },
  { label: 'All time', value: 'all' },
];

export function AnalyticsPage() {
  const [period, setPeriod] = React.useState<AnalyticsPeriod>('30d');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
            Analytics
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Track sales, orders, marketplace performance, and profitability.
          </p>
        </div>

        <select
          value={period}
          onChange={(event) => setPeriod(event.target.value as AnalyticsPeriod)}
          aria-label="Analytics date range"
          className="w-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-gray-400 sm:w-auto dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
        >
          {PERIOD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <AnalyticsOverview period={period} />

      <AnalyticsCharts period={period} />
    </div>
  );
}
