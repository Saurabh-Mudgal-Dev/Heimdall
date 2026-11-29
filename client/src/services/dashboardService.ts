import api from './api';
import type { ApiResponse } from '../types';

export interface AdminStats {
  users: { total: number; byRole: Record<string, number> };
  cases: { total: number; byStatus: Record<string, number> };
  evidence: { total: number; byStatus: Record<string, number> };
  departments: {
    _id: string;
    name: string;
    code: string;
    activeCases: number;
    memberCount: number;
  }[];
}

export interface InvestigatorStats {
  cases: { total: number; byStatus: Record<string, number> };
  evidence: { total: number; byStatus: Record<string, number> };
  pendingWarrants: number;
  verificationRate: number;
}

export interface ProsecutorStats {
  assignedCases: number;
  casesByStatus: Record<string, number>;
  pendingReviews: number;
  warrantQueue: number;
  approvedWarrants: number;
  reportsAwaitingReview: number;
}

export interface AnalystStats {
  evidenceQueue: number;
  reports: { total: number; byStatus: Record<string, number> };
  anomaliesFound: number;
  analyzedToday: number;
}

export const getAdminStats = () => api.get<ApiResponse<AdminStats>>('/dashboard/admin');

export const getInvestigatorStats = () =>
  api.get<ApiResponse<InvestigatorStats>>('/dashboard/investigator');

export const getProsecutorStats = () =>
  api.get<ApiResponse<ProsecutorStats>>('/dashboard/prosecutor');

export const getAnalystStats = () => api.get<ApiResponse<AnalystStats>>('/dashboard/analyst');
