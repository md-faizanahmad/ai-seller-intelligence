import { apiClient } from '@/lib/api/api-client';
import type {
  AuthProfile,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
} from '../types/auth.types';

const AUTH_ENDPOINTS = {
  register: '/api/auth/register',
  login: '/api/auth/login',
  profile: '/api/auth/profile',
  logout: '/api/auth/logout',
} as const;

export const authService = {
  register(payload: RegisterRequest): Promise<RegisterResponse> {
    return apiClient.post<RegisterResponse>(AUTH_ENDPOINTS.register, payload);
  },

  login(payload: LoginRequest): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>(AUTH_ENDPOINTS.login, payload);
  },

  async getProfile(): Promise<AuthProfile> {
    const response = await fetch(AUTH_ENDPOINTS.profile, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        typeof data === 'object' && data !== null && 'message' in data
          ? String(data.message)
          : 'Unable to retrieve profile';

      throw new Error(message);
    }

    return data as AuthProfile;
  },

  async logout(): Promise<void> {
    const response = await fetch(AUTH_ENDPOINTS.logout, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Unable to log out');
    }
  },
};
