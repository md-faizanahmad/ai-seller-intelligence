'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reportImportService } from '../services/report-import.service';

type UploadReportInput = Parameters<typeof reportImportService.upload>[0];

export function useUploadReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UploadReportInput) => reportImportService.upload(input),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['dashboard'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['report-imports'],
        }),
      ]);
    },
  });
}
