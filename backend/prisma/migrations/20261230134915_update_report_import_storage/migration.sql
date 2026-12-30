/*
  Warnings:

  - Made the column `storageKey` on table `ReportImport` required. This step will fail if there are existing NULL values in that column.
  - Made the column `originalHeaders` on table `ReportImport` required. This step will fail if there are existing NULL values in that column.
  - Made the column `rawRows` on table `ReportImport` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "ReportImport" ALTER COLUMN "storageKey" SET NOT NULL,
ALTER COLUMN "originalHeaders" SET NOT NULL,
ALTER COLUMN "rawRows" SET NOT NULL;
