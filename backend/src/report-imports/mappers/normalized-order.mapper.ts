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

  // Customer location
  customerCity: string | null;
  customerState: string | null;
  customerPostalCode: string | null;
  customerCountry: string | null;

  // Payment
  paymentMethod: string | null;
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
      // Generic
      'order id',
      'order number',
      'order no',
      'order reference',
      'order reference id',
      'external order id',
      'sales order id',

      // Amazon
      'amazon order id',
      'amazon order number',
      'amazon-order-id',
      'amazon order item id',

      // Flipkart
      'seller order id',
      'seller order item id',
      'order item id',
      'order item id (order id)',
      'sub order no',
      'sub order id',
      'shipment id',

      // Meesho
      'merchant order id',
      'supplier order id',
      'supplier order number',
      'customer order id',
      'item order id',
    ],

    orderDate: [
      // Generic
      'order date',
      'order time',
      'order timestamp',
      'purchase date',
      'purchase time',
      'created date',
      'creation date',
      'order creation date',
      'order placed date',
      'order placed at',
      'date',
      'timestamp',

      // Amazon
      'purchase-date',
      'payments date',

      // Flipkart
      'approved date',
      'dispatch date',
      'dispatch by date',

      // Meesho
      'order created at',
      'order date time',
    ],

    orderStatus: [
      // Generic
      'order status',
      'orderStatus',
      'order_status',
      'status',
      'current status',
      'latest status',
      'shipment status',
      'shipping status',
      'fulfillment status',
      'fulfilment status',
      'delivery status',

      // Amazon
      'item status',
      'order item status',

      // Flipkart
      'dispatch status',
      'shipment state',

      // Meesho
      'sub order status',
      'supplier order status',
    ],

    sellerSku: [
      // Generic
      'sku',
      'seller sku',
      'seller_sku',
      'merchant sku',
      'product sku',
      'product code',
      'seller product code',
      'listing sku',

      // Amazon
      'seller-sku',
      'asin sku',

      // Flipkart
      'fsn',
      'sku id',
      'seller sku id',

      // Meesho
      'supplier sku',
      'supplier product sku',
      'catalog id',
      'variation sku',
    ],

    productName: [
      // Generic
      'product name',
      'item name',
      'product title',
      'title',
      'item title',
      'listing title',
      'product description',
      'item description',

      // Amazon
      'product-name',
      'item-description',

      // Flipkart
      'product',
      'product title',
      'listing name',

      // Meesho
      'product name',
      'catalog name',
      'variation name',
    ],

    quantity: [
      // Generic
      'quantity',
      'qty',
      'item quantity',
      'ordered quantity',
      'order quantity',
      'units',
      'number of units',
      'item count',

      // Marketplace variations
      'quantity ordered',
      'quantity shipped',
      'quantity purchased',
      'units ordered',
    ],

    // Location
    customerCity: ['ship-city', 'ship_city', 'ship city', 'customer city'],
    customerState: ['ship-state', 'ship_state', 'ship state', 'customer state'],
    customerPostalCode: [
      'ship-postal-code',
      'ship_pincode',
      'ship pincode',
      'customer pincode',
    ],
    customerCountry: [
      'ship-country',
      'ship_country',
      'ship country',
      'customer country',
    ],

    paymentMethod: [
      // Generic
      'payment method',
      'payment_method',
      'payment-method',
      'payment type',
      'payment_type',
      'payment mode',
      'payment_mode',
      'payment option',
      'payment type name',
      'mode of payment',
      'transaction type',
      'transaction mode',

      // COD variations
      'cod',
      'cash on delivery',
      'cash on delivery flag',
      'cash on delivery status',
      'pay on delivery',
      'payment on delivery',
      'collect on delivery',
      'cash payment',

      // Prepaid / Online variations
      'prepaid',
      'prepaid status',
      'online payment',
      'online payment method',
      'online transaction',
      'digital payment',
      'upi',
      'credit card',
      'debit card',
      'net banking',
      'internet banking',
      'wallet',
      'card payment',
      'bank transfer',
    ],

    unitPrice: [
      // Generic
      'item price',
      'selling price',
      'unit price',
      'price',
      'item amount',
      'product price',
      'sale price',
      'selling amount',
      'unit amount',
      'total item price',

      // Amazon
      'item-price',
      'item price amount',

      // Flipkart
      'selling price per unit',
      'customer price',
      'final price',

      // Meesho
      'supplier listed price incl gst commission',
      'supplier discounted price incl gst and commision',
      'supplier listed price',
      'supplier discounted price',
      'supplier price',
    ],
  };

  private normalizePaymentMethod(value?: string): string | null {
    if (!value?.trim()) return null;

    const normalized = value
      .trim()
      .toLowerCase()
      .replace(/[\s_-]+/g, ' ');

    const prepaidMethods = [
      'prepaid',
      'online',
      'online payment',
      'digital payment',
      'upi',
      'credit card',
      'debit card',
      'net banking',
      'internet banking',
      'wallet',
      'card payment',
      'bank transfer',
    ];

    const codMethods = [
      'cod',
      'cash on delivery',
      'pay on delivery',
      'payment on delivery',
      'collect on delivery',
      'cash payment',
    ];

    if (prepaidMethods.includes(normalized)) return 'PREPAID';
    if (codMethods.includes(normalized)) return 'COD';

    return value.trim();
  }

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

      // Customer location
      customerCity: this.parseText(
        this.getValue(row, columnIndexes.customerCity),
      ),

      customerState: this.parseText(
        this.getValue(row, columnIndexes.customerState),
      ),

      customerPostalCode: this.parseText(
        this.getValue(row, columnIndexes.customerPostalCode),
      ),

      customerCountry: this.parseText(
        this.getValue(row, columnIndexes.customerCountry),
      ),

      // Payment method
      paymentMethod: this.normalizePaymentMethod(
        this.getValue(row, columnIndexes.paymentMethod),
      ),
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
