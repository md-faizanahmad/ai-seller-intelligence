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

/** Individual delivered-order records returned by GET /analytics/sales-trends. */
export interface SalesTrendItem {
  orderDate: string;
  totalAmount: string;
}

/** Daily financial records returned by GET /analytics/profit-trends. */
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
