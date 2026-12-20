-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "reportImportId" UUID;

-- CreateIndex
CREATE INDEX "Order_reportImportId_idx" ON "Order"("reportImportId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_reportImportId_fkey" FOREIGN KEY ("reportImportId") REFERENCES "ReportImport"("id") ON DELETE SET NULL ON UPDATE CASCADE;
