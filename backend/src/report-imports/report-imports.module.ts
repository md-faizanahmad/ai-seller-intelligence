import { Module } from '@nestjs/common';

import { ReportImportsController } from './report-imports.controller.js';
import { ReportImportsService } from './report-imports.service.js';
import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';

@Module({
  controllers: [ReportImportsController],
  providers: [ReportImportsService, CsvParser, ExcelParser],
  exports: [ReportImportsService],
})
export class ReportImportsModule {}
