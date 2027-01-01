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
  period?: 'today' | '7d' | '30d' | '3m' | '6m' | 'month' | 'year' | 'all';
}

export const PERIOD_OPTIONS = [
  { label: 'Today', value: 'today' },
  { label: '7 Days', value: '7d' },
  { label: '30 Days', value: '30d' },
  { label: '3 Months', value: '3m' },
  { label: '6 Months', value: '6m' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
  { label: 'All Time', value: 'all' },
] satisfies {
  label: string;
  value: NonNullable<CustomerLocationParams['period']>;
}[];
