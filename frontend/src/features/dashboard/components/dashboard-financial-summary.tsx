import AnimatedNumber from '@/components/ui/AnimatedNumber';
import { useDashboardOverview } from '@/features/dashboard/hooks/use-dashboard-overview';

type DashboardData = NonNullable<
  ReturnType<typeof useDashboardOverview>['data']
>;

interface DashboardFinancialSummaryProps {
  data: DashboardData;
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

// const numberFormatter = new Intl.NumberFormat('en-IN');

export function DashboardFinancialSummary({
  data,
}: DashboardFinancialSummaryProps) {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      {/* Order Status */}
      <div className="rounded-xl border bg-background p-5 shadow-sm">
        <h2 className="font-semibold">Order Status</h2>

        <div className="mt-5 grid grid-cols-2 gap-4">
          {Object.entries(data.orderStatus).map(([status, count]) => (
            <div key={status}>
              <p className="text-sm capitalize text-muted-foreground">
                {status}
              </p>
              {/* 
              <p className="mt-1 text-xl font-semibold">
                {numberFormatter.format(count)}
              </p> */}
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {/* <AnimatedNumber value={count} /> */}
                <AnimatedNumber
                  value={Number(count)}
                  duration={1800}
                  locale="en-IN"
                  className="tabular-nums"
                />
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Profitability */}
      <div className="rounded-xl border bg-background p-5 shadow-sm">
        <h2 className="font-semibold">Profitability</h2>

        <div className="mt-5 space-y-4">
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted-foreground">Product Cost</span>
            <span className="font-medium">
              {currencyFormatter.format(data.profitability.productCost)}
            </span>
          </div>

          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted-foreground">Total Expenses</span>
            <span className="font-medium">
              {currencyFormatter.format(data.expenses.total)}
            </span>
          </div>

          <div className="flex justify-between gap-4 border-t pt-4 text-sm">
            <span className="font-medium">Net Profit</span>
            <span className="font-semibold">
              {currencyFormatter.format(data.profitability.netProfit)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
