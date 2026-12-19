/*
  Warnings:

  - A unique constraint covering the columns `[userId,sourceMarketplace,sourceSellerSku]` on the table `Product` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `userId` to the `Expense` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "Marketplace" ADD VALUE 'OTHER';

-- DropForeignKey
ALTER TABLE "Expense" DROP CONSTRAINT "Expense_skuId_fkey";

-- DropForeignKey
ALTER TABLE "OrderItem" DROP CONSTRAINT "OrderItem_marketplaceListingId_fkey";

-- AlterTable
ALTER TABLE "Expense" ADD COLUMN     "marketplace" "Marketplace",
ADD COLUMN     "userId" UUID NOT NULL,
ALTER COLUMN "skuId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "MarketplaceListing" ALTER COLUMN "sellingPrice" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "totalAmount" DROP NOT NULL;

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "productId" UUID,
ADD COLUMN     "productName" TEXT,
ADD COLUMN     "sellerSku" TEXT,
ALTER COLUMN "unitPrice" DROP NOT NULL,
ALTER COLUMN "marketplaceListingId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "sourceMarketplace" "Marketplace",
ADD COLUMN     "sourceSellerSku" TEXT,
ALTER COLUMN "name" DROP NOT NULL;

-- AlterTable
ALTER TABLE "SKU" ALTER COLUMN "costPrice" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Expense_userId_expenseDate_idx" ON "Expense"("userId", "expenseDate");

-- CreateIndex
CREATE INDEX "Expense_marketplace_expenseDate_idx" ON "Expense"("marketplace", "expenseDate");

-- CreateIndex
CREATE INDEX "OrderItem_productId_idx" ON "OrderItem"("productId");

-- CreateIndex
CREATE INDEX "OrderItem_sellerSku_idx" ON "OrderItem"("sellerSku");

-- CreateIndex
CREATE INDEX "Product_sourceMarketplace_sourceSellerSku_idx" ON "Product"("sourceMarketplace", "sourceSellerSku");

-- CreateIndex
CREATE UNIQUE INDEX "Product_userId_sourceMarketplace_sourceSellerSku_key" ON "Product"("userId", "sourceMarketplace", "sourceSellerSku");

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_marketplaceListingId_fkey" FOREIGN KEY ("marketplaceListingId") REFERENCES "MarketplaceListing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "SKU"("id") ON DELETE SET NULL ON UPDATE CASCADE;
