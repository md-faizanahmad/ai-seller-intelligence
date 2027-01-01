import { useMemo } from 'react';
import { CustomerLocationItem } from '../customer-location.types';

const STATE_NAME_KEYS = [
  'name',
  'NAME_1',
  'st_nm',
  'state',
  'STATE',
  'state_name',
  'NAME_UT',
];

const STATE_COLORS = [
  '#CCFBF1',
  '#5EEAD4',
  '#2DD4BF',
  '#0D9488',
  '#2563EB',
  '#7C3AED',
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

export function getStateName(properties: Record<string, unknown>) {
  for (const key of STATE_NAME_KEYS) {
    const value = properties[key];

    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return 'Unknown';
}

export function useIndiaOrdersMap(items: CustomerLocationItem[]) {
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

  const totalOrders = useMemo(
    () => items.reduce((total, item) => total + item._count._all, 0),
    [items],
  );

  function getStateOrders(stateName: string) {
    return ordersByState.get(normalizeStateName(stateName)) ?? 0;
  }

  function getStateColor(orders: number) {
    if (orders === 0 || maxOrders === 0) return '#E2E8F0';

    const intensity = orders / maxOrders;
    const colorIndex = Math.min(
      STATE_COLORS.length - 1,
      Math.ceil(intensity * STATE_COLORS.length) - 1,
    );

    return STATE_COLORS[colorIndex];
  }

  return {
    totalOrders,
    maxOrders,
    getStateOrders,
    getStateColor,
  };
}
