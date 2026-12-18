import { SiteHeader } from '@/components/layout/site-header';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader showAuthActions={false} />
      <main>{children}</main>
    </div>
  );
}
