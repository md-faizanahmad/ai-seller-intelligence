import type { ReactNode } from 'react';
import { ProtectedRoute } from '@/features/auth/components/protected-route';

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
