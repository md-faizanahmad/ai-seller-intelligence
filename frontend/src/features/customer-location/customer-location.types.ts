export interface CustomerLocationItem {
  customerCity?: string | null;
  customerState?: string | null;
  customerCountry?: string | null;
  _count: {
    _all: number;
  };
  _sum: {
    totalAmount: number | string | null;
  };
}

export interface CustomerLocationResponse {
  byCity: CustomerLocationItem[];
  byState: CustomerLocationItem[];
  byCountry: CustomerLocationItem[];
}

export interface CustomerLocationParams {
  period?: '7d' | '30d' | '90d' | '12m' | 'all';
}
