'use client';

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Loader2,
  UploadCloud,
  X,
  XCircle,
} from 'lucide-react';

import { useUploadReport } from '../hooks/use-upload-report';
import type { ReportImportUploadResponse } from '../types/report-import.types';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_EXTENSION = '.csv';

const MARKETPLACES = [
  { label: 'Amazon', value: 'AMAZON' },
  { label: 'Flipkart', value: 'FLIPKART' },
  { label: 'Meesho', value: 'MEESHO' },
] as const;

type Marketplace = (typeof MARKETPLACES)[number]['value'];

export function ReportUploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [marketplace, setMarketplace] = useState<Marketplace | ''>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<ReportImportUploadResponse | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useUploadReport();

  const isUploading = uploadMutation.isPending;
  const importResult = result?.importResult;

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.currentTarget.files?.[0] ?? null;

    setValidationError(null);
    setResult(null);
    uploadMutation.reset();

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(ACCEPTED_EXTENSION)) {
      setFile(null);
      setValidationError('Please select a valid CSV file.');
      event.currentTarget.value = '';
      return;
    }

    if (selectedFile.size === 0) {
      setFile(null);
      setValidationError('The selected file is empty.');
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

  function removeFile() {
    setFile(null);
    setValidationError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setValidationError(null);
    setResult(null);

    if (!marketplace) {
      setValidationError('Please select a marketplace.');
      return;
    }

    if (!file) {
      setValidationError('Please select an order report.');
      return;
    }

    uploadMutation.mutate(
      {
        file,
        marketplace,
        reportType: 'ORDERS',
      },
      {
        onSuccess: (response) => {
          setResult(response);
          setFile(null);
          setMarketplace('');

          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        },
      },
    );
  }

  const isCompleted = result?.data.status === 'COMPLETED';
  const isFailed = result?.data.status === 'FAILED';

  const importedOrders = importResult?.importedOrders;
  const skippedOrders = importResult?.skippedOrders;
  const importedItems = importResult?.importedItems;
  const duplicateCount = importResult?.duplicateOrders?.length;
  const unmatchedSkuCount = importResult?.unmatchedSkus?.length;

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="border-b border-border p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <UploadCloud className="size-5 text-primary" />
          </div>

          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Import Orders
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Upload your marketplace order report to sync your sales data.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
        {/* Marketplace */}
        <div className="space-y-2">
          <label htmlFor="marketplace" className="text-sm font-medium">
            Marketplace <span className="text-destructive">*</span>
          </label>

          <select
            id="marketplace"
            name="marketplace"
            value={marketplace}
            onChange={(event) =>
              setMarketplace(event.target.value as Marketplace | '')
            }
            disabled={isUploading}
            required
            className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="" disabled>
              Select marketplace
            </option>

            {MARKETPLACES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Upload area */}
        <div className="space-y-2">
          <label htmlFor="reportFile" className="text-sm font-medium">
            Order report
          </label>

          <div className="relative rounded-xl border-2 border-dashed border-border bg-muted/20 p-6 transition-colors hover:border-primary/50 sm:p-8">
            <input
              ref={fileInputRef}
              id="reportFile"
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              disabled={isUploading}
              className="absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />

            <div className="pointer-events-none flex flex-col items-center text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10">
                <FileSpreadsheet className="size-7 text-primary" />
              </div>

              <p className="text-sm font-semibold">
                {file ? 'File selected' : 'Choose your order report'}
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                {file
                  ? 'Select another file to replace it'
                  : 'Click to browse and select a CSV file'}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium">
                  CSV
                </span>
                <span className="text-xs text-muted-foreground">
                  Maximum 10MB
                </span>
              </div>
            </div>
          </div>

          {/* Selected file */}
          {file && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10">
                  <FileText className="size-4 text-primary" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={removeFile}
                disabled={isUploading}
                aria-label="Remove selected file"
                className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <X className="size-4" />
              </button>
            </div>
          )}
        </div>

        {/* Information */}
        <div className="rounded-lg border border-border bg-muted/20 p-3">
          <p className="text-sm font-medium">Report processing</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Select the marketplace from which this order report was downloaded.
            The selected marketplace will be associated with this import.
          </p>
        </div>

        {/* Errors */}
        {validationError && (
          <p role="alert" className="text-sm text-destructive">
            {validationError}
          </p>
        )}

        {uploadMutation.isError && (
          <p role="alert" className="text-sm text-destructive">
            {uploadMutation.error instanceof Error
              ? uploadMutation.error.message
              : 'Unable to import your report. Please try again.'}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={!file || !marketplace || isUploading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Processing report...
            </>
          ) : (
            <>
              <UploadCloud className="size-4" />
              Import Orders
            </>
          )}
        </button>
      </form>

      {/* Import result */}
      {result && (
        <div aria-live="polite" className="border-t border-border p-5 sm:p-6">
          <div className="flex items-start gap-3">
            {isCompleted ? (
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" />
            ) : (
              <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
            )}

            <div className="min-w-0">
              <h3 className="font-semibold">
                {isCompleted
                  ? 'Import completed successfully'
                  : isFailed
                    ? 'Import failed'
                    : 'Import processing result'}
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                {result.message}
              </p>

              <p className="mt-1 truncate text-xs text-muted-foreground">
                {result.data.fileName}
              </p>
            </div>
          </div>

          {isCompleted && (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {importedOrders !== undefined && (
                <ResultMetric label="Imported Orders" value={importedOrders} />
              )}

              {skippedOrders !== undefined && (
                <ResultMetric label="Skipped Orders" value={skippedOrders} />
              )}

              {importedItems !== undefined && (
                <ResultMetric label="Imported Items" value={importedItems} />
              )}

              {result.data.failedRows > 0 && (
                <ResultMetric
                  label="Failed Rows"
                  value={result.data.failedRows}
                />
              )}

              {duplicateCount !== undefined && (
                <ResultMetric label="Duplicate Orders" value={duplicateCount} />
              )}

              {unmatchedSkuCount !== undefined && (
                <ResultMetric
                  label="Unmatched SKUs"
                  value={unmatchedSkuCount}
                />
              )}
            </div>
          )}

          {isFailed && result.data.errorMessage && (
            <p className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {result.data.errorMessage}
            </p>
          )}

          {unmatchedSkuCount !== undefined && unmatchedSkuCount > 0 && (
            <p className="mt-4 text-sm text-muted-foreground">
              Some order items were imported without a linked product because
              their SKUs could not be matched.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

interface ResultMetricProps {
  label: string;
  value: number;
}

function ResultMetric({ label, value }: ResultMetricProps) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
