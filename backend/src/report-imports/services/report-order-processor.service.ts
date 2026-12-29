import { Injectable } from '@nestjs/common';
import { Marketplace } from '@prisma/client';

import type { ParsedFile } from '../parsers/parsed-file.interface.js';
import { NormalizedOrderMapper } from '../mappers/normalized-order.mapper.js';
import { OrderGroupMapper } from '../mappers/order-group.mapper.js';
import { OrderImportService } from './order-import.service.js';

@Injectable()
export class ReportOrderProcessorService {
  constructor(
    private readonly normalizedOrderMapper: NormalizedOrderMapper,
    private readonly orderGroupMapper: OrderGroupMapper,
    private readonly orderImportService: OrderImportService,
  ) {}

  async process(
    userId: string,
    marketplace: Marketplace,
    parsedFile: ParsedFile,
    reportImportId: string,
  ) {
    const normalizedResult = this.normalizedOrderMapper.mapRows(parsedFile);

    const groupedOrders = this.orderGroupMapper.groupRows(
      normalizedResult.rows,
    );

    const importResult = await this.orderImportService.importOrders({
      userId,
      marketplace,
      orders: groupedOrders,
      reportImportId,
    });

    return {
      message: 'CSV report processed successfully.',
      importResult: {
        ...importResult,
        skippedOrders:
          importResult.skippedOrders + normalizedResult.skippedRows,
        totalRows: parsedFile.rows.length,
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
