'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reportImportService } from '../services/report-import.service';

export function useDeleteReportImports() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const results = await Promise.allSettled(
        ids.map((id) => reportImportService.delete(id)),
      );

      const failedCount = results.filter(
        (result) => result.status === 'rejected',
      ).length;

      if (failedCount > 0) {
        throw new Error(
          `${failedCount} report(s) could not be deleted. Please check the history and try again.`,
        );
      }

      return results;
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ['report-imports'],
      });
    },
  });
}

export function useResetSellerData() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => reportImportService.resetAll(),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['report-imports'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['orders'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['products'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['analytics'],
        }),
      ]);
    },
  });
}
