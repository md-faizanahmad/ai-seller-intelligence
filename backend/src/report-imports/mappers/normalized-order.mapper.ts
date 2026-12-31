import { Injectable } from '@nestjs/common';
import type { ParsedFile } from '../parsers/parsed-file.interface.js';

export enum NormalizedOrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  RETURN_REQUESTED = 'RETURN_REQUESTED',
  RETURNED = 'RETURNED',
  RTO_INITIATED = 'RTO_INITIATED',
  RTO = 'RTO',
  UNKNOWN = 'UNKNOWN',
}

export interface NormalizedOrderRow {
  externalOrderId: string | null;
  orderDate: Date | null;
  orderStatus: NormalizedOrderStatus;
  sellerSku: string | null;
  productName: string | null;
  quantity: number | null;
  unitPrice: number | null;
}

export interface NormalizedOrderResult {
  rows: NormalizedOrderRow[];
  skippedRows: number;
}

// cvs header names
@Injectable()
export class NormalizedOrderMapper {
  private readonly aliases = {
    externalOrderId: [
      'order id',
      'order number',
      'order no',
      'amazon order id',
      'seller order id',
      'merchant order id',
      'sub order no',
      'item order id',
    ],
    orderDate: [
      'order date',
      'purchase date',
      'created date',
      'order creation date',
      'date',
      'timestamp',
    ],
    orderStatus: [
      'order status',
      'status',
      'shipment status',
      'fulfillment status',
    ],
    sellerSku: [
      'sku',
      'seller sku',
      'merchant sku',
      'seller-sku',
      'product sku',
    ],
    productName: ['product name', 'item name', 'product title', 'title'],
    quantity: ['quantity', 'qty', 'item quantity', 'ordered quantity'],
    unitPrice: [
      'item price',
      'selling price',
      'unit price',
      'price',
      'supplier listed price incl gst commission',
      'supplier discounted price incl gst and commision',
    ],
  };

  mapRows(parsedFile: ParsedFile): NormalizedOrderResult {
    const columnIndexes = this.resolveColumns(parsedFile.headers);

    console.log('Parsed Headers:', parsedFile.headers);

    console.log(
      'Normalized Headers:',
      parsedFile.headers.map((header) => this.normalizeHeader(header)),
    );

    console.log(
      'Price Aliases:',
      this.aliases.unitPrice.map((alias) => this.normalizeHeader(alias)),
    );

    console.log('Resolved Price Index:', columnIndexes.unitPrice);

    console.log('Price column index:', columnIndexes.unitPrice);
    console.log(
      'Price values:',
      parsedFile.rows.slice(0, 5).map((row) => ({
        value: row[columnIndexes.unitPrice],
      })),
    );

    const rows: NormalizedOrderRow[] = parsedFile.rows.map((row) => ({
      externalOrderId: this.parseText(
        this.getValue(row, columnIndexes.externalOrderId),
      ),
      orderDate: this.parseDate(this.getValue(row, columnIndexes.orderDate)),
      orderStatus: this.normalizeStatus(
        this.getValue(row, columnIndexes.orderStatus) ?? '',
      ),
      sellerSku: this.parseText(this.getValue(row, columnIndexes.sellerSku)),
      productName: this.parseText(
        this.getValue(row, columnIndexes.productName),
      ),
      quantity: this.parseQuantity(this.getValue(row, columnIndexes.quantity)),
      unitPrice: this.parsePrice(this.getValue(row, columnIndexes.unitPrice)),
    }));

    return {
      rows,
      skippedRows: 0,
    };
  }

  private resolveColumns(headers: string[]) {
    const normalizedHeaders = headers.map((header) =>
      this.normalizeHeader(header),
    );

    return Object.fromEntries(
      Object.entries(this.aliases).map(([field, aliases]) => [
        field,
        normalizedHeaders.findIndex((header) =>
          aliases.some((alias) => this.normalizeHeader(alias) === header),
        ),
      ]),
    ) as Record<keyof typeof this.aliases, number>;
  }

  private normalizeHeader(value: string): string {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }
  private getValue(row: string[], index: number): string | undefined {
    return index >= 0 ? row[index] : undefined;
  }

  private parseText(value?: string): string | null {
    return value?.trim() || null;
  }

  normalizeStatus(value: string): NormalizedOrderStatus {
    const status = value
      .trim()
      .toUpperCase()
      .replace(/[\s-]+/g, '_');

    const statusMap: Record<string, NormalizedOrderStatus> = {
      PENDING: NormalizedOrderStatus.PENDING,
      UNSHIPPED: NormalizedOrderStatus.PENDING,
      CONFIRMED: NormalizedOrderStatus.CONFIRMED,
      SHIPPED: NormalizedOrderStatus.SHIPPED,
      IN_TRANSIT: NormalizedOrderStatus.SHIPPED,
      DELIVERED: NormalizedOrderStatus.DELIVERED,
      CANCELLED: NormalizedOrderStatus.CANCELLED,
      CANCELED: NormalizedOrderStatus.CANCELLED,
      RETURN_REQUESTED: NormalizedOrderStatus.RETURN_REQUESTED,
      RETURNED: NormalizedOrderStatus.RETURNED,
      RTO_INITIATED: NormalizedOrderStatus.RTO_INITIATED,
      RTO: NormalizedOrderStatus.RTO,
    };

    return statusMap[status] ?? NormalizedOrderStatus.UNKNOWN;
  }

  parseDate(value?: string): Date | null {
    if (!value?.trim()) return null;

    const date = new Date(value.trim());

    return Number.isNaN(date.getTime()) ? null : date;
  }

  parseQuantity(value?: string): number | null {
    if (!value?.trim()) return null;

    const quantity = Number(value.trim());

    return Number.isInteger(quantity) && quantity > 0 ? quantity : null;
  }

  parsePrice(value?: string): number | null {
    if (!value?.trim()) return null;

    const normalized = value.replace(/[,₹\s]/g, '');
    const price = Number(normalized);

    return Number.isFinite(price) && price >= 0 ? price : null;
  }

  parseProductName(value?: string): string | null {
    return value?.trim() || null;
  }
}
