import Link from 'next/link';
import { ArrowRight, ChartNoAxesCombined } from 'lucide-react';

interface SiteHeaderProps {
  showAuthActions?: boolean;
}

export function SiteHeader({ showAuthActions = true }: SiteHeaderProps) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ChartNoAxesCombined size={21} />
          </div>

          <span className="text-lg font-bold tracking-tight">
            Seller Intelligence
          </span>
        </Link>

        {showAuthActions && (
          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Get Started
              <ArrowRight size={16} />
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
