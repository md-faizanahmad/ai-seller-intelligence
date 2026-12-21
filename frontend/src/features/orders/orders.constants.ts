import type { Marketplace, OrderStatus } from './services/orders.service';

export const PAGE_SIZE = 20;

export const statusStyles: Record<OrderStatus, string> = {
  PENDING: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  CONFIRMED: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  SHIPPED: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  DELIVERED: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  CANCELLED: 'bg-red-500/10 text-red-600 dark:text-red-400',
  RETURN_REQUESTED: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  RETURNED: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  RTO_INITIATED: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
};

export const marketplaceStyles: Record<Marketplace, string> = {
  AMAZON: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  FLIPKART: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  MEESHO: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
};

export const statuses: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'RETURN_REQUESTED',
  'RETURNED',
  'RTO_INITIATED',
];

export const formatCurrency = (amount: string | number | null) => {
  if (amount === null) return '—';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

export const getItemCount = (order: { items: unknown[] }) => order.items.length;

export const getTotalUnits = (order: { items: { quantity: number }[] }) =>
  order.items.reduce((total, item) => total + item.quantity, 0);
