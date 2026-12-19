// 'use client';

// import { useEffect, type ReactNode } from 'react';
// import { useRouter } from 'next/navigation';
// import { useAuthStore } from '../store/auth.store';

// interface ProtectedRouteProps {
//   children: ReactNode;
// }

// export function ProtectedRoute({ children }: ProtectedRouteProps) {
//   const router = useRouter();

//   const status = useAuthStore((state) => state.status);

//   useEffect(() => {
//     if (status === 'unauthenticated') {
//       router.replace('/login');
//     }
//   }, [status, router]);

//   if (status !== 'authenticated') {
//     return (
//       <div className="flex min-h-screen items-center justify-center">
//         <p className="text-sm text-muted-foreground">
//           Checking authentication...
//         </p>
//       </div>
//     );
//   }

//   return <>{children}</>;
// }

'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/auth.store';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    }
  }, [status, router]);

  return <>{children}</>;
}
