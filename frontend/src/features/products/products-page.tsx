'use client';

import { useMemo, useState } from 'react';
import {
  ProductHeader,
  type MarketplaceFilter,
} from './components/product-header';
import { ProductList } from './components/product-list';
import type { Product } from './services/products.service';
import { useProducts } from './hook/useProduct';

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [marketplace, setMarketplace] = useState<MarketplaceFilter>('ALL');
  const [page, setPage] = useState(1);

  const { data: products = [], isLoading, isError } = useProducts();

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product: Product) => {
      const matchesSearch =
        !query ||
        product.name?.toLowerCase().includes(query) ||
        product.sourceSellerSku?.toLowerCase().includes(query) ||
        product.skus?.some((sku) =>
          sku.skuCode.toLowerCase().includes(query),
        ) ||
        product.orderItems?.some((item) =>
          item.sellerSku?.toLowerCase().includes(query),
        );

      const matchesMarketplace =
        marketplace === 'ALL' || product.sourceMarketplace === marketplace;

      return matchesSearch && matchesMarketplace;
    });
  }, [products, search, marketplace]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleMarketplaceChange = (value: MarketplaceFilter) => {
    setMarketplace(value);
    setPage(1);
  };

  return (
    <div className="w-full space-y-6">
      <ProductHeader
        search={search}
        marketplace={marketplace}
        totalProducts={filteredProducts.length}
        onSearchChange={handleSearchChange}
        onMarketplaceChange={handleMarketplaceChange}
      />

      <ProductList
        products={filteredProducts}
        isLoading={isLoading}
        isError={isError}
        search={search}
        page={page}
        onPageChange={setPage}
      />
    </div>
  );
}
