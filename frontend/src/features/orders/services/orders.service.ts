import { apiClient } from '@/lib/api/api-client';

export type Marketplace = 'AMAZON' | 'FLIPKART' | 'MEESHO';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURN_REQUESTED'
  | 'RETURNED'
  | 'RTO_INITIATED';

export interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: string | number;
  marketplaceListing: {
    id: string;
    sellerSku: string;
    marketplace: Marketplace;
  } | null;
}

export interface Order {
  id: string;
  externalOrderId: string;
  marketplace: Marketplace;
  orderStatus: OrderStatus;
  orderDate: string;
  totalAmount: string | number | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrdersPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrdersResponse {
  data: Order[];
  pagination: OrdersPagination;
}

export interface OrdersQuery {
  marketplace?: Marketplace;
  orderStatus?: OrderStatus;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export const getOrders = (
  params: OrdersQuery = {},
): Promise<OrdersResponse> => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();

  return apiClient.get<OrdersResponse>(`/orders${query ? `?${query}` : ''}`);
};

export const getOrderById = (id: string): Promise<Order> => {
  return apiClient.get<Order>(`/orders/${id}`);
};

export const updateOrder = (
  id: string,
  payload: Partial<Pick<Order, 'orderStatus' | 'orderDate' | 'totalAmount'>>,
): Promise<Order> => {
  return apiClient.patch<Order>(`/orders/${id}`, payload);
};

export const deleteOrder = (id: string) => {
  return apiClient.delete<{ message: string }>(`/orders/${id}`);
};
