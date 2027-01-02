'use client';

import { Search } from 'lucide-react';
export type MarketplaceFilter = 'ALL' | 'AMAZON' | 'FLIPKART' | 'MEESHO';

interface ProductHeaderProps {
  search: string;
  marketplace: MarketplaceFilter;
  totalProducts: number;
  onSearchChange: (value: string) => void;
  onMarketplaceChange: (value: MarketplaceFilter) => void;
}

export function ProductHeader({
  search,
  marketplace,
  totalProducts,
  onSearchChange,
  onMarketplaceChange,
}: ProductHeaderProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
        <p className="text-sm text-muted-foreground">
          All products discovered from your marketplace orders.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search products or SKU..."
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          />
        </div>

        <select
          value={marketplace}
          onChange={(event) =>
            onMarketplaceChange(event.target.value as MarketplaceFilter)
          }
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          aria-label="Filter products by marketplace"
        >
          <option value="ALL">All Marketplaces</option>
          <option value="AMAZON">Amazon</option>
          <option value="FLIPKART">Flipkart</option>
          <option value="MEESHO">Meesho</option>
        </select>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">All Products</h2>
        <span className="text-sm text-muted-foreground">
          {totalProducts} products
        </span>
      </div>
    </div>
  );
}
