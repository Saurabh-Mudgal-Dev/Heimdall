import api from './api';
import type { ApiResponse, Case, PaginatedResponse } from '../types';

export interface CaseQueryParams {
  status?: string;
  priority?: string;
  category?: string;
  department?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateCasePayload {
  title: string;
  description: string;
  category: string;
  priority?: string;
  department: string;
  assignedInvestigators?: string[];
  assignedProsecutor?: string;
  notes?: string;
}

export interface UpdateCasePayload {
  title?: string;
  description?: string;
  category?: string;
  priority?: string;
  department?: string;
  assignedInvestigators?: string[];
  assignedProsecutor?: string;
  notes?: string;
}

export const getCases = (params?: CaseQueryParams) =>
  api.get<PaginatedResponse<Case[]>>('/cases', { params });

export const getCaseById = (id: string) =>
  api.get<ApiResponse<Case>>(`/cases/${id}`);

export const createCase = (data: CreateCasePayload) =>
  api.post<ApiResponse<Case>>('/cases', data);

export const updateCase = (id: string, data: UpdateCasePayload) =>
  api.put<ApiResponse<Case>>(`/cases/${id}`, data);

export const updateCaseStatus = (id: string, status: string) =>
  api.put<ApiResponse<Case>>(`/cases/${id}/status`, { status });

export const archiveCase = (id: string) =>
  api.delete<ApiResponse<Case>>(`/cases/${id}`);
