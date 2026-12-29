import { Injectable } from '@nestjs/common';
import { Marketplace } from '@prisma/client';

import type { ParsedFile } from '../parsers/parsed-file.interface.js';

@Injectable()
export class ReportOrderProcessorService {
  async process(
    userId: string,
    marketplace: Marketplace,
    parsedFile: ParsedFile,
    reportImportId: string,
  ) {
    const totalRows = parsedFile.rows.length;

    return {
      message: 'CSV data parsed successfully.',
      importResult: {
        importedOrders: totalRows,
        skippedOrders: 0,
        totalRows,
      },
      rawData: {
        reportImportId,
        marketplace,
        headers: parsedFile.headers,
        rows: parsedFile.rows,
      },
    };
  }
}
