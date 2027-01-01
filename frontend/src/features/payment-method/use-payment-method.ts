'use client';

import { useQuery } from '@tanstack/react-query';
import { paymentMethodService } from './payment-method.service';
import type { PaymentMethodParams } from './payment-method.types';

export function usePaymentMethod(params?: PaymentMethodParams) {
  const period = params?.period ?? '30d';

  return useQuery({
    queryKey: ['payment-method', period],
    queryFn: () => paymentMethodService.getPaymentMethod({ period }),
    staleTime: 60_000,
  });
}
