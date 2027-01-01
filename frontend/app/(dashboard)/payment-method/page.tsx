import { PaymentMethod } from '@/features/payment-method/payment-method';

export default function PaymentMethodPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payment Method</h1>
        <p className="text-sm text-muted-foreground">
          View delivered items by COD and Prepaid payment methods.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
        <PaymentMethod period="all" />
      </div>
    </div>
  );
}
