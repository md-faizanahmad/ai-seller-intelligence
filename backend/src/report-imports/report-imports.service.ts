import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReportImportDto } from './dto/create-report-import.dto.js';
import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';
import { ReportValidator } from './validators/report.validator.js';
import { AmazonOrdersValidator } from './validators/amazon-orders.validator.js';
import { FlipkartOrdersValidator } from './validators/flipkart-orders.validator.js';

@Injectable()
export class ReportImportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly csvParser: CsvParser,
    private readonly excelParser: ExcelParser,
    private readonly reportValidator: ReportValidator,
    private readonly amazonOrdersValidator: AmazonOrdersValidator,
    private readonly flipkartOrdersValidator: FlipkartOrdersValidator,
  ) {}

  async create(
    userId: string,
    dto: CreateReportImportDto,
    file: Express.Multer.File,
  ) {
    const extension = extname(file.originalname).toLowerCase();

    const storedFileName = `${randomUUID()}${extension}`;
    const uploadDirectory = join(process.cwd(), 'uploads', 'reports');
    const filePath = join(uploadDirectory, storedFileName);
    const storageKey = `reports/${storedFileName}`;

    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(filePath, file.buffer, { flag: 'wx' });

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
      await unlink(filePath).catch(() => undefined);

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

      if (marketplace === 'AMAZON' && reportType === 'ORDERS') {
        this.amazonOrdersValidator.validate(headers);
      }

      if (marketplace === 'FLIPKART' && reportType === 'ORDERS') {
        this.flipkartOrdersValidator.validate(headers);
      }

      const updatedImport = await this.prisma.reportImport.update({
        where: { id: reportImport.id },
        data: {
          status: 'COMPLETED',
          totalRows: rows.length,
          processedRows: 0,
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
        message: 'Report uploaded and validated successfully.',
        data: updatedImport,
        headers,
        preview: rows.slice(0, 10),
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

    if (reportImport.storageKey) {
      const filePath = join(process.cwd(), 'uploads', reportImport.storageKey);

      await unlink(filePath).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== 'ENOENT') {
          throw error;
        }
      });
    }

    await this.prisma.reportImport.delete({
      where: { id },
    });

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

    const filePath = join(process.cwd(), 'uploads', reportImport.storageKey);

    let buffer: Buffer;

    try {
      buffer = await readFile(filePath);
    } catch {
      throw new NotFoundException('Uploaded report file is unavailable.');
    }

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
