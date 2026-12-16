import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { extname } from 'node:path';
import { Marketplace } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReportImportDto } from './dto/create-report-import.dto.js';
import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';
import { ReportValidator } from './validators/report.validator.js';

import { AmazonOrdersValidator } from './validators/amazon-orders.validator.js';
import { FlipkartOrdersValidator } from './validators/flipkart-orders.validator.js';
import { MeeshoOrdersValidator } from './validators/meesho-orders.validator.js';

import { AmazonExpensesValidator } from './validators/amazon-expenses.validator.js';
import { FlipkartExpensesValidator } from './validators/flipkart-expenses.validator.js';
import { MeeshoExpensesValidator } from './validators/meesho-expenses.validator.js';

import { FileStorageService } from './storage/file-storage.service.js';

import { AmazonMapper } from './mappers/amazon.mapper.js';
import { FlipkartMapper } from './mappers/flipkart.mapper.js';
import { MeeshoMapper } from './mappers/meesho.mapper.js';
import { OrderGroupMapper } from './mappers/order-group.mapper.js';
import { OrderImportService } from './services/order-import.service.js';

import { AmazonExpenseMapper } from './mappers/amazon-expense.mapper.js';
import { FlipkartExpenseMapper } from './mappers/flipkart-expense.mapper.js';
import { MeeshoExpenseMapper } from './mappers/meesho-expense.mapper.js';
import { ExpenseGroupMapper } from './mappers/expense-group.mapper.js';
import { ExpenseImportService } from './services/expense-import.service.js';

@Injectable()
export class ReportImportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly csvParser: CsvParser,
    private readonly excelParser: ExcelParser,
    private readonly reportValidator: ReportValidator,

    // Order report validators
    private readonly amazonOrdersValidator: AmazonOrdersValidator,
    private readonly flipkartOrdersValidator: FlipkartOrdersValidator,
    private readonly meeshoOrdersValidator: MeeshoOrdersValidator,

    // Expense report validators
    private readonly amazonExpensesValidator: AmazonExpensesValidator,
    private readonly flipkartExpensesValidator: FlipkartExpensesValidator,
    private readonly meeshoExpensesValidator: MeeshoExpensesValidator,

    private readonly fileStorage: FileStorageService,

    // Order mappers and services
    private readonly amazonMapper: AmazonMapper,
    private readonly flipkartMapper: FlipkartMapper,
    private readonly meeshoMapper: MeeshoMapper,
    private readonly orderGroupMapper: OrderGroupMapper,
    private readonly orderImportService: OrderImportService,

    // Expense mappers and services
    private readonly amazonExpenseMapper: AmazonExpenseMapper,
    private readonly flipkartExpenseMapper: FlipkartExpenseMapper,
    private readonly meeshoExpenseMapper: MeeshoExpenseMapper,
    private readonly expenseGroupMapper: ExpenseGroupMapper,
    private readonly expenseImportService: ExpenseImportService,
  ) {}

  async create(
    userId: string,
    dto: CreateReportImportDto,
    file: Express.Multer.File,
  ) {
    const extension = extname(file.originalname).toLowerCase();

    const { storageKey } = await this.fileStorage.save(
      file.buffer,
      file.originalname,
    );

    let reportImport;

    try {
      reportImport = await this.prisma.reportImport.create({
        data: {
          userId,
          marketplace: dto.marketplace,
          reportType: dto.reportType?.trim().toUpperCase(),
          fileName: file.originalname,
          storageKey,
          status: 'PROCESSING',
          processedRows: 0,
        },
      });
    } catch {
      await this.fileStorage.delete(storageKey).catch(() => undefined);

      throw new InternalServerErrorException(
        'Unable to create report import record.',
      );
    }

    try {
      const rows =
        extension === '.csv'
          ? this.csvParser.parseFile(file.buffer)
          : ['.xls', '.xlsx'].includes(extension)
            ? this.excelParser.parseFile(file.buffer)
            : null;

      if (!rows) {
        throw new BadRequestException('Unsupported report file format.');
      }

      const headers = this.reportValidator.validateHeaders(rows);

      const marketplace = dto.marketplace;
      const reportType = dto.reportType?.trim().toUpperCase();

      let importResult: {
        importedItems?: number;
        importedExpenses?: number;
        skippedExpenses?: number;
        unmatchedSkus?: string[];
        importedOrders?: number;
        skippedOrders?: number;
        duplicateOrders?: string[];
      } | null = null;

      let successMessage = 'Report uploaded and validated successfully.';

      // ==========================================
      // AMAZON - ORDER REPORT
      // ==========================================
      if (marketplace === Marketplace.AMAZON && reportType === 'ORDERS') {
        this.amazonOrdersValidator.validate(headers);

        const normalizedRows = this.amazonMapper.mapRows(rows);
        const groupedOrders = this.orderGroupMapper.groupRows(normalizedRows);

        importResult = await this.orderImportService.importOrders({
          userId,
          marketplace,
          orders: groupedOrders,
        });

        successMessage = 'Amazon orders processed successfully.';

        // ==========================================
        // FLIPKART - ORDER REPORT
        // ==========================================
      } else if (
        marketplace === Marketplace.FLIPKART &&
        reportType === 'ORDERS'
      ) {
        this.flipkartOrdersValidator.validate(headers);

        const normalizedRows = this.flipkartMapper.mapRows(rows);
        const groupedOrders = this.orderGroupMapper.groupRows(normalizedRows);

        importResult = await this.orderImportService.importOrders({
          userId,
          marketplace,
          orders: groupedOrders,
        });

        successMessage = 'Flipkart orders processed successfully.';

        // ==========================================
        // MEESHO - ORDER REPORT
        // ==========================================
      } else if (
        marketplace === Marketplace.MEESHO &&
        reportType === 'ORDERS'
      ) {
        this.meeshoOrdersValidator.validate(headers);

        const normalizedRows = this.meeshoMapper.mapRows(rows);
        const groupedOrders = this.orderGroupMapper.groupRows(normalizedRows);

        importResult = await this.orderImportService.importOrders({
          userId,
          marketplace,
          orders: groupedOrders,
        });

        successMessage = 'Meesho orders processed successfully.';

        // ==========================================
        // AMAZON - EXPENSE REPORT
        // ==========================================
      } else if (
        marketplace === Marketplace.AMAZON &&
        reportType === 'EXPENSES'
      ) {
        this.amazonExpensesValidator.validate(headers);

        const normalizedExpenses = this.amazonExpenseMapper.mapRows(rows);
        const groupedExpenses =
          this.expenseGroupMapper.groupRows(normalizedExpenses);

        importResult = await this.expenseImportService.importExpenses({
          userId,
          marketplace,
          expenses: groupedExpenses,
        });

        successMessage = 'Amazon expenses processed successfully.';

        // ==========================================
        // FLIPKART - EXPENSE REPORT
        // ==========================================
      } else if (
        marketplace === Marketplace.FLIPKART &&
        reportType === 'EXPENSES'
      ) {
        this.flipkartExpensesValidator.validate(headers);

        const normalizedExpenses = this.flipkartExpenseMapper.mapRows(rows);
        const groupedExpenses =
          this.expenseGroupMapper.groupRows(normalizedExpenses);

        importResult = await this.expenseImportService.importExpenses({
          userId,
          marketplace,
          expenses: groupedExpenses,
        });

        successMessage = 'Flipkart expenses processed successfully.';

        // ==========================================
        // MEESHO - EXPENSE REPORT
        // ==========================================
      } else if (
        marketplace === Marketplace.MEESHO &&
        reportType === 'EXPENSES'
      ) {
        this.meeshoExpensesValidator.validate(headers);

        const normalizedExpenses = this.meeshoExpenseMapper.mapRows(rows);
        const groupedExpenses =
          this.expenseGroupMapper.groupRows(normalizedExpenses);

        importResult = await this.expenseImportService.importExpenses({
          userId,
          marketplace,
          expenses: groupedExpenses,
        });

        successMessage = 'Meesho expenses processed successfully.';

        // ==========================================
        // UNSUPPORTED REPORT TYPE
        // ==========================================
      } else {
        throw new BadRequestException(
          `Unsupported report type "${reportType}" for marketplace "${marketplace}".`,
        );
      }

      // Support processed row counts for both order and expense imports.
      const processedRows =
        importResult?.importedOrders ??
        importResult?.importedExpenses ??
        importResult?.importedItems ??
        0;

      const updatedImport = await this.prisma.reportImport.update({
        where: { id: reportImport.id },
        data: {
          status: 'COMPLETED',
          totalRows: rows.length,
          processedRows,
          errorMessage: null,
        },
        select: {
          id: true,
          marketplace: true,
          reportType: true,
          fileName: true,
          status: true,
          totalRows: true,
          processedRows: true,
          createdAt: true,
        },
      });

      return {
        message: successMessage,
        data: updatedImport,
        headers,
        preview: rows.slice(0, 10),
        importResult,
      };
    } catch (error) {
      await this.prisma.reportImport
        .update({
          where: { id: reportImport.id },
          data: {
            status: 'FAILED',
            errorMessage:
              error instanceof Error
                ? error.message
                : 'Report processing failed.',
          },
        })
        .catch(() => undefined);

      throw error;
    }
  }

  // ==========================================
  // GET ALL REPORT IMPORTS
  // ==========================================
  async findAll(userId: string) {
    return this.prisma.reportImport.findMany({
      where: { userId },
      select: {
        id: true,
        marketplace: true,
        reportType: true,
        fileName: true,
        status: true,
        totalRows: true,
        processedRows: true,
        errorMessage: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // ==========================================
  // GET SINGLE REPORT IMPORT
  // ==========================================
  async findOne(userId: string, id: string) {
    const reportImport = await this.prisma.reportImport.findFirst({
      where: { id, userId },
      select: {
        id: true,
        marketplace: true,
        reportType: true,
        fileName: true,
        status: true,
        totalRows: true,
        processedRows: true,
        errorMessage: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!reportImport) {
      throw new NotFoundException('Report import not found.');
    }

    return reportImport;
  }

  // ==========================================
  // DELETE REPORT IMPORT
  // ==========================================
  async remove(userId: string, id: string) {
    const reportImport = await this.prisma.reportImport.findFirst({
      where: { id, userId },
    });

    if (!reportImport) {
      throw new NotFoundException('Report import not found.');
    }

    await this.prisma.reportImport.delete({
      where: { id },
    });

    if (reportImport.storageKey) {
      await this.fileStorage.delete(reportImport.storageKey);
    }

    return {
      message: 'Report import deleted successfully.',
    };
  }

  // ==========================================
  // PREVIEW REPORT IMPORT
  // ==========================================
  async findPreview(userId: string, id: string) {
    const reportImport = await this.prisma.reportImport.findFirst({
      where: { id, userId },
      select: {
        id: true,
        storageKey: true,
        status: true,
        totalRows: true,
      },
    });

    if (!reportImport) {
      throw new NotFoundException('Report import not found.');
    }

    if (!reportImport.storageKey) {
      throw new NotFoundException('Uploaded report file not found.');
    }

    const buffer = await this.fileStorage.read(reportImport.storageKey);
    const extension = extname(reportImport.storageKey).toLowerCase();

    const rows =
      extension === '.csv'
        ? this.csvParser.parseFile(buffer)
        : ['.xls', '.xlsx'].includes(extension)
          ? this.excelParser.parseFile(buffer)
          : null;

    if (!rows) {
      throw new InternalServerErrorException(
        'Unsupported stored report format.',
      );
    }

    return {
      reportImportId: reportImport.id,
      status: reportImport.status,
      totalRows: reportImport.totalRows,
      previewRows: rows.slice(0, 10),
    };
  }
}
