'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  // Boxes,
  // Receipt,
  BarChart3,
  LogOut,
  FileUp,
  RefreshCcw,
  MapPin,
  CreditCard,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { useLogout } from '@/features/auth/hooks/use-logout';
import { useAuthStore } from '@/features/auth/store/auth.store';

const navigation = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Products',
    href: '/products',
    icon: Package,
  },

  {
    label: 'Orders',
    href: '/orders',
    icon: ShoppingCart,
  },
  {
    label: 'Customer Location',
    href: '/customer-location',
    icon: MapPin,
  },
  {
    label: 'Payment Method',
    href: '/payment-method',
    icon: CreditCard,
  },
  {
    label: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
  },

  {
    label: 'Report Imports',
    href: '/imports',
    icon: FileUp,
  },
  {
    label: 'Reset Data',
    href: '/reset-data',
    icon: RefreshCcw,
  },
];

interface DashboardShellProps {
  children: ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();

  return (
    <div className="min-h-screen bg-muted/30">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-background lg:flex">
        <div className="flex h-16 items-center border-b px-6">
          <span className="text-lg font-bold tracking-tight">
            Seller Intelligence
          </span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-4">
          <p className="truncate text-sm font-medium">
            {user?.name || user?.email}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {user?.email}
          </p>

          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="mt-4 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <LogOut className="size-4" />
            {logout.isPending ? 'Signing out...' : 'Sign out'}
          </button>

          {logout.isError && (
            <p className="mt-2 text-xs text-destructive" role="alert">
              {logout.error.message}
            </p>
          )}
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background px-4 sm:px-6">
          <h1 className="text-sm font-semibold">Seller Intelligence</h1>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:block">
              {user?.email}
            </span>

            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50 lg:hidden"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
