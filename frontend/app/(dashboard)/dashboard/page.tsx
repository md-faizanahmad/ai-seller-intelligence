import { Boxes, IndianRupee, ShoppingCart, TrendingUp } from 'lucide-react';

const metrics = [
  {
    title: 'Total Revenue',
    value: '₹0',
    description: 'Revenue from delivered orders',
    icon: IndianRupee,
    trend: null,
  },
  {
    title: 'Total Orders',
    value: '0',
    description: 'Orders across marketplaces',
    icon: ShoppingCart,
    trend: null,
  },
  {
    title: 'Total Products',
    value: '0',
    description: 'Products in your catalog',
    icon: Boxes,
    trend: null,
  },
  {
    title: 'Net Profit',
    value: '₹0',
    description: 'Revenue minus expenses and costs',
    icon: TrendingUp,
    trend: null,
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your seller business performance.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.title}
              className="rounded-xl border bg-background p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  {metric.title}
                </p>
                <div className="rounded-lg bg-muted p-2">
                  <Icon className="size-4 text-muted-foreground" />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold tracking-tight">
                {metric.value}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {metric.description}
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-xl border bg-background p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-5 text-muted-foreground" />
            <h2 className="font-semibold">Sales Overview</h2>
          </div>

          <div className="flex min-h-64 items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Sales analytics will appear here.
            </p>
          </div>
        </div>

        <div className="rounded-xl border bg-background p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <ShoppingCart className="size-5 text-muted-foreground" />
            <h2 className="font-semibold">Order Status</h2>
          </div>

          <div className="flex min-h-64 items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Order distribution will appear here.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border bg-background p-5 shadow-sm">
        <h2 className="font-semibold">Marketplace Performance</h2>
        <div className="flex min-h-48 items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Marketplace analytics will appear here.
          </p>
        </div>
      </section>
    </div>
  );
}
