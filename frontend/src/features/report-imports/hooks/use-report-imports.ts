'use client';

import { useQuery } from '@tanstack/react-query';
import { reportImportService } from '../services/report-import.service';

export function useReportImports() {
  return useQuery({
    queryKey: ['report-imports'],
    queryFn: () => reportImportService.getAll(),
    staleTime: 60_000,
  });
}
