import apiClient from '../config/api';

interface LoginCredentials {
  username: string;
  password: string;
}

interface AuthResponse {
  access: string;
  refresh: string;
}

export const login = (credentials: LoginCredentials) => {
  return apiClient.post<AuthResponse>('/api/auth/token/', credentials);
};

// Opcional: renovar token
export const refreshToken = (refresh: string) => {
  return apiClient.post<AuthResponse>('/api/auth/token/refresh/', { refresh });
};