'use client';

import { useReportImports } from '../hooks/use-report-imports';

const statusStyles: Record<string, string> = {
  COMPLETED: 'bg-green-100 text-green-700',
  PROCESSING: 'bg-blue-100 text-blue-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  FAILED: 'bg-red-100 text-red-700',
};

export function ReportImportHistory() {
  const { data: imports, isLoading, isError } = useReportImports();

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="border-b border-border p-6">
        <h2 className="text-lg font-semibold">Import History</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review your previously uploaded marketplace reports.
        </p>
      </div>

      {isLoading && (
        <p className="p-6 text-sm text-muted-foreground">
          Loading import history...
        </p>
      )}

      {isError && (
        <p role="alert" className="p-6 text-sm text-destructive">
          Unable to load import history. Please try again.
        </p>
      )}

      {!isLoading && !isError && imports?.length === 0 && (
        <p className="p-6 text-sm text-muted-foreground">
          No reports have been uploaded yet.
        </p>
      )}

      {!isLoading && !isError && imports && imports.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">File</th>
                <th className="px-6 py-3 font-medium">Marketplace</th>
                <th className="px-6 py-3 font-medium">Report Type</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Rows</th>
                <th className="px-6 py-3 font-medium">Uploaded</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {imports.map((item) => (
                <tr key={item.id} className="hover:bg-muted/30">
                  <td className="px-6 py-4 font-medium">
                    <span className="block max-w-56 truncate">
                      {item.fileName}
                    </span>
                  </td>

                  <td className="px-6 py-4">{item.marketplace}</td>

                  <td className="px-6 py-4">{item.reportType ?? '—'}</td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        statusStyles[item.status] ??
                        'bg-muted text-muted-foreground'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 tabular-nums">
                    {item.processedRows ?? 0}
                    {item.totalRows !== null && (
                      <span className="text-muted-foreground">
                        {' '}
                        / {item.totalRows}
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
