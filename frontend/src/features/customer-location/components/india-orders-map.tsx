'use client';

import { geoCentroid } from 'd3-geo';

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from 'react-simple-maps';

import type { CustomerLocationItem } from '../customer-location.types';
import { getStateName, useIndiaOrdersMap } from '../hooks/use-india-orders-map';

interface IndiaOrdersMapProps {
  items: CustomerLocationItem[];
}

const GEO_URL = '/maps/india-states-simplified.geojson';

export function IndiaOrdersMap({ items }: IndiaOrdersMapProps) {
  const { totalOrders, maxOrders, getStateOrders, getStateColor } =
    useIndiaOrdersMap(items);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">Orders Across India</h3>
          <p className="text-sm text-muted-foreground">
            State-wise order distribution
          </p>
        </div>

        <div className="text-right">
          <p className="text-2xl font-bold tabular-nums">
            {totalOrders.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-muted-foreground">Total Orders</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-xl">
        <ComposableMap
          width={600}
          height={510}
          projection="geoMercator"
          projectionConfig={{
            rotate: [-83, 0, 0],
            scale: 680,
            center: [0, 23],
          }}
          className="mx-auto h-auto w-full"
        >
          <Geographies geography={GEO_URL}>
            {({ geographies }) => (
              <>
                {geographies.map((geo) => {
                  const stateName = getStateName(
                    geo.properties as Record<string, unknown>,
                  );

                  const orders = getStateOrders(stateName);

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      tabIndex={0}
                      aria-label={`${stateName}: ${orders} orders`}
                      className="cursor-pointer outline-none transition-colors duration-300 hover:!fill-orange-400 focus:!fill-orange-400"
                      style={{
                        fill: getStateColor(orders),
                        stroke: '#FFFFFF',
                        strokeWidth: 1,
                        outline: 'none',
                        transition: 'fill 300ms ease',
                      }}
                    >
                      <title>
                        {stateName}: {orders.toLocaleString('en-IN')} orders
                      </title>
                    </Geography>
                  );
                })}

                {geographies.map((geo) => {
                  const stateName = getStateName(
                    geo.properties as Record<string, unknown>,
                  );

                  const orders = getStateOrders(stateName);

                  if (orders === 0) return null;

                  const coordinates = geoCentroid(geo);

                  return (
                    <Marker
                      key={`label-${geo.rsmKey}`}
                      coordinates={coordinates}
                    >
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        fontSize={11}
                        fontWeight={700}
                        stroke="#0d0e0f"
                        strokeWidth={2.5}
                        paintOrder="stroke"
                        pointerEvents="none"
                      >
                        {orders.toLocaleString('en-IN')}
                      </text>
                    </Marker>
                  );
                })}
              </>
            )}
          </Geographies>
        </ComposableMap>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 border-t border-border pt-4">
        <span className="text-xs text-muted-foreground">Order volume:</span>

        {[
          { color: '#CCFBF1', label: 'Very Low' },
          { color: '#e28f7d', label: 'Low' },
          { color: '#144a87', label: 'Medium' },
          { color: '#0d940d', label: 'High' },
          { color: '#2563EB', label: 'Very High' },
          { color: '#E2E8F0', label: 'No Data' },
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
