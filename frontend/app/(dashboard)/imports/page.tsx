import { ReportImportHistory } from '@/features/report-imports/components/report-import-history';
import { ReportUploadForm } from '@/features/report-imports/components/report-upload-form';

export default function ImportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Report Imports
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload marketplace reports to import orders and expenses into your
          seller account.
        </p>
      </div>

      <ReportUploadForm />
      <ReportImportHistory />
    </div>
  );
}
