'use client';

import { useMemo, useState } from 'react';

import { useReportImports } from './use-report-imports';
import { useDeleteReportImports } from './use-delete-report-import';

interface PendingDeletion {
  ids: string[];
  fileNames: string[];
}

export function useReportImportHistory() {
  const { data: imports, isLoading, isError } = useReportImports();
  const deleteMutation = useDeleteReportImports();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pendingDeletion, setPendingDeletion] =
    useState<PendingDeletion | null>(null);

  const deletableImports = useMemo(
    () => imports?.filter((item) => item.status !== 'PROCESSING') ?? [],
    [imports],
  );

  const allSelected =
    deletableImports.length > 0 &&
    deletableImports.every((item) => selectedIds.includes(item.id));

  const toggleSelection = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id],
    );
  };

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : deletableImports.map((item) => item.id));
  };

  const openSingleDelete = (id: string, fileName: string) => {
    setPendingDeletion({
      ids: [id],
      fileNames: [fileName],
    });
  };

  const openBulkDelete = () => {
    const selectedImports =
      imports?.filter((item) => selectedIds.includes(item.id)) ?? [];

    if (!selectedImports.length) return;

    setPendingDeletion({
      ids: selectedImports.map((item) => item.id),
      fileNames: selectedImports.map((item) => item.fileName),
    });
  };

  const handleDelete = () => {
    if (!pendingDeletion) return;

    const idsToDelete = pendingDeletion.ids;

    deleteMutation.mutate(idsToDelete, {
      onSuccess: () => {
        setSelectedIds((current) =>
          current.filter((id) => !idsToDelete.includes(id)),
        );
        setPendingDeletion(null);
      },
    });
  };

  const closeDeleteDialog = () => {
    if (!deleteMutation.isPending) {
      setPendingDeletion(null);
    }
  };

  return {
    imports,
    isLoading,
    isError,
    selectedIds,
    allSelected,
    deletableImports,
    pendingDeletion,
    isBulkDelete: (pendingDeletion?.ids.length ?? 0) > 1,
    deleteMutation,
    toggleSelection,
    toggleSelectAll,
    openSingleDelete,
    openBulkDelete,
    handleDelete,
    closeDeleteDialog,
  };
}
