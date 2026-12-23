import { Boxes, IndianRupee, ShoppingCart, TrendingUp } from 'lucide-react';

import MetricCard from '@/features/analytics/components/MetricCard';
import { useDashboardOverview } from '@/features/dashboard/hooks/use-dashboard-overview';

type DashboardData = NonNullable<
  ReturnType<typeof useDashboardOverview>['data']
>;

interface DashboardMetricsProps {
  data?: DashboardData;
  isPending: boolean;
}

export function DashboardMetrics({ data, isPending }: DashboardMetricsProps) {
  if (isPending) {
    return (
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-xl border bg-muted/50"
          />
        ))}
      </section>
    );
  }

  if (!data) return null;

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        title="Total Revenue"
        value={Number(data.sales.totalRevenue ?? 0)}
        prefix="₹"
        description="Revenue from delivered orders"
        icon={IndianRupee}
      />

      <MetricCard
        title="Total Orders"
        value={Number(data.sales.totalOrders ?? 0)}
        description="Orders in selected period"
        icon={ShoppingCart}
      />

      <MetricCard
        title="Units Sold"
        value={Number(data.sales.unitsSold ?? 0)}
        description="Units from delivered orders"
        icon={Boxes}
      />

      <MetricCard
        title="Net Profit"
        value={Number(data.profitability.netProfit ?? 0)}
        prefix="₹"
        // description={`${data.profitability.profitMargin}% profit margin`}
        description={`${Number(data.profitability.profitMargin ?? 0).toFixed(2)}% profit margin`}
        icon={TrendingUp}
      />
    </section>
  );
}
