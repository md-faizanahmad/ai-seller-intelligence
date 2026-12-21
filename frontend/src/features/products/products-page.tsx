'use client';

import { useMemo, useState } from 'react';
import { Search, Package, ShoppingBag } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getProducts } from './services/products.service';
import { Pagination } from '@/components/ui/pagination';

const PAGE_SIZE = 10;

type Marketplace = 'AMAZON' | 'FLIPKART' | 'MEESHO' | null;

interface Product {
  id: string;
  name: string | null;
  description: string | null;
  sourceMarketplace: Marketplace;
  sourceSellerSku: string | null;
  createdAt: string;
  updatedAt: string;
  skus: {
    id: string;
    skuCode: string;
    costPrice: string | number;
  }[];
}

const marketplaceStyles: Record<string, string> = {
  AMAZON: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  FLIPKART: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  MEESHO: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
};

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const {
    data: products = [],
    isLoading,
    isError,
  } = useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: getProducts,
  });

  // Search products
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return products;

    return products.filter(
      (product) =>
        product.name?.toLowerCase().includes(query) ||
        product.sourceSellerSku?.toLowerCase().includes(query),
    );
  }, [products, search]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);

  const paginatedProducts = useMemo(() => {
    const startIndex = (page - 1) * PAGE_SIZE;

    return filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredProducts, page]);

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
        <p className="text-sm text-muted-foreground">
          All products discovered from your marketplace orders.
        </p>
      </div>

      {/* Search */}
      <div className="relative w-full sm:max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search products or SKU..."
          className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
        />
      </div>

      {/* Product count */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">All Products</h2>
        <span className="text-sm text-muted-foreground">
          {filteredProducts.length} products
        </span>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">
          Loading products...
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="rounded-xl border border-destructive/30 p-8 text-center">
          <p className="text-sm font-medium text-destructive">
            Failed to load products.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Please try again.
          </p>
        </div>
      )}

      {/* Product list */}
      {!isLoading && !isError && (
        <>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {paginatedProducts.length > 0 ? (
              <div className="divide-y divide-border">
                {paginatedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 px-4 py-4 transition-colors hover:bg-muted/30 sm:px-5"
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50">
                      <Package className="size-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="truncate text-sm font-medium">
                        {product.name || 'Unnamed Product'}
                      </p>

                      <p className="truncate text-xs text-muted-foreground">
                        SKU: {product.sourceSellerSku || 'Not available'}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      {product.sourceMarketplace ? (
                        <span
                          className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${
                            marketplaceStyles[product.sourceMarketplace]
                          }`}
                        >
                          {product.sourceMarketplace}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Unknown marketplace
                        </span>
                      )}

                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(product.createdAt).toLocaleDateString(
                          'en-IN',
                          {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          },
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
                  {search ? (
                    <Search className="size-5 text-muted-foreground" />
                  ) : (
                    <ShoppingBag className="size-5 text-muted-foreground" />
                  )}
                </div>

                <h3 className="text-sm font-semibold">
                  {search ? 'No products found' : 'No products yet'}
                </h3>

                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  {search
                    ? 'Try another product name or SKU.'
                    : 'Products will appear here after importing marketplace order reports.'}
                </p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {filteredProducts.length > 0 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={filteredProducts.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
