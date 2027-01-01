export interface PaymentMethodItem {
  paymentMethod: string | null;
  _count: {
    _all: number;
  };
  _sum: {
    totalAmount: number | string | null;
  };
  totalItems: number;
}

export type PaymentMethodResponse = PaymentMethodItem[];

export interface PaymentMethodParams {
  period?: 'today' | '7d' | '30d' | '3m' | '6m' | 'month' | 'year' | 'all';
}
