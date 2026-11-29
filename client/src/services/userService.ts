import api from './api';
import type { ApiResponse, PaginatedResponse, Role, User } from '../types';

export interface UserQueryParams {
  role?: string;
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  role?: Role | string;
  department?: string;
  badgeNumber?: string;
  clearanceLevel?: number;
  isActive?: boolean;
}

export const getProfile = () => api.get<ApiResponse<User>>('/users/profile');

export const updateProfile = (data: { name?: string; email?: string }) =>
  api.put<ApiResponse<User>>('/users/profile', data);

export const getUsers = (params?: UserQueryParams) =>
  api.get<PaginatedResponse<User[]>>('/users', { params });

export const getUserById = (id: string) =>
  api.get<ApiResponse<User>>(`/users/${id}`);

export const updateUser = (id: string, data: UpdateUserPayload) =>
  api.put<ApiResponse<User>>(`/users/${id}`, data);

export const deleteUser = (id: string) =>
  api.delete<ApiResponse<User>>(`/users/${id}`);
