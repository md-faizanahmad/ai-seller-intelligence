'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Database,
  Loader2,
  RefreshCcw,
  ShieldAlert,
} from 'lucide-react';
import { useResetSellerData } from '@/features/report-imports/hooks/use-delete-report-import';

export default function ResetData() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const resetMutation = useResetSellerData();

  const handleReset = async () => {
    if (confirmation !== 'RESET') return;

    setErrorMessage('');
    setSuccessMessage('');

    try {
      await resetMutation.mutateAsync();

      setSuccessMessage('All seller data has been reset successfully.');
      setConfirmation('');
      setIsDialogOpen(false);
    } catch {
      setErrorMessage('Unable to reset data. Please try again.');
    }
  };

  const handleClose = () => {
    if (resetMutation.isPending) return;

    setIsDialogOpen(false);
    setConfirmation('');
    setErrorMessage('');
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reset Data</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage and clear your imported seller data.
        </p>
      </div>

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400"
        >
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      )}

      <section className="rounded-xl border border-destructive/30 bg-card">
        <div className="flex items-start gap-3 border-b border-border p-5">
          <div className="rounded-lg bg-destructive/10 p-2">
            <ShieldAlert className="h-5 w-5 text-destructive" />
          </div>

          <div>
            <h2 className="font-semibold">Danger Zone</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Permanently clear all imported seller data from your account.
            </p>
          </div>
        </div>

        <div className="space-y-4 p-5">
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Database className="h-4 w-4 text-muted-foreground" />
              <span>All imported orders and order items</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Database className="h-4 w-4 text-muted-foreground" />
              <span>All products and associated SKUs</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Database className="h-4 w-4 text-muted-foreground" />
              <span>All report import history</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Database className="h-4 w-4 text-muted-foreground" />
              <span>Uploaded CSV and Excel files</span>
            </div>
          </div>

          <div className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
            Your seller account and login credentials will remain unchanged.
            This operation cannot be undone.
          </div>

          <div>
            <button
              type="button"
              onClick={() => {
                setErrorMessage('');
                setIsDialogOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-destructive-foreground transition-opacity hover:opacity-90"
            >
              <RefreshCcw className="h-4 w-4" />
              Reset All Data
            </button>
          </div>
        </div>
      </section>

      {isDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleClose();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-dialog-title"
            className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>

            <h2 id="reset-dialog-title" className="text-lg font-semibold">
              Are you absolutely sure?
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              This will permanently delete all your imported reports, orders,
              products, SKUs and uploaded files. Your account will not be
              deleted.
            </p>

            <div className="mt-5 space-y-2">
              <label
                htmlFor="reset-confirmation"
                className="text-sm font-medium"
              >
                Type RESET to confirm
              </label>

              <input
                id="reset-confirmation"
                type="text"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                placeholder="Type RESET"
                disabled={resetMutation.isPending}
                autoComplete="off"
                className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>

            {errorMessage && (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {errorMessage}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={resetMutation.isPending}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={confirmation !== 'RESET' || resetMutation.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {resetMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Resetting...
                  </>
                ) : (
                  'Confirm Reset'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
