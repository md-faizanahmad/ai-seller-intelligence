'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useUploadReport } from '../hooks/use-upload-report';
import type {
  Marketplace,
  ReportType,
  ReportImportUploadResponse,
} from '../types/report-import.types';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_EXTENSIONS = ['.csv', '.xls', '.xlsx'];

export function ReportUploadForm() {
  const [marketplace, setMarketplace] = useState<Marketplace>('AMAZON');
  const [reportType, setReportType] = useState<ReportType>('ORDERS');
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<ReportImportUploadResponse | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useUploadReport();

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.currentTarget.files?.[0] ?? null;

    setValidationError(null);
    setResult(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const extension = selectedFile.name
      .slice(selectedFile.name.lastIndexOf('.'))
      .toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setFile(null);
      setValidationError('Only CSV, XLS, and XLSX files are supported.');
      event.currentTarget.value = '';
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setValidationError('File size must not exceed 10MB.');
      event.currentTarget.value = '';
      return;
    }

    setFile(selectedFile);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setValidationError(null);
    setResult(null);

    if (!file) {
      setValidationError('Please select a report file.');
      return;
    }

    uploadMutation.mutate(
      {
        file,
        marketplace,
        reportType,
      },
      {
        onSuccess: (response) => {
          setResult(response);
          setFile(null);

          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        },
      },
    );
  }

  const isUploading = uploadMutation.isPending;
  const importResult = result?.importResult;

  return (
    <section className="rounded-xl border border-border bg-card p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Upload Report</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Import your marketplace orders or expenses using a CSV or Excel
          report.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="marketplace" className="text-sm font-medium">
              Marketplace
            </label>

            <select
              id="marketplace"
              value={marketplace}
              onChange={(event) =>
                setMarketplace(event.target.value as Marketplace)
              }
              disabled={isUploading}
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="AMAZON">Amazon</option>
              <option value="FLIPKART">Flipkart</option>
              <option value="MEESHO">Meesho</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="reportType" className="text-sm font-medium">
              Report Type
            </label>

            <select
              id="reportType"
              value={reportType}
              onChange={(event) =>
                setReportType(event.target.value as ReportType)
              }
              disabled={isUploading}
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="ORDERS">Orders</option>
              <option value="EXPENSES">Expenses</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="reportFile" className="text-sm font-medium">
            Report File
          </label>

          <input
            ref={fileInputRef}
            id="reportFile"
            type="file"
            accept=".csv,.xls,.xlsx"
            onChange={handleFileChange}
            disabled={isUploading}
            className="block w-full cursor-pointer rounded-md border border-input bg-background text-sm file:mr-4 file:border-0 file:bg-muted file:px-4 file:py-3 file:text-sm file:font-medium"
          />

          <p className="text-xs text-muted-foreground">
            Supported formats: CSV, XLS, XLSX. Maximum size: 10MB.
          </p>

          {file && (
            <p className="text-sm text-muted-foreground">
              Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)}{' '}
              MB)
            </p>
          )}
        </div>

        {validationError && (
          <p role="alert" className="text-sm text-destructive">
            {validationError}
          </p>
        )}

        {uploadMutation.isError && (
          <p role="alert" className="text-sm text-destructive">
            {uploadMutation.error instanceof Error
              ? uploadMutation.error.message
              : 'Unable to upload the report. Please try again.'}
          </p>
        )}

        <button
          type="submit"
          disabled={!file || isUploading}
          className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? 'Uploading and processing...' : 'Upload Report'}
        </button>
      </form>

      {result && (
        <div
          aria-live="polite"
          className="mt-6 rounded-lg border border-border bg-muted/40 p-4"
        >
          <h3 className="font-medium">
            {result.data.status === 'COMPLETED'
              ? 'Import completed'
              : 'Import processing result'}
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">{result.message}</p>

          {result.data.status === 'COMPLETED' && importResult && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {importResult.importedOrders !== undefined && (
                <div>
                  <p className="text-xs text-muted-foreground">
                    Imported Orders
                  </p>
                  <p className="text-lg font-semibold">
                    {importResult.importedOrders}
                  </p>
                </div>
              )}

              {importResult.skippedOrders !== undefined && (
                <div>
                  <p className="text-xs text-muted-foreground">
                    Skipped Orders
                  </p>
                  <p className="text-lg font-semibold">
                    {importResult.skippedOrders}
                  </p>
                </div>
              )}

              {importResult.importedExpenses !== undefined && (
                <div>
                  <p className="text-xs text-muted-foreground">
                    Imported Expenses
                  </p>
                  <p className="text-lg font-semibold">
                    {importResult.importedExpenses}
                  </p>
                </div>
              )}

              {importResult.skippedExpenses !== undefined && (
                <div>
                  <p className="text-xs text-muted-foreground">
                    Skipped Expenses
                  </p>
                  <p className="text-lg font-semibold">
                    {importResult.skippedExpenses}
                  </p>
                </div>
              )}
            </div>
          )}

          {result.data.status === 'FAILED' && result.data.errorMessage && (
            <p className="mt-3 text-sm text-destructive">
              {result.data.errorMessage}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
