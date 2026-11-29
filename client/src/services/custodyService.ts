import api from './api';
import type { ApiResponse, ChainOfCustody } from '../types';

export interface AddCustodyEntryPayload {
  action: 'transfer' | 'analyze' | 'verify' | 'review' | 'seal' | string;
  notes?: string;
  department?: string;
  currentHolder?: string;
}

export const getCustody = (evidenceId: string) =>
  api.get<ApiResponse<ChainOfCustody>>(`/custody/${evidenceId}`);

export const addCustodyEntry = (evidenceId: string, data: AddCustodyEntryPayload) =>
  api.post<ApiResponse<ChainOfCustody>>(`/custody/${evidenceId}`, data);
