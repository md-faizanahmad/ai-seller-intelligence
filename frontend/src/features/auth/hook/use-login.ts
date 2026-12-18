'use client';

import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../store/auth.store';
import type { AuthResponse, LoginRequest } from '../types/auth.types';

export function useLogin() {
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation<AuthResponse, Error, LoginRequest>({
    mutationFn: authService.login,

    onSuccess: (response) => {
      setUser(response.user);
    },
  });
}
