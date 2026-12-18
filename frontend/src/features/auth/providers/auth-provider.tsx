'use client';

import { useEffect, type ReactNode } from 'react';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../store/auth.store';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);

  useEffect(() => {
    let isMounted = true;

    async function initializeAuth() {
      try {
        const profile = await authService.getProfile();

        if (isMounted) {
          setUser(profile);
        }
      } catch {
        if (isMounted) {
          clearUser();
        }
      }
    }

    void initializeAuth();

    return () => {
      isMounted = false;
    };
  }, [setUser, clearUser]);

  return children;
}
