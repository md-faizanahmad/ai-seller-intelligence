import { Search } from 'lucide-react';
import type { Marketplace, OrderStatus } from '../services/orders.service';
import { statuses } from '../orders.constants';

interface OrdersFiltersProps {
  search: string;
  marketplace: Marketplace | 'ALL';
  orderStatus: OrderStatus | 'ALL';
  startDate: string;
  endDate: string;
  onSearchChange: (value: string) => void;
  onMarketplaceChange: (value: Marketplace | 'ALL') => void;
  onStatusChange: (value: OrderStatus | 'ALL') => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}

export function OrdersFilters({
  search,
  marketplace,
  orderStatus,
  startDate,
  endDate,
  onSearchChange,
  onMarketplaceChange,
  onStatusChange,
  onStartDateChange,
  onEndDateChange,
}: OrdersFiltersProps) {
  return (
    <>
      {/* Search */}
      <div className="relative w-full sm:max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search order ID on this page..."
          className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
        />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={marketplace}
          onChange={(event) =>
            onMarketplaceChange(event.target.value as Marketplace | 'ALL')
          }
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring"
        >
          <option value="ALL">All Marketplaces</option>
          <option value="AMAZON">Amazon</option>
          <option value="FLIPKART">Flipkart</option>
          <option value="MEESHO">Meesho</option>
        </select>

        <select
          value={orderStatus}
          onChange={(event) =>
            onStatusChange(event.target.value as OrderStatus | 'ALL')
          }
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring"
        >
          <option value="ALL">All Statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.replaceAll('_', ' ')}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={startDate}
          onChange={(event) => onStartDateChange(event.target.value)}
          aria-label="Start date"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring"
        />

        <input
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={(event) => onEndDateChange(event.target.value)}
          aria-label="End date"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring"
        />
      </div>
    </>
  );
}
