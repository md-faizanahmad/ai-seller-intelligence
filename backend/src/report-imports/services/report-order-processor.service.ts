import { BadRequestException, Injectable } from '@nestjs/common';
import { Marketplace } from '@prisma/client';

import { AmazonOrdersValidator } from '../validators/amazon-orders.validator.js';
import { FlipkartOrdersValidator } from '../validators/flipkart-orders.validator.js';
import { MeeshoOrdersValidator } from '../validators/meesho-orders.validator.js';

import { AmazonMapper } from '../mappers/amazon.mapper.js';
import { FlipkartMapper } from '../mappers/flipkart.mapper.js';
import { MeeshoMapper } from '../mappers/meesho.mapper.js';
import { OrderGroupMapper } from '../mappers/order-group.mapper.js';
import { OrderImportService } from './order-import.service.js';

@Injectable()
export class ReportOrderProcessorService {
  constructor(
    private readonly amazonValidator: AmazonOrdersValidator,
    private readonly flipkartValidator: FlipkartOrdersValidator,
    private readonly meeshoValidator: MeeshoOrdersValidator,

    private readonly amazonMapper: AmazonMapper,
    private readonly flipkartMapper: FlipkartMapper,
    private readonly meeshoMapper: MeeshoMapper,

    private readonly orderGroupMapper: OrderGroupMapper,
    private readonly orderImportService: OrderImportService,
  ) {}

  // Validate, normalize, group, and import marketplace order rows.
  async process(
    userId: string,
    marketplace: Marketplace,
    rows: Record<string, string>[],
    headers: string[],
    reportImportId: string,
  ) {
    let normalizedRows;
    let successMessage: string;

    switch (marketplace) {
      case Marketplace.AMAZON:
        this.amazonValidator.validate(headers);
        normalizedRows = this.amazonMapper.mapRows(rows);
        successMessage = 'Amazon orders processed successfully.';
        break;

      case Marketplace.FLIPKART:
        this.flipkartValidator.validate(headers);
        normalizedRows = this.flipkartMapper.mapRows(rows);
        successMessage = 'Flipkart orders processed successfully.';
        break;

      case Marketplace.MEESHO:
        this.meeshoValidator.validate(headers);
        normalizedRows = this.meeshoMapper.mapRows(rows);
        successMessage = 'Meesho orders processed successfully.';
        break;

      default:
        throw new BadRequestException(
          `Order reports are not supported for marketplace "${marketplace}".`,
        );
    }

    const groupedOrders = this.orderGroupMapper.groupRows(normalizedRows);

    const importResult = await this.orderImportService.importOrders({
      userId,
      reportImportId,
      marketplace,
      orders: groupedOrders,
    });

    return {
      message: successMessage,
      importResult,
    };
  }
}
