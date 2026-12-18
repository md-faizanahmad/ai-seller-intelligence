export type Marketplace = 'AMAZON' | 'FLIPKART' | 'MEESHO';

export type ReportType = 'ORDERS' | 'EXPENSES';

export type ImportStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface ReportImport {
  id: string;
  marketplace: Marketplace;
  reportType: string | null;
  fileName: string;
  status: ImportStatus;
  totalRows: number | null;
  processedRows: number | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReportImportUploadResponse {
  message: string;
  data: ReportImport;
  headers: string[];
  preview: unknown[][];
  importResult: {
    importedOrders?: number;
    skippedOrders?: number;
    duplicateOrders?: unknown[];
    importedExpenses?: number;
    skippedExpenses?: number;
    unmatchedSkus?: unknown[];
    importedItems?: number;
  };
}

export interface ReportImportPreview {
  reportImportId: string;
  status: ImportStatus;
  totalRows: number | null;
  previewRows: unknown[][];
}
