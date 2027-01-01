import { apiClient } from '@/lib/api/api-client';
import type {
  PaymentMethodParams,
  PaymentMethodResponse,
} from './payment-method.types';

export const paymentMethodService = {
  getPaymentMethod(params?: PaymentMethodParams) {
    const period = params?.period ?? '30d';

    return apiClient.get<PaymentMethodResponse>(
      `/analytics/payment-method?period=${period}`,
    );
  },
};
