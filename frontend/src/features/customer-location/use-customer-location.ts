'use client';

import { useQuery } from '@tanstack/react-query';
import { customerLocationService } from './customer-location.service';
import type { CustomerLocationParams } from './customer-location.types';

export function useCustomerLocation(params?: CustomerLocationParams) {
  const period = params?.period ?? '30d';

  return useQuery({
    queryKey: ['customer-location', period],
    queryFn: () => customerLocationService.getCustomerLocation({ period }),
    staleTime: 60_000,
  });
}
