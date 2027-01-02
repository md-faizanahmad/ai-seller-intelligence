import { apiClient } from '@/lib/api/api-client';

export interface ProductSKU {
  id: string;
  skuCode: string;
  costPrice: string | number;
}

export interface ProductOrderItem {
  sellerSku: string | null;
}

export interface Product {
  id: string;
  name: string | null;
  description: string | null;
  sourceMarketplace: 'AMAZON' | 'FLIPKART' | 'MEESHO' | null;
  sourceSellerSku: string | null;
  createdAt: string;
  updatedAt: string;
  skus: ProductSKU[];
  orderItems: ProductOrderItem[];
}

export const getProducts = (): Promise<Product[]> => {
  return apiClient.get<Product[]>('/products');
};

export const getProductById = (id: string): Promise<Product> => {
  return apiClient.get<Product>(`/products/${id}`);
};
