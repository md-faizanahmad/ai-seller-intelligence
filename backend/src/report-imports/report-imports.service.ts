import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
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
import { FileStorageService } from './storage/file-storage.service.js';

import { AmazonMapper } from './mappers/amazon.mapper.js';
import { FlipkartMapper } from './mappers/flipkart.mapper.js';
import { OrderGroupMapper } from './mappers/order-group.mapper.js';
import { OrderImportService } from './services/order-import.service.js';

@Injectable()
export class ReportImportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly csvParser: CsvParser,
    private readonly excelParser: ExcelParser,
    private readonly reportValidator: ReportValidator,
    private readonly amazonOrdersValidator: AmazonOrdersValidator,
    private readonly flipkartOrdersValidator: FlipkartOrdersValidator,
    private readonly fileStorage: FileStorageService,
    private readonly amazonMapper: AmazonMapper,
    private readonly flipkartMapper: FlipkartMapper,
    private readonly orderGroupMapper: OrderGroupMapper,
    private readonly orderImportService: OrderImportService,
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
          reportType: dto.reportType?.trim(),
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
          : this.excelParser.parseFile(file.buffer);

      const headers = this.reportValidator.validateHeaders(rows);

      const marketplace = dto.marketplace;
      const reportType = dto.reportType?.trim().toUpperCase();

      let importResult: { importedItems: number } | null = null;

      if (marketplace === Marketplace.AMAZON && reportType === 'ORDERS') {
        this.amazonOrdersValidator.validate(headers);

        const normalizedRows = this.amazonMapper.mapRows(rows);
        const groupedOrders = this.orderGroupMapper.groupRows(normalizedRows);

        importResult = await this.orderImportService.importOrders({
          userId,
          marketplace,
          orders: groupedOrders,
        });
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
      }

      const updatedImport = await this.prisma.reportImport.update({
        where: { id: reportImport.id },
        data: {
          status: 'COMPLETED',
          totalRows: rows.length,
          processedRows: importResult?.importedItems ?? 0,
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
        message: importResult
          ? 'Report uploaded and orders processed successfully.'
          : 'Report uploaded and validated successfully.',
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
        errorMessage: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(userId: string, id: string) {
    const reportImport = await this.prisma.reportImport.findFirst({
      where: {
        id,
        userId,
      },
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

  async remove(userId: string, id: string) {
    const reportImport = await this.prisma.reportImport.findFirst({
      where: {
        id,
        userId,
      },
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
