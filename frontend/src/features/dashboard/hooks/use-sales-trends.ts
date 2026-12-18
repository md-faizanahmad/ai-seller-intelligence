'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import type { AnalyticsPeriod } from '../types/dashboard.types';

export function useSalesTrends(period: AnalyticsPeriod = '30d') {
  return useQuery({
    queryKey: ['dashboard', 'sales-trends', period],
    queryFn: () => dashboardService.getSalesTrends(period),
    staleTime: 60_000,
  });
}
