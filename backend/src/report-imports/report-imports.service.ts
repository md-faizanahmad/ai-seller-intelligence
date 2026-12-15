import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReportImportDto } from './dto/create-report-import.dto.js';

@Injectable()
export class ReportImportsService {
  constructor(private readonly prisma: PrismaService) {}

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

    try {
      await writeFile(filePath, file.buffer, { flag: 'wx' });

      const reportImport = await this.prisma.reportImport.create({
        data: {
          userId,
          marketplace: dto.marketplace,
          reportType: dto.reportType?.trim(),
          fileName: file.originalname,
          storageKey,
          status: 'PENDING',
        },
        select: {
          id: true,
          marketplace: true,
          reportType: true,
          fileName: true,
          storageKey: true,
          status: true,
          createdAt: true,
        },
      });

      return {
        message: 'Report uploaded successfully.',
        data: reportImport,
      };
    } catch {
      try {
        await unlink(filePath);
      } catch {
        // File may not have been created.
      }

      throw new InternalServerErrorException(
        'Unable to save the uploaded report.',
      );
    }
  }
}
