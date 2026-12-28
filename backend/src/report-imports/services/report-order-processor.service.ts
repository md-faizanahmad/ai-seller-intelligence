import { Injectable } from '@nestjs/common';
import { Marketplace } from '@prisma/client';

import type { ParsedFile } from '../parsers/parsed-file.interface.js';
import { ReportValidator } from '../validators/report.validator.js';
import { NormalizedOrderMapper } from '../mappers/normalized-order.mapper.js';
import { OrderGroupMapper } from '../mappers/order-group.mapper.js';
import { OrderImportService } from './order-import.service.js';

@Injectable()
export class ReportOrderProcessorService {
  constructor(
    private readonly reportValidator: ReportValidator,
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
    this.reportValidator.validate(parsedFile);

    const { rows: normalizedRows, skippedRows } =
      this.normalizedOrderMapper.mapRows(parsedFile);

    if (normalizedRows.length === 0) {
      return {
        message: 'No valid order rows found in the uploaded report.',
        importResult: {
          importedOrders: 0,
          skippedOrders: 0,
        },
      };
    }

    const groupedOrders = this.orderGroupMapper.groupRows(normalizedRows);

    const importResult = await this.orderImportService.importOrders({
      userId,
      reportImportId,
      marketplace,
      orders: groupedOrders,
    });

    return {
      message: 'Orders processed successfully.',
      importResult: {
        ...importResult,
        skippedOrders: (importResult.skippedOrders ?? 0) + skippedRows,
      },
    };
  }
}
