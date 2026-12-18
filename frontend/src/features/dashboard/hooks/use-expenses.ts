'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import type { AnalyticsPeriod } from '../types/dashboard.types';

export function useExpenses(period: AnalyticsPeriod = '30d') {
  return useQuery({
    queryKey: ['dashboard', 'expenses', period],
    queryFn: () => dashboardService.getExpenses(period),
    staleTime: 60_000,
  });
}
