import { ApiError } from '@/lib/api/api-client';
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

async function authRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(endpoint, {
    ...options,
    credentials: 'same-origin',
    cache: 'no-store',
  });

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof data === 'object' && data !== null && 'message' in data
        ? Array.isArray(data.message)
          ? data.message.join(', ')
          : String(data.message)
        : response.statusText || 'Authentication request failed';

    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

export const authService = {
  register(payload: RegisterRequest): Promise<RegisterResponse> {
    return authRequest<RegisterResponse>(AUTH_ENDPOINTS.register, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  login(payload: LoginRequest): Promise<AuthResponse> {
    return authRequest<AuthResponse>(AUTH_ENDPOINTS.login, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  getProfile(): Promise<AuthProfile> {
    return authRequest<AuthProfile>(AUTH_ENDPOINTS.profile, {
      method: 'GET',
    });
  },

  async logout(): Promise<void> {
    await authRequest<{ message: string }>(AUTH_ENDPOINTS.logout, {
      method: 'POST',
    });
  },
};
