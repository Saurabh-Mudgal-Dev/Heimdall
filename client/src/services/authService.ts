import api from './api';
import type { ApiResponse, User } from '../types';

export interface AuthPayload {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: string;
  badgeNumber?: string;
  department?: string;
}

export const loginApi = (email: string, password: string) =>
  api.post<ApiResponse<AuthPayload>>('/auth/login', { email, password });

export const registerApi = (data: RegisterPayload) =>
  api.post<ApiResponse<AuthPayload>>('/auth/register', data);

export const refreshApi = (refreshToken: string) =>
  api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh', { refreshToken });

export const logoutApi = () => api.post<ApiResponse<null>>('/auth/logout');
