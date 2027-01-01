'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface StateOrdersChartProps {
  data: {
    name: string;
    orders: number;
  }[];
}

const STATE_COLORS = [
  '#2874F0',
  '#16A34A',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#0891B2',
];

export function StateOrdersChart({ data }: StateOrdersChartProps) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-muted-foreground">
        Orders by State
      </h4>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 75 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />

            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
              interval={0}
              angle={-90}
              textAnchor="end"
              height={90}
              tickMargin={12}
            />

            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
              width={35}
            />

            <Tooltip
              cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--background)',
                fontSize: '12px',
              }}
            />

            <Bar dataKey="orders" name="Orders" radius={[5, 5, 0, 0]}>
              {data.map((item, index) => (
                <Cell
                  key={`${item.name}-${index}`}
                  fill={STATE_COLORS[index % STATE_COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
