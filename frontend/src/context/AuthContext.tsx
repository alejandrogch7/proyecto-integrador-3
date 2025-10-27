import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { login as loginService } from '../services/authService';
import { apiClient } from '../config/api';

// Tipos
interface AuthTokens {
  access: string;
  refresh: string;
}

interface User {
  user_id: number;
  username: string;
  exp: number;
}

interface AuthContextType {
  authTokens: AuthTokens | null;
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean; // ← añadido
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const jwtDecode = (token: string): User | null => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authTokens, setAuthTokens] = useState<AuthTokens | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // ← controla la carga inicial

  // Este efecto se ejecuta SOLO al montar el proveedor
  useEffect(() => {
    const tokens = localStorage.getItem('authTokens');
    if (tokens) {
      try {
        const parsed = JSON.parse(tokens);
        const decodedUser = jwtDecode(parsed.access);
        if (decodedUser) {
          setAuthTokens(parsed);
          setUser(decodedUser);
          // ✅ Configura apiClient ANTES de que los componentes hagan peticiones
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${parsed.access}`;
        }
      } catch (e) {
        console.error('Error al restaurar sesión:', e);
        localStorage.removeItem('authTokens');
      }
    }
    setLoading(false); // ← listo para renderizar la app
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await loginService({ username, password });
      const tokens = response.data;
      setAuthTokens(tokens);
      const decodedUser = jwtDecode(tokens.access);
      setUser(decodedUser);
      localStorage.setItem('authTokens', JSON.stringify(tokens));
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${tokens.access}`;
    } catch (error) {
      console.error('Login error:', error);
      throw new Error('Credenciales inválidas');
    }
  };

  const logout = () => {
    setAuthTokens(null);
    setUser(null);
    localStorage.removeItem('authTokens');
    delete apiClient.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ authTokens, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};