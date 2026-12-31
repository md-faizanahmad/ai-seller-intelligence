import { apiClient } from '@/lib/api/api-client';
import type {
  ReportImport,
  ReportImportPreview,
  ReportImportUploadResponse,
  Marketplace,
  ReportType,
} from '../types/report-import.types';

interface UploadReportInput {
  file: File;
  marketplace: Marketplace;
  reportType: ReportType;
}

export const reportImportService = {
  async upload(input: UploadReportInput) {
    const formData = new FormData();

    formData.append('file', input.file);
    formData.append('marketplace', input.marketplace);
    formData.append('reportType', input.reportType);

    return apiClient.post<ReportImportUploadResponse>(
      '/report-imports/upload',
      formData,
    );
  },

  getAll() {
    return apiClient.get<ReportImport[]>('/report-imports');
  },

  getById(id: string) {
    return apiClient.get<ReportImport>(`/report-imports/${id}`);
  },

  getPreview(id: string) {
    return apiClient.get<ReportImportPreview>(`/report-imports/${id}/preview`);
  },

  delete(id: string) {
    return apiClient.delete<{ message: string }>(`/report-imports/${id}`);
  },

  resetAll() {
    return apiClient.delete<{
      message: string;
      deleted: {
        deletedOrderItems: number;
        deletedOrders: number;
        deletedReports: number;
        deletedProducts: number;
      };
      deletedFiles: number;
      failedFileDeletes: number;
    }>('/report-imports/reset');
  },
};
