import { apiClient } from '@/lib/api/api-client';
import type { DashboardOverview } from '../types/dashboard.types';

export type AnalyticsPeriod = 'today' | '7d' | '30d' | 'month' | 'year' | 'all';

const DASHBOARD_ENDPOINTS = {
  overview: '/analytics/overview',
  salesTrends: '/analytics/sales-trends',
  orderStatus: '/analytics/order-status',
  marketplacePerformance: '/analytics/marketplace-performance',
  topProducts: '/analytics/top-products',
  expenses: '/analytics/expenses',
  profitTrends: '/analytics/profit-trends',
} as const;

function withPeriod(endpoint: string, period: AnalyticsPeriod) {
  return `${endpoint}?period=${period}`;
}

export const dashboardService = {
  getOverview(period: AnalyticsPeriod = '30d'): Promise<DashboardOverview> {
    return apiClient.get<DashboardOverview>(
      withPeriod(DASHBOARD_ENDPOINTS.overview, period),
    );
  },

  getSalesTrends(period: AnalyticsPeriod = '30d') {
    return apiClient.get<unknown>(
      withPeriod(DASHBOARD_ENDPOINTS.salesTrends, period),
    );
  },

  getOrderStatus(period: AnalyticsPeriod = '30d') {
    return apiClient.get<unknown>(
      withPeriod(DASHBOARD_ENDPOINTS.orderStatus, period),
    );
  },

  getMarketplacePerformance(period: AnalyticsPeriod = '30d') {
    return apiClient.get<unknown>(
      withPeriod(DASHBOARD_ENDPOINTS.marketplacePerformance, period),
    );
  },

  getTopProducts(period: AnalyticsPeriod = '30d') {
    return apiClient.get<unknown>(
      withPeriod(DASHBOARD_ENDPOINTS.topProducts, period),
    );
  },

  getExpenses(period: AnalyticsPeriod = '30d') {
    return apiClient.get<unknown>(
      withPeriod(DASHBOARD_ENDPOINTS.expenses, period),
    );
  },

  getProfitTrends(period: AnalyticsPeriod = '30d') {
    return apiClient.get<unknown>(
      withPeriod(DASHBOARD_ENDPOINTS.profitTrends, period),
    );
  },
};
