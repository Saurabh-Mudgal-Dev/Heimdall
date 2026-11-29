import api from './api';
import type { ApiResponse, PaginatedResponse, WarrantRequest } from '../types';

export interface WarrantQueryParams {
  status?: string;
  type?: string;
  urgency?: string;
  case?: string;
  page?: number;
  limit?: number;
}

export interface CreateWarrantPayload {
  caseId: string;
  type: string;
  justification: string;
  targetDescription: string;
  urgency?: string;
}

export interface ReviewWarrantPayload {
  status: 'approved' | 'denied';
  reviewNotes?: string;
  validUntil?: string;
}

export const getWarrants = (params?: WarrantQueryParams) =>
  api.get<PaginatedResponse<WarrantRequest[]>>('/warrants', { params });

export const getWarrantById = (id: string) =>
  api.get<ApiResponse<WarrantRequest>>(`/warrants/${id}`);

export const createWarrant = (data: CreateWarrantPayload) =>
  api.post<ApiResponse<WarrantRequest>>('/warrants', data);

export const reviewWarrant = (id: string, data: ReviewWarrantPayload) =>
  api.put<ApiResponse<WarrantRequest>>(`/warrants/${id}/review`, data);
