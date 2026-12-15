import { Module } from '@nestjs/common';
import { ReportImportsController } from './report-imports.controller.js';
import { ReportImportsService } from './report-imports.service.js';

@Module({
  controllers: [ReportImportsController],
  providers: [ReportImportsService],
  exports: [ReportImportsService],
})
export class ReportImportsModule {}
