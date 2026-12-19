import { Injectable, Logger } from '@nestjs/common';
import { Marketplace, Prisma } from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service.js';
import { GroupedExpense } from '../mappers/expense-group.mapper.js';
import { NormalizedExpenseRow } from '../mappers/normalized-expense.mapper.js';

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

    const sellerSkus = [
      ...new Set(input.expenses.map((expense) => expense.sellerSku)),
    ];

    const listings = await this.prisma.marketplaceListing.findMany({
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
    });

    const listingMap = new Map<string, string>();

    for (const listing of listings) {
      if (listingMap.has(listing.sellerSku)) {
        throw new Error(
          `Duplicate seller SKU "${listing.sellerSku}" found for ${input.marketplace}.`,
        );
      }

      listingMap.set(listing.sellerSku, listing.skuId);
    }

    for (const expense of input.expenses) {
      const skuId = listingMap.get(expense.sellerSku);

      if (!skuId) {
        result.unmatchedSkus.push(expense.sellerSku);
        result.skippedExpenses++;
        continue;
      }

      try {
        await this.prisma.expense.create({
          data: {
            userId: input.userId,
            skuId,
            type: expense.type,
            amount: new Prisma.Decimal(expense.amount),
            description: expense.description,
            expenseDate: expense.expenseDate,
          },
        });

        result.importedExpenses++;
      } catch (error) {
        this.logger.error(
          `Failed to import expense for SKU ${expense.sellerSku}`,
          error instanceof Error ? error.stack : String(error),
        );

        result.skippedExpenses++;
      }
    }

    result.unmatchedSkus = [...new Set(result.unmatchedSkus)];

    return result;
  }
}
