'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import type { AnalyticsPeriod } from '../types/dashboard.types';

export function useTopProducts(period: AnalyticsPeriod = '30d') {
  return useQuery({
    queryKey: ['dashboard', 'top-products', period],
    queryFn: () => dashboardService.getTopProducts(period),
    staleTime: 60_000,
  });
}
