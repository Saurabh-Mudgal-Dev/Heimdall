import api from './api';
import type { ApiResponse, Evidence, PaginatedResponse } from '../types';

export interface EvidenceQueryParams {
  status?: string;
  type?: string;
  source?: string;
  case?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateEvidencePayload {
  type: string;
  title: string;
  description?: string;
  source: string;
  caseId: string;
  content?: string;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

export interface UpdateEvidencePayload {
  title?: string;
  description?: string;
  tags?: string[];
  content?: string;
  metadata?: Record<string, unknown>;
}

export interface AnalyzeEvidencePayload {
  status?: string;
  confidence?: number;
}

export const getEvidence = (params?: EvidenceQueryParams) =>
  api.get<PaginatedResponse<Evidence[]>>('/evidence', { params });

export const getEvidenceById = (id: string) =>
  api.get<ApiResponse<Evidence>>(`/evidence/${id}`);

export const createEvidence = (data: CreateEvidencePayload) =>
  api.post<ApiResponse<Evidence>>('/evidence', data);

export const updateEvidence = (id: string, data: UpdateEvidencePayload) =>
  api.put<ApiResponse<Evidence>>(`/evidence/${id}`, data);

export const analyzeEvidence = (id: string, data: AnalyzeEvidencePayload) =>
  api.put<ApiResponse<Evidence>>(`/evidence/${id}/analyze`, data);

export const flagEvidence = (id: string, note?: string) =>
  api.post<ApiResponse<Evidence>>(`/evidence/${id}/flag`, note ? { note } : {});

export const addAnnotation = (id: string, text: string) =>
  api.post<ApiResponse<Evidence>>(`/evidence/${id}/annotations`, { text });
