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
import { MeeshoOrdersValidator } from './validators/meesho-orders.validator.js';

import { AmazonExpensesValidator } from './validators/amazon-expenses.validator.js';
import { FlipkartExpensesValidator } from './validators/flipkart-expenses.validator.js';
import { MeeshoExpensesValidator } from './validators/meesho-expenses.validator.js';

import { NormalizedOrderMapper } from './mappers/normalized-order.mapper.js';
import { AmazonMapper } from './mappers/amazon.mapper.js';
import { FlipkartMapper } from './mappers/flipkart.mapper.js';
import { MeeshoMapper } from './mappers/meesho.mapper.js';
import { OrderGroupMapper } from './mappers/order-group.mapper.js';

import { NormalizedExpenseMapper } from './mappers/normalized-expense.mapper.js';
import { AmazonExpenseMapper } from './mappers/amazon-expense.mapper.js';
import { FlipkartExpenseMapper } from './mappers/flipkart-expense.mapper.js';
import { MeeshoExpenseMapper } from './mappers/meesho-expense.mapper.js';
import { ExpenseGroupMapper } from './mappers/expense-group.mapper.js';

import { OrderImportService } from './services/order-import.service.js';
import { ExpenseImportService } from './services/expense-import.service.js';
import { ReportOrderProcessorService } from './services/report-order-processor.service.js';
import { ReportExpenseProcessorService } from './services/report-expense-processor.service.js';
import { OrderImportProductService } from './services/order-import-product.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [ReportImportsController],
  providers: [
    ReportImportsService,

    // Import services
    OrderImportService,
    OrderImportProductService,
    ExpenseImportService,
    ReportOrderProcessorService,
    ReportExpenseProcessorService,

    // Validation
    ReportValidator,
    AmazonOrdersValidator,
    FlipkartOrdersValidator,
    MeeshoOrdersValidator,
    AmazonExpensesValidator,
    FlipkartExpensesValidator,
    MeeshoExpensesValidator,

    // Parsers
    CsvParser,
    ExcelParser,

    // Order mappers
    NormalizedOrderMapper,
    AmazonMapper,
    FlipkartMapper,
    MeeshoMapper,
    OrderGroupMapper,

    // Expense mappers
    NormalizedExpenseMapper,
    AmazonExpenseMapper,
    FlipkartExpenseMapper,
    MeeshoExpenseMapper,
    ExpenseGroupMapper,

    // Storage
    FileStorageService,
  ],
  exports: [ReportImportsService],
})
export class ReportImportsModule {}
