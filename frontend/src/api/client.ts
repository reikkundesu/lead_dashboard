import axios from 'axios';
import type { Lead, LeadPayload, LeadsResponse, Metadata, SortBy, SortOrder } from '../types/lead';

declare const __APP_API_URL__: string | undefined;

const API_URL = __APP_API_URL__ ?? 'http://localhost:4000/api';

export const http = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export type ListLeadParams = {
  search?: string;
  status?: string;
  source?: string;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
};

export async function fetchLeads(params: ListLeadParams) {
  const response = await http.get<LeadsResponse>('/leads', { params });
  return response.data;
}

export async function fetchLead(id: string) {
  const response = await http.get<{ data: Lead }>(`/leads/${id}`);
  return response.data.data;
}

export async function createLead(payload: Required<LeadPayload>) {
  const response = await http.post<{ data: Lead }>('/leads', payload);
  return response.data.data;
}

export async function updateLead(id: string, payload: LeadPayload) {
  const { status: _status, ...cleanPayload } = payload;
  const response = await http.put<{ data: Lead }>(`/leads/${id}`, cleanPayload);
  return response.data.data;
}

export async function changeLeadStatus(id: string, payload: { status: string; note?: string }) {
  const response = await http.patch<{ data: Lead }>(`/leads/${id}/status`, payload);
  return response.data.data;
}

export async function deleteLead(id: string) {
  await http.delete(`/leads/${id}`);
}

export async function fetchMetadata() {
  const response = await http.get<{ data: Metadata }>('/metadata');
  return response.data.data;
}
