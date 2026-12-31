import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { extname } from 'node:path';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReportImportDto } from './dto/create-report-import.dto.js';
import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';
import type { ParsedFile } from './parsers/parsed-file.interface.js';
import { FileStorageService } from './storage/file-storage.service.js';
import { ReportOrderProcessorService } from './services/report-order-processor.service.js';

@Injectable()
export class ReportImportsService {
  private readonly logger = new Logger(ReportImportsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly csvParser: CsvParser,
    private readonly excelParser: ExcelParser,
    private readonly fileStorage: FileStorageService,
    private readonly reportOrderProcessor: ReportOrderProcessorService,
  ) {}

  private parseFile(buffer: Buffer, extension: string): ParsedFile {
    if (extension === '.csv') {
      return this.csvParser.parseFile(buffer);
    }

    if (['.xls', '.xlsx'].includes(extension)) {
      return this.excelParser.parseFile(buffer);
    }

    throw new BadRequestException('Unsupported report file format.');
  }

  async create(
    userId: string,
    dto: CreateReportImportDto,
    file: Express.Multer.File,
  ) {
    if (!file?.buffer?.length) {
      throw new BadRequestException('Please upload a valid report file.');
    }

    const extension = extname(file.originalname).toLowerCase();

    if (!['.csv', '.xls', '.xlsx'].includes(extension)) {
      throw new BadRequestException('Unsupported report file format.');
    }

    const reportType = dto.reportType?.trim().toUpperCase() || null;

    const { storageKey } = await this.fileStorage.save(
      file.buffer,
      file.originalname,
    );

    let parsedFile: ParsedFile;

    try {
      parsedFile = this.parseFile(file.buffer, extension);
    } catch (error) {
      await this.fileStorage.delete(storageKey).catch(() => undefined);
      throw error;
    }

    let reportImport;

    try {
      reportImport = await this.prisma.reportImport.create({
        data: {
          userId,
          marketplace: dto.marketplace,
          reportType,
          fileName: file.originalname,
          storageKey,
          originalHeaders: parsedFile.headers,
          rawRows: parsedFile.rows,
          totalRows: parsedFile.rows.length,
          status: 'PROCESSING',
        },
      });
    } catch (error) {
      this.logger.error(
        'Failed to create ReportImport',
        error instanceof Error ? error.stack : String(error),
      );

      await this.fileStorage.delete(storageKey).catch(() => undefined);

      throw new InternalServerErrorException(
        'Unable to create report import record.',
      );
    }

    let processingResult: Awaited<
      ReturnType<ReportOrderProcessorService['process']>
    > | null = null;

    let processingError: string | null = null;

    // Structured order processing is separate from raw data preservation.
    if (reportType === 'ORDERS') {
      try {
        processingResult = await this.reportOrderProcessor.process(
          userId,
          dto.marketplace,
          parsedFile,
          reportImport.id,
        );
      } catch (error) {
        processingError =
          error instanceof Error ? error.message : 'Order processing failed.';

        this.logger.error(
          'Order processing failed. Original file and raw data are preserved.',
          error instanceof Error ? error.stack : String(error),
        );
      }
    }

    const importResult = processingResult?.importResult ?? null;

    const updatedImport = await this.prisma.reportImport.update({
      where: { id: reportImport.id },
      data: {
        status: 'COMPLETED',
        processedRows: importResult?.importedOrders ?? 0,
        skippedRows: importResult?.skippedOrders ?? 0,
        errorMessage: processingError,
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
      message: processingError
        ? 'File uploaded and raw data saved. Order processing failed.'
        : 'File uploaded successfully.',
      data: updatedImport,
      headers: parsedFile.headers,
      preview: parsedFile.rows.slice(0, 10),
      importResult,
      processingError,
    };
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
      select: {
        id: true,
        storageKey: true,
      },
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

    if (reportImport.storageKey !== null) {
      await this.fileStorage
        .delete(reportImport.storageKey)
        .catch(() => undefined);
    }

    return {
      message: 'Report import deleted successfully.',
    };
  }
  async resetAll(userId: string) {
    // Get uploaded file paths before deleting report records.
    const reportImports = await this.prisma.reportImport.findMany({
      where: { userId },
      select: {
        storageKey: true,
      },
    });

    // Delete seller data in foreign-key dependency order.
    const deleted = await this.prisma.$transaction(async (tx) => {
      const orderItems = await tx.orderItem.deleteMany({
        where: {
          order: { userId },
        },
      });

      const orders = await tx.order.deleteMany({
        where: { userId },
      });

      const reports = await tx.reportImport.deleteMany({
        where: { userId },
      });

      const products = await tx.product.deleteMany({
        where: { userId },
      });

      return {
        deletedOrderItems: orderItems.count,
        deletedOrders: orders.count,
        deletedReports: reports.count,
        deletedProducts: products.count,
      };
    });

    // Product deletion cascades to its related SKU records.
    // Delete original uploaded files after the database transaction.
    const fileResults = await Promise.allSettled(
      reportImports.map(({ storageKey }) =>
        this.fileStorage.delete(storageKey),
      ),
    );

    const failedFileDeletes = fileResults.filter(
      (result) => result.status === 'rejected',
    ).length;

    if (failedFileDeletes > 0) {
      this.logger.error(
        `Failed to delete ${failedFileDeletes} uploaded report files for user ${userId}.`,
      );
    }

    return {
      message: 'Seller data reset completed.',
      deleted,
      deletedFiles: fileResults.length - failedFileDeletes,
      failedFileDeletes,
    };
  }
  async findPreview(userId: string, id: string) {
    const reportImport = await this.prisma.reportImport.findFirst({
      where: { id, userId },
      select: {
        id: true,
        fileName: true,
        status: true,
        totalRows: true,
        originalHeaders: true,
        rawRows: true,
      },
    });

    if (!reportImport) {
      throw new NotFoundException('Report import not found.');
    }

    const rawRows: unknown = reportImport.rawRows;

    return {
      reportImportId: reportImport.id,
      status: reportImport.status,
      totalRows: reportImport.totalRows,
      headers: reportImport.originalHeaders,
      previewRows: Array.isArray(rawRows) ? rawRows.slice(0, 10) : [],
    };
  }
}
