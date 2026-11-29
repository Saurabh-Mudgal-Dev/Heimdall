import api from './api';
import type { Anomaly, ApiResponse, ForensicReport, PaginatedResponse } from '../types';

export interface ForensicReportQueryParams {
  status?: string;
  conclusion?: string;
  evidence?: string;
  case?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateReportPayload {
  evidenceId: string;
  caseId?: string;
  findings: string;
  methodology?: string;
  conclusion: string;
  confidence: number;
  anomalies?: Anomaly[];
  status?: 'draft' | 'submitted';
}

export interface UpdateReportPayload {
  findings?: string;
  methodology?: string;
  conclusion?: string;
  confidence?: number;
  anomalies?: Anomaly[];
  status?: 'draft' | 'submitted';
}

export interface ReviewReportPayload {
  status: 'reviewed' | 'approved';
  reviewNotes?: string;
}

export const getReports = (params?: ForensicReportQueryParams) =>
  api.get<PaginatedResponse<ForensicReport[]>>('/forensic-reports', { params });

export const getReportById = (id: string) =>
  api.get<ApiResponse<ForensicReport>>(`/forensic-reports/${id}`);

export const createReport = (data: CreateReportPayload) =>
  api.post<ApiResponse<ForensicReport>>('/forensic-reports', data);

export const updateReport = (id: string, data: UpdateReportPayload) =>
  api.put<ApiResponse<ForensicReport>>(`/forensic-reports/${id}`, data);

export const reviewReport = (id: string, data: ReviewReportPayload) =>
  api.put<ApiResponse<ForensicReport>>(`/forensic-reports/${id}/review`, data);
