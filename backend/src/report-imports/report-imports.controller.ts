import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'node:path';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CreateReportImportDto } from './dto/create-report-import.dto.js';
import { ReportImportsService } from './report-imports.service.js';
import 'multer';
import type { Request as ExpressRequest } from 'express';

const allowedMimeTypes = new Set([
  'text/csv',
  'application/csv',
  'text/plain',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

const allowedExtensions = new Set(['.csv', '.xls', '.xlsx']);

@Controller('report-imports')
@UseGuards(JwtAuthGuard)
export class ReportImportsController {
  constructor(private readonly reportImportsService: ReportImportsService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1,
      },
      fileFilter: (_req, file, callback) => {
        const extension = extname(file.originalname).toLowerCase();

        if (
          !allowedExtensions.has(extension) ||
          !allowedMimeTypes.has(file.mimetype)
        ) {
          return callback(
            new BadRequestException(
              'Only CSV, XLS, and XLSX files are allowed.',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  // async upload(
  //   @Request() req: ExpressRequest & { user: { id: string } },
  //   @Body() dto: CreateReportImportDto,
  //   @UploadedFile() file?: Express.Multer.File,
  // ) {
  //   if (!file) {
  //     throw new BadRequestException('Please upload a report file.');
  //   }

  //   return this.reportImportsService.create(req.user.id, dto, file);
  // }
  async upload(
    @Request() req: ExpressRequest & { user: { id: string } },
    @Body() dto: CreateReportImportDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    console.log('UPLOAD DEBUG:', {
      userId: req.user?.id,
      marketplace: dto.marketplace,
      reportType: dto.reportType,
    });

    if (!file) {
      throw new BadRequestException('Please upload a report file.');
    }

    return this.reportImportsService.create(req.user.id, dto, file);
  }

  @Get()
  findAll(@Request() req: ExpressRequest & { user: { id: string } }) {
    return this.reportImportsService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(
    @Request() req: ExpressRequest & { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.reportImportsService.findOne(req.user.id, id);
  }

  @Delete(':id')
  remove(
    @Request() req: ExpressRequest & { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.reportImportsService.remove(req.user.id, id);
  }

  @Get(':id/preview')
  findPreview(
    @Request() req: ExpressRequest & { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.reportImportsService.findPreview(req.user.id, id);
  }
}
