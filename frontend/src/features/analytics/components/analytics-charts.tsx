'use client';

import { SalesTrendsChart } from '@/features/dashboard/components/sales-trends-chart';
import { ProfitTrendsChart } from '@/features/dashboard/components/profit-trends-chart';
import { OrderStatusChart } from '@/features/dashboard/components/order-status-chart';
import { MarketplacePerformanceChart } from '@/features/dashboard/components/marketplace-performance-chart';
import { TopProductsTable } from '@/features/dashboard/components/top-products-table';
import { ExpenseBreakdownChart } from '@/features/dashboard/components/expense-breakdown-chart';
import { AnalyticsPeriod } from '../services/analytics.service';

function ChartSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 bg-white p-5 shadow-sm dark:bg-gray-900">
      <h2 className="mb-5 text-base font-semibold text-gray-900 dark:text-white">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function AnalyticsCharts({ period }: { period: AnalyticsPeriod }) {
  return (
    <div className="space-y-5">
      {/* Full-width Sales Trends */}
      <ChartSection title="Sales Trends">
        <div className="mx-auto w-full max-w-5xl">
          <SalesTrendsChart period={period} />
        </div>
      </ChartSection>

      {/* Full-width Profit Trends */}
      <ChartSection title="Profit Trends">
        <div className="mx-auto w-full max-w-5xl">
          <ProfitTrendsChart period={period} />
        </div>
      </ChartSection>

      {/* Marketplace and Order Status */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartSection title="Marketplace Performance">
          <div className="mx-auto w-full max-w-xl">
            <MarketplacePerformanceChart period={period} />
          </div>
        </ChartSection>

        <ChartSection title="Order Status">
          <div className="mx-auto w-full max-w-xl">
            <OrderStatusChart period={period} />
          </div>
        </ChartSection>
      </div>

      {/* Products and Expenses */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartSection title="Top Products">
          <div className="max-h-95 overflow-y-auto overflow-x-auto pr-2">
            <TopProductsTable period={period} />
          </div>
        </ChartSection>

        {/* <ChartSection title="Expense Breakdown">
          <div className="mx-auto w-full max-w-xl">
            <ExpenseBreakdownChart period={period} />
          </div>
        </ChartSection> */}
      </div>
    </div>
  );
}
