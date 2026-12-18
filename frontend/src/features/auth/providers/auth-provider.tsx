'use client';

import { useEffect, type ReactNode } from 'react';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../store/auth.store';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  useEffect(() => {
    let isMounted = true;

    async function initializeAuth() {
      const initialRevision = useAuthStore.getState().authRevision;

      try {
        const profile = await authService.getProfile();

        if (!isMounted) return;

        const currentState = useAuthStore.getState();

        if (
          currentState.authRevision !== initialRevision ||
          currentState.status !== 'loading'
        ) {
          return;
        }

        currentState.setUser(profile);
      } catch {
        if (!isMounted) return;

        const currentState = useAuthStore.getState();

        if (
          currentState.authRevision !== initialRevision ||
          currentState.status !== 'loading'
        ) {
          return;
        }

        currentState.clearUser();
      }
    }

    void initializeAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  return children;
}
