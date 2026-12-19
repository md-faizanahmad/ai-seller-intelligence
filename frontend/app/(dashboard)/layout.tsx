import type { ReactNode } from 'react';

import { ProtectedRoute } from '@/features/auth/components/protected-route';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';

interface DashboardLayoutProps {
  children: ReactNode;
}
// export const instant = false;
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <ProtectedRoute>
      <DashboardShell>{children}</DashboardShell>
    </ProtectedRoute>
  );
}
