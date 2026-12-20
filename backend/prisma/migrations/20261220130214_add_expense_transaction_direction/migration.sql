-- CreateEnum
CREATE TYPE "ExpenseDirection" AS ENUM ('DEBIT', 'CREDIT');

-- AlterTable
ALTER TABLE "Expense" ADD COLUMN     "direction" "ExpenseDirection" NOT NULL DEFAULT 'DEBIT';
