'use client';

import { useTopProducts } from '../hooks/use-top-products';
import type { AnalyticsPeriod } from '../types/dashboard.types';
import { useCountUp } from '@/features/analytics/hooks/use-count-up';

interface TopProductsTableProps {
  period: AnalyticsPeriod;
}

type TopProduct = NonNullable<
  ReturnType<typeof useTopProducts>['data']
>[number];

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

function TopProductRow({ product }: { product: TopProduct }) {
  const animatedUnitsSold = useCountUp(product.unitsSold);
  const animatedRevenue = useCountUp(product.revenue);

  return (
    <tr className="border-b last:border-0">
      <td className="px-4 py-3 font-medium">{product.productName}</td>

      <td className="px-4 py-3 text-right tabular-nums">
        {Math.round(animatedUnitsSold).toLocaleString('en-IN')}
      </td>

      <td className="px-4 py-3 text-right font-medium tabular-nums">
        {formatCurrency(animatedRevenue)}
      </td>
    </tr>
  );
}

export function TopProductsTable({ period }: TopProductsTableProps) {
  const { data, isPending, isError } = useTopProducts(period);

  if (isPending) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  }

  if (isError) {
    return (
      <div className="py-12 text-center text-sm text-destructive">
        Failed to load top products.
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        No product sales available for this period.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="px-4 py-3 font-medium">Product</th>
            <th className="px-4 py-3 text-right font-medium">Units Sold</th>
            <th className="px-4 py-3 text-right font-medium">Revenue</th>
          </tr>
        </thead>

        <tbody>
          {data.map((product) => (
            <TopProductRow key={product.productId} product={product} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
