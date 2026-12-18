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
  setUser: (user: AuthUser | AuthProfile) => void;
  clearUser: () => void;
  setLoading: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: 'loading',

  setUser: (user) =>
    set({
      user,
      status: 'authenticated',
    }),

  clearUser: () =>
    set({
      user: null,
      status: 'unauthenticated',
    }),

  setLoading: () =>
    set({
      status: 'loading',
    }),
}));
