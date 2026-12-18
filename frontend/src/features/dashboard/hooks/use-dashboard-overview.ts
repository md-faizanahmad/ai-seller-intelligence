'use client';

import { useQuery } from '@tanstack/react-query';
import {
  dashboardService,
  type AnalyticsPeriod,
} from '../services/dashboard.service';

export function useDashboardOverview(period: AnalyticsPeriod = '30d') {
  return useQuery({
    queryKey: ['dashboard', 'overview', period],
    queryFn: () => dashboardService.getOverview(period),
    staleTime: 60 * 1000,
  });
}
