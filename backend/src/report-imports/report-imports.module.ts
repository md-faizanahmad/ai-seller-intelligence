import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ReportImportsController } from './report-imports.controller.js';
import { ReportImportsService } from './report-imports.service.js';
import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';
import { FileStorageService } from './storage/file-storage.service.js';
import { ReportValidator } from './validators/report.validator.js';
import { NormalizedOrderMapper } from './mappers/normalized-order.mapper.js';
import { OrderGroupMapper } from './mappers/order-group.mapper.js';
import { OrderImportService } from './services/order-import.service.js';
import { ReportOrderProcessorService } from './services/report-order-processor.service.js';
import { OrderImportProductService } from './services/order-import-product.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [ReportImportsController],
  providers: [
    ReportImportsService,

    // Import services
    OrderImportService,
    OrderImportProductService,
    ReportOrderProcessorService,

    // Validation
    ReportValidator,

    // Parsers
    CsvParser,
    ExcelParser,

    // Order mappers
    NormalizedOrderMapper,
    OrderGroupMapper,

    // Storage
    FileStorageService,
  ],
  exports: [ReportImportsService],
})
export class ReportImportsModule {}
