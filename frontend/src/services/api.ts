import type { Appointment, Lead, LeadStats, LeadStatus, VisitSlot } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export function getToken() {
  return localStorage.getItem("rea_token");
}

export function setToken(token: string) {
  localStorage.setItem("rea_token", token);
}

export function clearToken() {
  localStorage.removeItem("rea_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message ?? "Request failed");
  }

  return payload as T;
}

export async function login(email: string, password: string) {
  return request<{ token: string; user: { name: string; email: string; role: string } }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export async function fetchLeadStats() {
  return request<LeadStats>("/api/leads/stats/summary");
}

export async function fetchLeads(params: {
  status?: LeadStatus | "";
  search?: string;
  page?: number;
  limit?: number;
}) {
  const search = new URLSearchParams();
  if (params.status) search.set("status", params.status);
  if (params.search) search.set("search", params.search);
  search.set("page", String(params.page ?? 1));
  search.set("limit", String(params.limit ?? 20));

  return request<{ items: Lead[]; total: number; page: number; limit: number }>(`/api/leads?${search}`);
}

export async function createLead(input: {
  name: string;
  phone: string;
  projectInterest: string;
  budget?: string;
}) {
  return request<{ lead: Lead }>("/api/leads", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function fetchLead(id: string) {
  return request<{ lead: Lead }>(`/api/leads/${id}`);
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  return request<{ lead: Lead }>(`/api/leads/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  });
}

export async function fetchAppointments() {
  return request<{ appointments: Appointment[] }>("/api/appointments");
}

export async function fetchSlots() {
  return request<{ slots: VisitSlot[] }>("/api/appointments/slots");
}

export async function bookAppointment(leadId: string, slotLabel: string) {
  return request<{ appointment: Appointment }>("/api/appointments", {
    method: "POST",
    body: JSON.stringify({ leadId, slotLabel })
  });
}

