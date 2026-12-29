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
      const parsedCsv = this.csvParser.parseFile(buffer);

      return {
        headers: parsedCsv.headers,
        rows: parsedCsv.rows.map((row) =>
          parsedCsv.headers.map((header) => row[header] ?? ''),
        ),
      };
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

    const reportType = dto.reportType?.trim().toUpperCase();

    if (reportType !== 'ORDERS') {
      throw new BadRequestException('Only order reports are supported.');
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
          reportType,
          fileName: file.originalname,
          storageKey,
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

    try {
      const parsedFile = this.parseFile(file.buffer, extension);

      const result = await this.reportOrderProcessor.process(
        userId,
        dto.marketplace,
        parsedFile,
        reportImport.id,
      );

      const totalRows = parsedFile.rows.length;
      const importedOrders = result.importResult.importedOrders;
      const skippedOrders = result.importResult.skippedOrders;

      const updatedImport = await this.prisma.reportImport.update({
        where: { id: reportImport.id },
        data: {
          status: 'COMPLETED',
          originalHeaders: parsedFile.headers,
          rawRows: parsedFile.rows,
          totalRows,
          processedRows: importedOrders,
          skippedRows: skippedOrders,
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
        message: result.message,
        data: updatedImport,
        headers: parsedFile.headers,
        preview: parsedFile.rows.slice(0, 10),
        importResult: result.importResult,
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

    if (reportImport.storageKey) {
      await this.fileStorage
        .delete(reportImport.storageKey)
        .catch(() => undefined);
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
      headers: reportImport.originalHeaders ?? [],
      previewRows: Array.isArray(rawRows) ? rawRows.slice(0, 10) : [],
    };
  }
}
