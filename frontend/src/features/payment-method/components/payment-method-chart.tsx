'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface PaymentChartItem {
  name: string;
  items: number;
}

interface PaymentMethodChartProps {
  data: PaymentChartItem[];
  totalItems: number;
}

const PAYMENT_COLORS: Record<string, string> = {
  COD: '#F59E0B',
  PREPAID: '#2874F0',
};

function formatPaymentMethod(method: string) {
  const normalized = method.toUpperCase();

  if (normalized === 'COD') return 'Cash on Delivery';
  if (normalized === 'PREPAID') return 'Prepaid';

  return method;
}

export function PaymentMethodChart({
  data,
  totalItems,
}: PaymentMethodChartProps) {
  return (
    <div className="bg-card p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Payment Distribution</h3>
        <p className="text-sm text-muted-foreground">
          Item quantity by payment method
        </p>
      </div>

      {totalItems > 0 ? (
        <>
          <div className="relative mx-auto mt-4 h-64 w-full max-w-sm">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="items"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={78}
                  outerRadius={112}
                  paddingAngle={4}
                  cornerRadius={5}
                  stroke="var(--card)"
                  strokeWidth={3}
                >
                  {data.map((item, index) => (
                    <Cell
                      key={`${item.name}-${index}`}
                      fill={
                        PAYMENT_COLORS[item.name.toUpperCase()] ?? '#64748B'
                      }
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => [
                    `${Number(value).toLocaleString('en-IN')} items`,
                    'Quantity',
                  ]}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--background)',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold tabular-nums">
                {totalItems.toLocaleString('en-IN')}
              </span>
              <span className="mt-1 text-xs text-muted-foreground">
                Total Items
              </span>
            </div>
          </div>

          <div className="mt-2 space-y-4">
            {data.map((item, index) => {
              const percentage = (item.items / totalItems) * 100;
              const color =
                PAYMENT_COLORS[item.name.toUpperCase()] ?? '#64748B';

              return (
                <div key={`${item.name}-${index}`} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="truncate text-sm font-medium">
                        {formatPaymentMethod(item.name)}
                      </span>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="text-sm font-semibold tabular-nums">
                        {item.items.toLocaleString('en-IN')}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
          No item quantity data available.
        </div>
      )}
    </div>
  );
}
