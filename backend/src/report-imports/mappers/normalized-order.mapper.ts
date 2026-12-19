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

export class NormalizedOrderMapper {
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

  parseDate(value: string): Date | null {
    if (!value?.trim()) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
  }

  parseQuantity(value: string): number | null {
    if (!value?.trim()) return null;

    const quantity = Number(value);

    return Number.isInteger(quantity) && quantity > 0 ? quantity : null;
  }

  parsePrice(value: string): number | null {
    if (!value?.trim()) return null;

    const normalized = value.replace(/[,₹\s]/g, '');
    const price = Number(normalized);

    return Number.isFinite(price) && price >= 0 ? price : null;
  }

  parseProductName(value: string): string | null {
    return value?.trim() || null;
  }
}
