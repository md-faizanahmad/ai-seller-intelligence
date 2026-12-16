import { Module } from '@nestjs/common';

import { ReportImportsController } from './report-imports.controller.js';
import { ReportImportsService } from './report-imports.service.js';
import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';
import { ReportValidator } from './validators/report.validator.js';
import { AmazonOrdersValidator } from './validators/amazon-orders.validator.js';
import { FlipkartOrdersValidator } from './validators/flipkart-orders.validator.js';
import { FileStorageService } from './storage/file-storage.service.js';
import { NormalizedOrderMapper } from './mappers/normalized-order.mapper.js';
import { AmazonMapper } from './mappers/amazon.mapper.js';
import { FlipkartMapper } from './mappers/flipkart.mapper.js';
import { OrderImportService } from './services/order-import.service.js';

@Module({
  controllers: [ReportImportsController],
  providers: [
    ReportImportsService,
    CsvParser,
    ExcelParser,
    ReportValidator,
    AmazonOrdersValidator,
    FlipkartOrdersValidator,
    FileStorageService,
    NormalizedOrderMapper,
    AmazonMapper,
    FlipkartMapper,
    OrderImportService,
  ],
  exports: [ReportImportsService],
})
export class ReportImportsModule {}
