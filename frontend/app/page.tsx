import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  ChartNoAxesCombined,
  Package,
  ShoppingCart,
} from 'lucide-react';

const features = [
  {
    icon: BarChart3,
    title: 'Business Analytics',
    description:
      'Monitor revenue, expenses, profit, and business performance from one dashboard.',
  },
  {
    icon: Package,
    title: 'Product Management',
    description:
      'Organize your products, SKUs, inventory, and marketplace listings.',
  },
  {
    icon: ShoppingCart,
    title: 'Order Management',
    description:
      'Track orders and understand sales performance across marketplaces.',
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ChartNoAxesCombined size={21} />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Seller Intelligence
            </span>
          </Link>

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
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-24 text-center sm:py-32">
        <div className="mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border bg-muted/50 px-4 py-2 text-sm font-medium text-muted-foreground">
            <span className="size-2 rounded-full bg-green-500" />
            Your business, one intelligent platform
          </span>

          <h1 className="mt-8 text-4xl font-bold tracking-tight sm:text-6xl">
            Manage smarter.
            <span className="block text-primary">Sell with intelligence.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            Seller Intelligence helps you manage products, track orders, monitor
            inventory, and understand your business performance across multiple
            marketplaces.
          </p>

          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-7 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Create Account
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg border px-7 py-3 font-semibold transition-colors hover:bg-muted"
            >
              Login to Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-12 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Everything you need to manage your business
          </h2>
          <p className="mt-3 text-muted-foreground">
            One platform for your everyday seller operations.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl border bg-card p-7 transition-shadow hover:shadow-md"
              >
                <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon size={24} />
                </div>

                <h3 className="text-lg font-semibold">{feature.title}</h3>

                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-7 text-sm text-muted-foreground sm:flex-row">
          <span className="font-semibold text-foreground">
            Seller Intelligence
          </span>
          <span>Manage your business with better insights.</span>
        </div>
      </footer>
    </main>
  );
}
