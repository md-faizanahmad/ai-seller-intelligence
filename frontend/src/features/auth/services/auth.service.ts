import { apiClient } from '@/lib/api/api-client';
import type {
  AuthProfile,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
} from '../types/auth.types';

const AUTH_ENDPOINTS = {
  register: '/auth/register',
  login: '/auth/login',
  profile: '/auth/profile',
} as const;

export const authService = {
  register(payload: RegisterRequest): Promise<RegisterResponse> {
    return apiClient.post<RegisterResponse>(AUTH_ENDPOINTS.register, payload);
  },

  login(payload: LoginRequest): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>(AUTH_ENDPOINTS.login, payload);
  },

  getProfile(token: string): Promise<AuthProfile> {
    return apiClient.get<AuthProfile>(AUTH_ENDPOINTS.profile, token);
  },
};
