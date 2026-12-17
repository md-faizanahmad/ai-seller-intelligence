import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module.js';

import { ReportImportsController } from './report-imports.controller.js';
import { ReportImportsService } from './report-imports.service.js';

import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';

import { FileStorageService } from './storage/file-storage.service.js';

import { ReportValidator } from './validators/report.validator.js';
import { AmazonOrdersValidator } from './validators/amazon-orders.validator.js';
import { FlipkartOrdersValidator } from './validators/flipkart-orders.validator.js';
import { AmazonExpensesValidator } from './validators/amazon-expenses.validator.js';

import { NormalizedOrderMapper } from './mappers/normalized-order.mapper.js';
import { AmazonMapper } from './mappers/amazon.mapper.js';
import { FlipkartMapper } from './mappers/flipkart.mapper.js';
import { OrderGroupMapper } from './mappers/order-group.mapper.js';

import { OrderImportService } from './services/order-import.service.js';

import { NormalizedExpenseMapper } from './mappers/normalized-expense.mapper.js';
import { AmazonExpenseMapper } from './mappers/amazon-expense.mapper.js';
import { ExpenseGroupMapper } from './mappers/expense-group.mapper.js';
import { ExpenseImportService } from './services/expense-import.service.js';
import { FlipkartExpenseMapper } from './mappers/flipkart-expense.mapper.js';
import { FlipkartExpensesValidator } from './validators/flipkart-expenses.validator.js';
import { MeeshoOrdersValidator } from './validators/meesho-orders.validator.js';
import { MeeshoMapper } from './mappers/meesho.mapper.js';
import { MeeshoExpensesValidator } from './validators/meesho-expenses.validator.js';
import { MeeshoExpenseMapper } from './mappers/meesho-expense.mapper.js';

@Module({
  controllers: [ReportImportsController],
  providers: [
    PrismaModule,
    ReportImportsService,

    // Import services
    OrderImportService,
    ExpenseImportService,
    ReportValidator,

    // Parsers
    CsvParser,
    ExcelParser,

    // Order validators
    AmazonOrdersValidator,
    FlipkartOrdersValidator,
    MeeshoOrdersValidator,

    // Expense validators
    AmazonExpensesValidator,
    FlipkartExpensesValidator,
    MeeshoExpensesValidator,

    // Order mappers
    AmazonMapper,
    FlipkartMapper,
    MeeshoMapper,
    NormalizedOrderMapper,
    OrderGroupMapper,

    // Expense mappers
    AmazonExpenseMapper,
    FlipkartExpenseMapper,
    MeeshoExpenseMapper,
    NormalizedExpenseMapper,
    ExpenseGroupMapper,

    // Storage
    FileStorageService,
  ],
  exports: [ReportImportsService],
})
export class ReportImportsModule {}
