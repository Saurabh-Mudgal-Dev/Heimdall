import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import api from '../services/api';
import { loginApi, logoutApi, registerApi } from '../services/authService';
import type { RegisterPayload } from '../services/authService';
import type { ApiResponse, User } from '../types';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<User | null>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const storeSession = (payload: { user: User; accessToken: string; refreshToken: string }) => {
    localStorage.setItem('accessToken', payload.accessToken);
    localStorage.setItem('refreshToken', payload.refreshToken);
    setUser(payload.user);
    return payload.user;
  };

  const refreshProfile = useCallback(async () => {
    const { data } = await api.get<ApiResponse<User>>('/users/profile');
    setUser(data.data);
    return data.data;
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }

    refreshProfile()
      .catch(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [refreshProfile]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await loginApi(email, password);
    return storeSession(data.data);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const { data } = await registerApi(payload);
    return storeSession(data.data);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // session is cleared regardless of the server response
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
      window.location.href = '/login';
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [user, loading, login, register, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
