import { apiClient } from '@/lib/api/api-client';
import type {
  AnalyticsPeriod,
  DashboardOverview,
  ExpenseBreakdownItem,
  MarketplacePerformanceItem,
  OrderStatusBreakdownItem,
  ProfitTrendItem,
  SalesTrendItem,
  TopProductItem,
} from '../types/dashboard.types';

export type { AnalyticsPeriod };

export const dashboardService = {
  getOverview(period: AnalyticsPeriod = '30d') {
    return apiClient.get<DashboardOverview>(
      `/analytics/overview?period=${period}`,
    );
  },

  getSalesTrends(period: AnalyticsPeriod = '30d') {
    return apiClient.get<SalesTrendItem[]>(
      `/analytics/sales-trends?period=${period}`,
    );
  },

  getOrderStatus(period: AnalyticsPeriod = '30d') {
    return apiClient.get<OrderStatusBreakdownItem[]>(
      `/analytics/order-status?period=${period}`,
    );
  },

  getMarketplacePerformance(period: AnalyticsPeriod = '30d') {
    return apiClient.get<MarketplacePerformanceItem[]>(
      `/analytics/marketplace-performance?period=${period}`,
    );
  },

  getTopProducts(period: AnalyticsPeriod = '30d') {
    return apiClient.get<TopProductItem[]>(
      `/analytics/top-products?period=${period}`,
    );
  },

  getExpenses(period: AnalyticsPeriod = '30d') {
    return apiClient.get<ExpenseBreakdownItem[]>(
      `/analytics/expenses?period=${period}`,
    );
  },

  getProfitTrends(period: AnalyticsPeriod = '30d') {
    return apiClient.get<ProfitTrendItem[]>(
      `/analytics/profit-trends?period=${period}`,
    );
  },
};
