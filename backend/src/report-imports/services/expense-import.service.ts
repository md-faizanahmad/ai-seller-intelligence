import { Injectable, Logger } from '@nestjs/common';
import { Marketplace, Prisma } from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service.js';
import { GroupedExpense } from '../mappers/expense-group.mapper.js';

export interface ExpenseImportInput {
  userId: string;
  marketplace: Marketplace;
  expenses: GroupedExpense[];
}

export interface ExpenseImportResult {
  importedExpenses: number;
  skippedExpenses: number;
  unmatchedSkus: string[];
}

@Injectable()
export class ExpenseImportService {
  private readonly logger = new Logger(ExpenseImportService.name);

  private readonly batchSize = 500;

  constructor(private readonly prisma: PrismaService) {}

  async importExpenses(
    input: ExpenseImportInput,
  ): Promise<ExpenseImportResult> {
    const result: ExpenseImportResult = {
      importedExpenses: 0,
      skippedExpenses: 0,
      unmatchedSkus: [],
    };

    if (input.expenses.length === 0) {
      return result;
    }

    // Only look up SKUs that are actually available.
    const sellerSkus = [
      ...new Set(
        input.expenses
          .map((expense) => expense.sellerSku?.trim())
          .filter((sku): sku is string => Boolean(sku)),
      ),
    ];

    const listings = sellerSkus.length
      ? await this.prisma.marketplaceListing.findMany({
          where: {
            marketplace: input.marketplace,
            sellerSku: { in: sellerSkus },
            sku: {
              product: {
                userId: input.userId,
              },
            },
          },
          select: {
            skuId: true,
            sellerSku: true,
          },
        })
      : [];

    const listingMap = new Map<string, string>();

    for (const listing of listings) {
      if (listingMap.has(listing.sellerSku)) {
        throw new Error(
          `Duplicate seller SKU "${listing.sellerSku}" found for ${input.marketplace}.`,
        );
      }

      listingMap.set(listing.sellerSku, listing.skuId);
    }

    const expenseData: Prisma.ExpenseCreateManyInput[] = input.expenses.map(
      (expense) => {
        const sellerSku = expense.sellerSku?.trim() || null;
        const skuId = sellerSku ? (listingMap.get(sellerSku) ?? null) : null;

        if (sellerSku && !skuId) {
          result.unmatchedSkus.push(sellerSku);
        }

        return {
          userId: input.userId,
          skuId,
          marketplace: input.marketplace,
          type: expense.type,
          direction: expense.direction,
          amount: new Prisma.Decimal(expense.amount),
          description: expense.description,
          expenseDate: expense.expenseDate,
        };
      },
    );

    result.unmatchedSkus = [...new Set(result.unmatchedSkus)];

    try {
      // All batches run in one transaction.
      // If any batch fails, all inserted expenses are rolled back.
      await this.prisma.$transaction(async (tx) => {
        for (
          let index = 0;
          index < expenseData.length;
          index += this.batchSize
        ) {
          const batch = expenseData.slice(index, index + this.batchSize);

          await tx.expense.createMany({
            data: batch,
          });
        }
      });

      result.importedExpenses = expenseData.length;

      return result;
    } catch (error) {
      this.logger.error(
        `Failed to import ${expenseData.length} expenses for ${input.marketplace}.`,
        error instanceof Error ? error.stack : String(error),
      );

      throw error;
    }
  }
}
