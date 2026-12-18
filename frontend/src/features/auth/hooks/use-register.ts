'use client';

import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../store/auth.store';
import type { RegisterRequest, RegisterResponse } from '../types/auth.types';

export function useRegister() {
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation<RegisterResponse, Error, RegisterRequest>({
    mutationFn: authService.register,

    onSuccess: (response) => {
      setUser(response.user);
    },
  });
}
