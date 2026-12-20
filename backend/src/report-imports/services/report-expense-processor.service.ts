import { BadRequestException, Injectable } from '@nestjs/common';
import { Marketplace } from '@prisma/client';

import { AmazonExpensesValidator } from '../validators/amazon-expenses.validator.js';
import { FlipkartExpensesValidator } from '../validators/flipkart-expenses.validator.js';
import { MeeshoExpensesValidator } from '../validators/meesho-expenses.validator.js';

import { AmazonExpenseMapper } from '../mappers/amazon-expense.mapper.js';
import { FlipkartExpenseMapper } from '../mappers/flipkart-expense.mapper.js';
import { MeeshoExpenseMapper } from '../mappers/meesho-expense.mapper.js';
import { ExpenseGroupMapper } from '../mappers/expense-group.mapper.js';

import { ExpenseImportService } from './expense-import.service.js';
import { NormalizedExpenseRow } from '../mappers/normalized-expense.mapper.js';

@Injectable()
export class ReportExpenseProcessorService {
  constructor(
    private readonly amazonValidator: AmazonExpensesValidator,
    private readonly flipkartValidator: FlipkartExpensesValidator,
    private readonly meeshoValidator: MeeshoExpensesValidator,

    private readonly amazonMapper: AmazonExpenseMapper,
    private readonly flipkartMapper: FlipkartExpenseMapper,
    private readonly meeshoMapper: MeeshoExpenseMapper,

    private readonly expenseGroupMapper: ExpenseGroupMapper,
    private readonly expenseImportService: ExpenseImportService,
  ) {}

  // Validate, normalize, group, and import marketplace expense rows.
  async process(
    userId: string,
    marketplace: Marketplace,
    rows: Record<string, string>[],
    headers: string[],
  ) {
    // let normalizedExpenses;
    let normalizedExpenses: NormalizedExpenseRow[];
    let successMessage: string;

    switch (marketplace) {
      case Marketplace.AMAZON:
        this.amazonValidator.validate(headers);
        normalizedExpenses = this.amazonMapper.mapRows(rows);
        successMessage = 'Amazon expenses processed successfully.';
        break;

      case Marketplace.FLIPKART:
        this.flipkartValidator.validate(headers);
        normalizedExpenses = this.flipkartMapper.mapRows(rows);
        successMessage = 'Flipkart expenses processed successfully.';
        break;

      case Marketplace.MEESHO:
        this.meeshoValidator.validate(headers);
        normalizedExpenses = this.meeshoMapper.mapRows(rows);
        successMessage = 'Meesho expenses processed successfully.';
        break;

      default:
        throw new BadRequestException(
          `Expense reports are not supported for marketplace "${marketplace}".`,
        );
    }

    const groupedExpenses =
      this.expenseGroupMapper.groupRows(normalizedExpenses);

    const importResult = await this.expenseImportService.importExpenses({
      userId,
      marketplace,
      expenses: groupedExpenses,
    });

    return {
      message: successMessage,
      importResult,
    };
  }
}
