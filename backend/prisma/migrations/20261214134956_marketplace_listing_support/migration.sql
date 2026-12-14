/*
  Warnings:

  - You are about to drop the column `skuId` on the `OrderItem` table. All the data in the column will be lost.
  - You are about to drop the column `sellingPrice` on the `SKU` table. All the data in the column will be lost.
  - You are about to drop the column `password` on the `User` table. All the data in the column will be lost.
  - Added the required column `marketplaceListingId` to the `OrderItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `passwordHash` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ListingStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'DRAFT');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ExpenseType" ADD VALUE 'RETURN_FEE';
ALTER TYPE "ExpenseType" ADD VALUE 'RTO_FEE';
ALTER TYPE "ExpenseType" ADD VALUE 'REFUND';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "OrderStatus" ADD VALUE 'RETURN_REQUESTED';
ALTER TYPE "OrderStatus" ADD VALUE 'RTO_INITIATED';

-- DropForeignKey
ALTER TABLE "OrderItem" DROP CONSTRAINT "OrderItem_skuId_fkey";

-- DropIndex
DROP INDEX "OrderItem_skuId_idx";

-- AlterTable
ALTER TABLE "OrderItem" DROP COLUMN "skuId",
ADD COLUMN     "marketplaceListingId" UUID NOT NULL;

-- AlterTable
ALTER TABLE "ReportImport" ADD COLUMN     "processedRows" INTEGER,
ADD COLUMN     "reportType" TEXT,
ADD COLUMN     "storageKey" TEXT,
ADD COLUMN     "totalRows" INTEGER;

-- AlterTable
ALTER TABLE "SKU" DROP COLUMN "sellingPrice";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "password",
ADD COLUMN     "passwordHash" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "MarketplaceListing" (
    "id" UUID NOT NULL,
    "skuId" UUID NOT NULL,
    "marketplace" "Marketplace" NOT NULL,
    "sellerSku" TEXT NOT NULL,
    "externalListingId" TEXT,
    "marketplaceProductId" TEXT,
    "sellingPrice" DECIMAL(12,2) NOT NULL,
    "status" "ListingStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketplaceListing_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MarketplaceListing_marketplace_sellerSku_idx" ON "MarketplaceListing"("marketplace", "sellerSku");

-- CreateIndex
CREATE INDEX "MarketplaceListing_externalListingId_idx" ON "MarketplaceListing"("externalListingId");

-- CreateIndex
CREATE UNIQUE INDEX "MarketplaceListing_skuId_marketplace_key" ON "MarketplaceListing"("skuId", "marketplace");

-- CreateIndex
CREATE INDEX "Expense_type_expenseDate_idx" ON "Expense"("type", "expenseDate");

-- CreateIndex
CREATE INDEX "Order_marketplace_orderStatus_idx" ON "Order"("marketplace", "orderStatus");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX "OrderItem_marketplaceListingId_idx" ON "OrderItem"("marketplaceListingId");

-- CreateIndex
CREATE INDEX "ReportImport_marketplace_status_idx" ON "ReportImport"("marketplace", "status");

-- AddForeignKey
ALTER TABLE "MarketplaceListing" ADD CONSTRAINT "MarketplaceListing_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "SKU"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_marketplaceListingId_fkey" FOREIGN KEY ("marketplaceListingId") REFERENCES "MarketplaceListing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
