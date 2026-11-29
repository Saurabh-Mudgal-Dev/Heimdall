import api from './api';
import type { ApiResponse, Department } from '../types';

export interface DepartmentPayload {
  name: string;
  code: string;
  description?: string;
  head?: string;
  status?: string;
}

export const getDepartments = (params?: { status?: string }) =>
  api.get<ApiResponse<Department[]>>('/departments', { params });

export const getDepartmentById = (id: string) =>
  api.get<ApiResponse<Department>>(`/departments/${id}`);

export const createDepartment = (data: DepartmentPayload) =>
  api.post<ApiResponse<Department>>('/departments', data);

export const updateDepartment = (id: string, data: Partial<DepartmentPayload>) =>
  api.put<ApiResponse<Department>>(`/departments/${id}`, data);

export const deleteDepartment = (id: string) =>
  api.delete<ApiResponse<Department>>(`/departments/${id}`);
