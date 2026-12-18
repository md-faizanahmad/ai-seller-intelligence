'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import type { AnalyticsPeriod } from '../types/dashboard.types';

export function useProfitTrends(period: AnalyticsPeriod = '30d') {
  return useQuery({
    queryKey: ['dashboard', 'profit-trends', period],
    queryFn: () => dashboardService.getProfitTrends(period),
    staleTime: 60_000,
  });
}
