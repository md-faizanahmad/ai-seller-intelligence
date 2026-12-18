import { create } from 'zustand';
import type { AuthProfile, AuthUser } from '../types/auth.types';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
}

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: AuthenticatedUser | null;
  status: AuthStatus;
  authRevision: number;
  setUser: (user: AuthUser | AuthProfile) => void;
  clearUser: () => void;
  setLoading: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: 'loading',
  authRevision: 0,

  setUser: (user) =>
    set((state) => ({
      user,
      status: 'authenticated',
      authRevision: state.authRevision + 1,
    })),

  clearUser: () =>
    set((state) => ({
      user: null,
      status: 'unauthenticated',
      authRevision: state.authRevision + 1,
    })),

  setLoading: () =>
    set({
      status: 'loading',
    }),
}));
