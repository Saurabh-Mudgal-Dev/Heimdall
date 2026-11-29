import api from './api';
import type { ApiResponse, ChatMessage, PaginatedResponse } from '../types';

export interface ChatQueryParams {
  page?: number;
  limit?: number;
}

export const getMessages = (room: string, params?: ChatQueryParams) =>
  api.get<PaginatedResponse<ChatMessage[]>>(`/chat/${encodeURIComponent(room)}/messages`, {
    params,
  });

export const sendMessage = (room: string, message: string, type = 'text') =>
  api.post<ApiResponse<ChatMessage>>(`/chat/${encodeURIComponent(room)}/messages`, {
    message,
    type,
  });
