'use client';

import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../store/auth.store';

export function useLogout() {
  const clearUser = useAuthStore((state) => state.clearUser);

  return useMutation<void, Error, void>({
    mutationFn: authService.logout,

    onSuccess: () => {
      clearUser();
      window.location.replace('/login');
    },
  });
}
