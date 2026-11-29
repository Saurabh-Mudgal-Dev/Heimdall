import api from './api';
import type { ApiResponse, AuditLog, PaginatedResponse } from '../types';

export interface AuditLogQueryParams {
  action?: string;
  entity?: string;
  performedBy?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export const getAuditLogs = (params?: AuditLogQueryParams) =>
  api.get<PaginatedResponse<AuditLog[]>>('/audit-logs', { params });

export const getLogsByEntity = (entityId: string, params?: { limit?: number }) =>
  api.get<ApiResponse<AuditLog[]>>(`/audit-logs/entity/${entityId}`, { params });
