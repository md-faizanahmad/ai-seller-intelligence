'use client';

import { Trash2 } from 'lucide-react';

import { useReportImportHistory } from '../hooks/use-report-import-history';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const statusStyles: Record<string, string> = {
  COMPLETED: 'bg-green-100 text-green-700',
  PROCESSING: 'bg-blue-100 text-blue-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  FAILED: 'bg-red-100 text-red-700',
};

export function ReportImportHistory() {
  const {
    imports,
    isLoading,
    isError,
    selectedIds,
    allSelected,
    deletableImports,
    pendingDeletion,
    isBulkDelete,
    deleteMutation,
    toggleSelection,
    toggleSelectAll,
    openSingleDelete,
    openBulkDelete,
    handleDelete,
    closeDeleteDialog,
  } = useReportImportHistory();

  return (
    <section className="min-w-0 rounded-xl border border-border bg-card">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">Import History</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review and manage uploaded marketplace reports.
          </p>
        </div>

        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={openBulkDelete}
            disabled={deleteMutation.isPending}
            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:opacity-50"
          >
            <Trash2 className="size-4" />
            Delete ({selectedIds.length})
          </button>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <p className="p-6 text-sm text-muted-foreground">
          Loading import history...
        </p>
      )}

      {/* Error */}
      {isError && (
        <p role="alert" className="p-6 text-sm text-destructive">
          Unable to load import history. Please try again.
        </p>
      )}

      {/* Empty */}
      {!isLoading && !isError && imports?.length === 0 && (
        <p className="p-6 text-sm text-muted-foreground">
          No reports have been uploaded yet.
        </p>
      )}

      {!isLoading && !isError && imports && imports.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="hidden md:block">
            <table className="w-full table-fixed text-left text-xs lg:text-sm">
              <colgroup>
                <col className="w-10" />
                <col className="w-[28%]" />
                <col className="w-[14%]" />
                <col className="w-[10%]" />
                <col className="w-[11%]" />
                <col className="w-[9%]" />
                <col className="w-[14%]" />
                <col className="w-12" />
              </colgroup>

              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all reports"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      disabled={deletableImports.length === 0}
                      className="size-4 cursor-pointer accent-primary"
                    />
                  </th>

                  <th className="px-2 py-3 font-medium">File</th>
                  <th className="px-2 py-3 font-medium">Marketplace</th>
                  <th className="px-1.5 py-3 font-medium">Type</th>
                  <th className="px-1.5 py-3 font-medium">Status</th>
                  <th className="px-1.5 py-3 font-medium">Rows</th>
                  <th className="px-1 py-3 font-medium">Uploaded</th>
                  <th className="px-1 py-3 text-center font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {imports.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${item.fileName}`}
                        checked={selectedIds.includes(item.id)}
                        onChange={() => toggleSelection(item.id)}
                        disabled={
                          item.status === 'PROCESSING' ||
                          deleteMutation.isPending
                        }
                        className="size-4 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-40"
                      />
                    </td>

                    <td className="px-2 py-3 font-medium">
                      <span className="block truncate" title={item.fileName}>
                        {item.fileName}
                      </span>
                    </td>

                    <td className="truncate px-2 py-3">{item.marketplace}</td>

                    <td className="truncate px-1.5 py-3">
                      {item.reportType ?? '—'}
                    </td>

                    <td className="px-1.5 py-3">
                      <span
                        className={`inline-flex max-w-full truncate rounded-full px-2 py-1 text-[10px] font-medium lg:text-xs ${
                          statusStyles[item.status] ??
                          'bg-muted text-muted-foreground'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-1.5 py-3 tabular-nums">
                      {item.processedRows ?? 0}
                      {item.totalRows != null && (
                        <span className="text-muted-foreground">
                          /{item.totalRows}
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-1 py-3 text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>

                    <td className="w-12 px-1 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => openSingleDelete(item.id, item.fileName)}
                        disabled={
                          deleteMutation.isPending ||
                          item.status === 'PROCESSING'
                        }
                        aria-label={`Delete ${item.fileName}`}
                        className="inline-flex rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="divide-y divide-border md:hidden">
            <div className="flex items-center gap-3 px-4 py-3">
              <input
                type="checkbox"
                aria-label="Select all reports"
                checked={allSelected}
                onChange={toggleSelectAll}
                disabled={deletableImports.length === 0}
                className="size-4 cursor-pointer accent-primary"
              />
              <span className="text-xs text-muted-foreground">
                Select all available reports
              </span>
            </div>

            {imports.map((item) => (
              <div key={item.id} className="space-y-3 p-4">
                <div className="flex min-w-0 items-start gap-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${item.fileName}`}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleSelection(item.id)}
                    disabled={
                      item.status === 'PROCESSING' || deleteMutation.isPending
                    }
                    className="mt-1 size-4 shrink-0 cursor-pointer accent-primary"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="break-all text-sm font-medium">
                      {item.fileName}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.marketplace} · {item.reportType ?? '—'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openSingleDelete(item.id, item.fileName)}
                    disabled={
                      deleteMutation.isPending || item.status === 'PROCESSING'
                    }
                    aria-label={`Delete ${item.fileName}`}
                    className="shrink-0 rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pl-7">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${
                      statusStyles[item.status] ??
                      'bg-muted text-muted-foreground'
                    }`}
                  >
                    {item.status}
                  </span>

                  <span className="text-xs tabular-nums text-muted-foreground">
                    {item.processedRows ?? 0}
                    {item.totalRows != null && ` / ${item.totalRows}`} rows
                  </span>

                  <span className="text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Delete error */}
      {deleteMutation.isError && (
        <p
          role="alert"
          className="border-t border-border p-4 text-sm text-destructive"
        >
          {deleteMutation.error.message}
        </p>
      )}

      {/* Delete confirmation */}
      <AlertDialog
        open={pendingDeletion !== null}
        onOpenChange={(open) => {
          if (!open) closeDeleteDialog();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isBulkDelete
                ? `Delete ${pendingDeletion?.ids.length} reports?`
                : 'Delete imported report?'}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {isBulkDelete
                ? `You are about to permanently delete ${pendingDeletion?.ids.length} uploaded reports and their import history.`
                : `You are about to permanently delete "${pendingDeletion?.fileNames[0]}".`}{' '}
              Previously imported orders and expenses will not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                handleDelete();
              }}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
