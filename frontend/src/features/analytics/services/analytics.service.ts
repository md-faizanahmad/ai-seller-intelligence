import { apiClient } from '@/lib/api/api-client';

export type AnalyticsPeriod = 'today' | '7d' | '30d' | 'month' | 'year' | 'all';

export interface DashboardOverview {
  sales: {
    totalRevenue: number;
    totalOrders: number;
    unitsSold: number;
  };
  orderStatus: {
    delivered: number;
    cancelled: number;
    returned: number;
    rto: number;
  };
  expenses: {
    total: number;
  };
  profitability: {
    productCost: number;
    netProfit: number;
    profitMargin: number;
  };
}

export interface SalesTrendItem {
  orderDate: string;
  totalAmount: string;
}

export interface ProfitTrendItem {
  date: string;
  revenue: number;
  productCost: number;
  expenses: number;
  netProfit: number;
}

export interface OrderStatusBreakdownItem {
  orderStatus: string;
  _count: {
    _all: number;
  };
}

export interface MarketplacePerformanceItem {
  marketplace: string;
  _count: {
    _all: number;
  };
  _sum: {
    totalAmount: string | null;
  };
}

export interface TopProductItem {
  productId: string;
  productName: string;
  unitsSold: number;
  revenue: number;
}

export interface ExpenseBreakdownItem {
  type: string;
  _sum: {
    amount: string | null;
  };
  _count: {
    _all: number;
  };
}

const getPeriodQuery = (period: AnalyticsPeriod) => `?period=${period}`;

export const getAnalyticsOverview = (period: AnalyticsPeriod) =>
  apiClient.get<DashboardOverview>(
    `/analytics/overview${getPeriodQuery(period)}`,
  );

export const getSalesTrends = (period: AnalyticsPeriod) =>
  apiClient.get<SalesTrendItem[]>(
    `/analytics/sales-trends${getPeriodQuery(period)}`,
  );

export const getOrderStatusAnalytics = (period: AnalyticsPeriod) =>
  apiClient.get<OrderStatusBreakdownItem[]>(
    `/analytics/order-status${getPeriodQuery(period)}`,
  );

export const getMarketplacePerformance = (period: AnalyticsPeriod) =>
  apiClient.get<MarketplacePerformanceItem[]>(
    `/analytics/marketplace-performance${getPeriodQuery(period)}`,
  );

export const getTopProducts = (period: AnalyticsPeriod) =>
  apiClient.get<TopProductItem[]>(
    `/analytics/top-products${getPeriodQuery(period)}`,
  );

export const getExpenseAnalytics = (period: AnalyticsPeriod) =>
  apiClient.get<ExpenseBreakdownItem[]>(
    `/analytics/expenses${getPeriodQuery(period)}`,
  );

export const getProfitTrends = (period: AnalyticsPeriod) =>
  apiClient.get<ProfitTrendItem[]>(
    `/analytics/profit-trends${getPeriodQuery(period)}`,
  );
