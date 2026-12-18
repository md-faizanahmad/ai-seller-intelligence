'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import type { AnalyticsPeriod } from '../types/dashboard.types';

export function useMarketplacePerformance(period: AnalyticsPeriod = '30d') {
  return useQuery({
    queryKey: ['dashboard', 'marketplace-performance', period],
    queryFn: () => dashboardService.getMarketplacePerformance(period),
    staleTime: 60_000,
  });
}
