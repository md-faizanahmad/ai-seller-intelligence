import type { AnalyticsPeriod } from '@/features/dashboard/services/dashboard.service';

import { SalesTrendsChart } from './sales-trends-chart';
import { ProfitTrendsChart } from './profit-trends-chart';
import { OrderStatusChart } from './order-status-chart';
import { MarketplacePerformanceChart } from './marketplace-performance-chart';
import { TopProductsTable } from './top-products-table';
import { ExpenseBreakdownChart } from './expense-breakdown-chart';
import { ReactNode } from 'react';

interface DashboardVisualizationsProps {
  period: AnalyticsPeriod;
}

function ChartSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <div className="mb-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {children}
    </section>
  );
}

export function DashboardVisualizations({
  period,
}: DashboardVisualizationsProps) {
  return (
    <>
      {/* Sales and Profit Trends */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartSection
          title="Sales Trends"
          description="Daily revenue from delivered orders"
        >
          <SalesTrendsChart period={period} />
        </ChartSection>

        <ChartSection
          title="Profit Trends"
          description="Revenue, costs, expenses and net profit"
        >
          <ProfitTrendsChart period={period} />
        </ChartSection>
      </div>

      {/* Order Status */}
      <ChartSection
        title="Order Status"
        description="Distribution of orders by status"
      >
        <OrderStatusChart period={period} />
      </ChartSection>

      {/* Marketplace Performance */}
      <ChartSection
        title="Marketplace Performance"
        description="Delivered revenue by marketplace"
      >
        <MarketplacePerformanceChart period={period} />
      </ChartSection>

      {/* Top Products */}
      <ChartSection
        title="Top Products"
        description="Best-performing products by delivered sales revenue"
      >
        <TopProductsTable period={period} />
      </ChartSection>

      {/* Expense Breakdown */}
      {/* <ChartSection
        title="Expense Breakdown"
        description="Expenses grouped by category"
      >
        <ExpenseBreakdownChart period={period} />
      </ChartSection> */}
    </>
  );
}
