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
