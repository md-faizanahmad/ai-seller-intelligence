import { CustomerLocation } from '@/features/customer-location/customer-location';

export default function CustomerLocationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customer Location</h1>
        <p className="text-sm text-muted-foreground">
          View customer orders by city, state, and country.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
        <CustomerLocation period="30d" variant="detailed" />
      </div>
    </div>
  );
}
