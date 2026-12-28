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
  externalOrderId: string;
  orderDate: Date;
  orderStatus: NormalizedOrderStatus;
  sellerSku: string;
  productName: string | null;
  quantity: number;
  unitPrice: number | null;
}

export interface NormalizedOrderResult {
  rows: NormalizedOrderRow[];
  skippedRows: number;
}

@Injectable()
export class NormalizedOrderMapper {
  private readonly aliases = {
    externalOrderId: [
      'order id',
      'order number',
      'amazon order id',
      'seller order id',
      'merchant order id',
      'sub order no',
    ],
    orderDate: [
      'order date',
      'purchase date',
      'created date',
      'order creation date',
      'date',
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
    unitPrice: ['item price', 'selling price', 'unit price', 'price'],
  };

  mapRows(parsedFile: ParsedFile): NormalizedOrderResult {
    const { headers, rows } = parsedFile;

    const columnIndexes = this.resolveColumns(headers);
    const result: NormalizedOrderRow[] = [];
    let skippedRows = 0;

    for (const row of rows) {
      const externalOrderId = this.getValue(
        row,
        columnIndexes.externalOrderId,
      )?.trim();

      const orderDate = this.parseDate(
        this.getValue(row, columnIndexes.orderDate),
      );

      const sellerSku = this.getValue(row, columnIndexes.sellerSku);

      const quantity = this.parseQuantity(
        this.getValue(row, columnIndexes.quantity),
      );

      if (
        !externalOrderId ||
        !orderDate ||
        sellerSku === undefined ||
        !sellerSku.trim() ||
        quantity === null
      ) {
        skippedRows++;
        continue;
      }

      result.push({
        externalOrderId,
        orderDate,
        orderStatus: this.normalizeStatus(
          this.getValue(row, columnIndexes.orderStatus) ?? '',
        ),
        sellerSku,
        productName: this.parseProductName(
          this.getValue(row, columnIndexes.productName),
        ),
        quantity,
        unitPrice: this.parsePrice(this.getValue(row, columnIndexes.unitPrice)),
      });
    }

    return {
      rows: result,
      skippedRows,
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
      .trim()
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ');
  }

  private getValue(row: string[], index: number): string | undefined {
    return index >= 0 ? row[index] : undefined;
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

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
  }

  parseQuantity(value?: string): number | null {
    if (!value?.trim()) return null;

    const quantity = Number(value);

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
