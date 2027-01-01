'use client';

import { useMemo } from 'react';
import { ComposableMap, Geographies, Geography } from 'react-simple-maps';

import type { CustomerLocationItem } from '../customer-location.types';

interface IndiaOrdersMapProps {
  items: CustomerLocationItem[];
}

const GEO_URL = '/maps/india-states-simplified.geojson';

const STATE_NAME_KEYS = [
  'name',
  'NAME_1',
  'st_nm',
  'state',
  'STATE',
  'state_name',
  'NAME_UT',
];

function normalizeStateName(value: string) {
  const normalized = value
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');

  const aliases: Record<string, string> = {
    orissa: 'odisha',
    uttaranchal: 'uttarakhand',
    pondicherry: 'puducherry',
    'nct of delhi': 'delhi',
  };

  return aliases[normalized] ?? normalized;
}

function getStateName(properties: Record<string, unknown>) {
  for (const key of STATE_NAME_KEYS) {
    const value = properties[key];

    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return 'Unknown';
}

function getStateColor(orders: number, maxOrders: number) {
  if (orders === 0 || maxOrders === 0) return '#E2E8F0';

  const intensity = orders / maxOrders;

  if (intensity >= 0.75) return '#1D4ED8';
  if (intensity >= 0.5) return '#3B82F6';
  if (intensity >= 0.25) return '#60A5FA';

  return '#BFDBFE';
}

export function IndiaOrdersMap({ items }: IndiaOrdersMapProps) {
  const ordersByState = useMemo(() => {
    const result = new Map<string, number>();

    items.forEach((item) => {
      if (!item.customerState) return;

      const state = normalizeStateName(item.customerState);

      result.set(state, (result.get(state) ?? 0) + item._count._all);
    });

    return result;
  }, [items]);

  const maxOrders = useMemo(
    () => Math.max(0, ...ordersByState.values()),
    [ordersByState],
  );

  const totalOrders = items.reduce(
    (total, item) => total + item._count._all,
    0,
  );

  return (
    <section className="space-y-5 rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">Orders Across India</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            State-wise customer order distribution
          </p>
        </div>

        <div className="text-right">
          <p className="text-2xl font-bold tabular-nums">
            {totalOrders.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-muted-foreground">Total Orders</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl">
        <ComposableMap
          width={800}
          height={680}
          projection="geoMercator"
          projectionConfig={{
            rotate: [-83, 0, 0],
            scale: 900,
            center: [0, 23],
          }}
          className="h-auto w-full overflow-visible"
        >
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const stateName = getStateName(
                  geo.properties as Record<string, unknown>,
                );

                const orders =
                  ordersByState.get(normalizeStateName(stateName)) ?? 0;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    tabIndex={0}
                    aria-label={`${stateName}: ${orders} orders`}
                    style={{
                      default: {
                        fill: getStateColor(orders, maxOrders),
                        stroke: '#FFFFFF',
                        strokeWidth: 1,
                        outline: 'none',
                        transition: 'fill 300ms ease',
                      },
                      hover: {
                        fill: '#F59E0B',
                        stroke: '#FFFFFF',
                        strokeWidth: 1.5,
                        outline: 'none',
                        cursor: 'pointer',
                      },
                      pressed: {
                        fill: '#D97706',
                        outline: 'none',
                      },
                    }}
                  >
                    <title>
                      {stateName}: {orders.toLocaleString('en-IN')} orders
                    </title>
                  </Geography>
                );
              })
            }
          </Geographies>
        </ComposableMap>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 border-t border-border pt-4">
        <span className="text-xs text-muted-foreground">Order volume:</span>

        {[
          { color: '#BFDBFE', label: 'Low' },
          { color: '#60A5FA', label: 'Medium' },
          { color: '#3B82F6', label: 'High' },
          { color: '#1D4ED8', label: 'Very High' },
          { color: '#E2E8F0', label: 'No data' },
        ].map((level) => (
          <div key={level.label} className="flex items-center gap-1.5">
            <span
              className="size-3 rounded-sm"
              style={{ backgroundColor: level.color }}
            />
            <span className="text-xs text-muted-foreground">{level.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
