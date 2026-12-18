'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import type { AnalyticsPeriod } from '../types/dashboard.types';

export function useOrderStatus(period: AnalyticsPeriod = '30d') {
  return useQuery({
    queryKey: ['dashboard', 'order-status', period],
    queryFn: () => dashboardService.getOrderStatus(period),
    staleTime: 60_000,
  });
}
