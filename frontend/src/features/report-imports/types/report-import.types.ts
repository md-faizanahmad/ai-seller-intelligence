export type Marketplace =
  'AMAZON' | 'FLIPKART' | 'MEESHO' | 'OTHER' | 'UNKNOWN';

export type ReportType = 'ORDERS';

export type ImportStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface ReportImport {
  id: string;
  marketplace: Marketplace;
  reportType: string | null;
  fileName: string;
  storageKey?: string | null;
  status: ImportStatus;
  totalRows: number | null;
  processedRows: number;
  skippedRows: number;
  failedRows: number;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReportImportResult {
  importedOrders?: number;
  skippedOrders?: number;
  duplicateOrders?: unknown[];
  unmatchedSkus?: unknown[];
  importedItems?: number;
}

export interface ReportImportUploadResponse {
  message: string;
  data: ReportImport;
  headers: string[];
  preview: unknown[][];
  importResult: ReportImportResult;
}

export interface ReportImportPreview {
  reportImportId: string;
  status: ImportStatus;
  totalRows: number | null;
  previewRows: unknown[][];
}
