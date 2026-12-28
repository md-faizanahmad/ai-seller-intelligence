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

@Injectable()
export class ReportImportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly csvParser: CsvParser,
    private readonly excelParser: ExcelParser,
    private readonly reportValidator: ReportValidator,
    private readonly fileStorage: FileStorageService,
    private readonly reportOrderProcessor: ReportOrderProcessorService,
  ) {}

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

      const result = await this.reportOrderProcessor.process(
        userId,
        dto.marketplace,
        rows,
        headers,
        reportImport.id,
      );

      const processedRows = result.importResult.importedOrders;
      const skippedRows = result.importResult.skippedOrders;

      const updatedImport = await this.prisma.reportImport.update({
        where: { id: reportImport.id },
        data: {
          status: 'COMPLETED',
          originalHeaders: headers,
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
        message: result.message,
        data: updatedImport,
        headers,
        preview: rows.slice(0, 10),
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
    const extension = extname(reportImport.fileName).toLowerCase();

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
