export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface RegisterUser extends AuthUser {
  createdAt: string;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
}

export interface RegisterResponse {
  user: RegisterUser;
  accessToken: string;
}

export interface AuthProfile {
  id: string;
  email: string;
}
