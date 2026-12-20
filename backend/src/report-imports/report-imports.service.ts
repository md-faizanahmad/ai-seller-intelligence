import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { extname } from 'node:path';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReportImportDto } from './dto/create-report-import.dto.js';
import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';
import { ReportValidator } from './validators/report.validator.js';
import { FileStorageService } from './storage/file-storage.service.js';

import { ReportOrderProcessorService } from './services/report-order-processor.service.js';
import { ReportExpenseProcessorService } from './services/report-expense-processor.service.js';

@Injectable()
export class ReportImportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly csvParser: CsvParser,
    private readonly excelParser: ExcelParser,
    private readonly reportValidator: ReportValidator,
    private readonly fileStorage: FileStorageService,
    private readonly reportOrderProcessor: ReportOrderProcessorService,
    private readonly reportExpenseProcessor: ReportExpenseProcessorService,
  ) {}

  async create(
    userId: string,
    dto: CreateReportImportDto,
    file: Express.Multer.File,
  ) {
    const extension = extname(file.originalname).toLowerCase();

    if (!['.csv', '.xls', '.xlsx'].includes(extension)) {
      throw new BadRequestException('Unsupported report file format.');
    }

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
          skippedRows: 0,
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
          : this.excelParser.parseFile(file.buffer);

      if (!rows.length) {
        throw new BadRequestException('The uploaded report is empty.');
      }

      const headers = this.reportValidator.validateHeaders(rows);
      const marketplace = dto.marketplace;
      const reportType = dto.reportType?.trim().toUpperCase();

      let importResult: any = null;
      let successMessage = 'Report uploaded and validated successfully.';
      let processedRows = 0;
      let skippedRows = 0;

      if (reportType === 'ORDERS') {
        const result = await this.reportOrderProcessor.process(
          userId,
          marketplace,
          rows,
          headers,
          reportImport.id,
        );

        importResult = result.importResult;
        successMessage = result.message;
        processedRows = result.importResult.importedOrders;
        skippedRows = result.importResult.skippedOrders;
      } else if (reportType === 'EXPENSES') {
        const result = await this.reportExpenseProcessor.process(
          userId,
          marketplace,
          rows,
          headers,
        );

        importResult = result.importResult;
        successMessage = result.message;
        processedRows = result.importResult.importedExpenses;
        skippedRows = result.importResult.skippedExpenses;
      } else {
        throw new BadRequestException(
          `Unsupported report type "${reportType}" for marketplace "${marketplace}".`,
        );
      }

      const updatedImport = await this.prisma.reportImport.update({
        where: { id: reportImport.id },
        data: {
          status: 'COMPLETED',
          totalRows: rows.length,
          processedRows,
          skippedRows,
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
          skippedRows: true,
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
        skippedRows: true,
        errorMessage: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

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
        skippedRows: true,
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

  async remove(userId: string, id: string) {
    const reportImport = await this.prisma.reportImport.findFirst({
      where: { id, userId },
    });

    if (!reportImport) {
      throw new NotFoundException('Report import not found.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.order.deleteMany({
        where: {
          userId,
          reportImportId: id,
        },
      });

      await tx.reportImport.delete({
        where: { id },
      });
    });

    if (reportImport.storageKey) {
      await this.fileStorage.delete(reportImport.storageKey);
    }

    return {
      message: 'Report import deleted successfully.',
    };
  }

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
