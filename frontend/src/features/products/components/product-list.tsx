'use client';

import { Package, Search, ShoppingBag } from 'lucide-react';
import type { Product } from '../services/products.service';
import { Pagination } from '@/components/ui/pagination';

const PAGE_SIZE = 10;

const marketplaceStyles = {
  AMAZON: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  FLIPKART: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  MEESHO: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
};

interface ProductListProps {
  products: Product[];
  isLoading: boolean;
  isError: boolean;
  search: string;
  page: number;
  onPageChange: (page: number) => void;
}

function getProductSkus(product: Product): string[] {
  const skus = new Set<string>();

  if (product.sourceSellerSku?.trim()) {
    skus.add(product.sourceSellerSku.trim());
  }

  product.skus?.forEach((sku) => {
    if (sku.skuCode?.trim()) {
      skus.add(sku.skuCode.trim());
    }
  });

  product.orderItems?.forEach((item) => {
    if (item.sellerSku?.trim()) {
      skus.add(item.sellerSku.trim());
    }
  });

  return Array.from(skus);
}

export function ProductList({
  products,
  isLoading,
  isError,
  search,
  page,
  onPageChange,
}: ProductListProps) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">
        Loading products...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-destructive/30 p-8 text-center">
        <p className="text-sm font-medium text-destructive">
          Failed to load products.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Please try again.</p>
      </div>
    );
  }

  const totalPages = Math.ceil(products.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedProducts = products.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {paginatedProducts.length > 0 ? (
          <div className="divide-y divide-border">
            {paginatedProducts.map((product) => {
              const productSkus = getProductSkus(product);

              return (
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

                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {productSkus.length > 0 ? (
                        productSkus.map((sku) => (
                          <span
                            key={sku}
                            className="text-xs text-muted-foreground"
                          >
                            SKU: {sku}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          SKU: Not available
                        </span>
                      )}
                    </div>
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
                      {new Date(product.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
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

      {products.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={products.length}
          pageSize={PAGE_SIZE}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
