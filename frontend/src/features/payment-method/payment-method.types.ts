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

export interface PaymentMethodResponse {
  byPaymentMethod: PaymentMethodItem[];
}

export interface PaymentMethodParams {
  period?: '7d' | '30d' | '90d' | '12m' | 'all';
}
