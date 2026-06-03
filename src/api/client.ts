import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const API_BASE_URL = Platform.OS === 'web'
  ? '/api'
  : 'https://cioeste.gamedata.com.br/api';

// Callback chamado quando a sessão expira e não é possível renovar
let onSessionExpired: (() => void) | null = null;
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

async function getToken() {
  return AsyncStorage.getItem('@cioeste:access');
}

async function tryRefreshToken(): Promise<string | null> {
  try {
    const refresh = await AsyncStorage.getItem('@cioeste:refresh');
    if (!refresh) return null;
    const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh })
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (data.access) {
      await AsyncStorage.setItem('@cioeste:access', data.access);
      console.log('[API] Token renovado com sucesso.');
      return data.access;
    }
    return null;
  } catch {
    return null;
  }
}

function toQuery(params?: Record<string, any> | string) {
  if (!params) return '';
  if (typeof params === 'string') return params;
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return qs ? `?${qs}` : '';
}

async function request<T>(path: string, options: RequestInit = {}, skipAuth = false): Promise<T> {
  let token = skipAuth ? null : await getToken();
  const isFormData = options.body instanceof FormData;

  const buildHeaders = (t: string | null): Record<string, string> => ({
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(t ? { Authorization: `Bearer ${t}` } : {}),
    ...(options.headers as Record<string, string> || {})
  });

  const url = `${API_BASE_URL}${path}`;

  const doFetch = (t: string | null) => fetch(url, { ...options, headers: buildHeaders(t) });

  let response = await doFetch(token);

  // Se recebeu 401 e tem token, tenta renovar automaticamente
  if (response.status === 401 && token) {
    console.log('[API] Token expirado, tentando renovar...');
    const newToken = await tryRefreshToken();
    if (newToken) {
      token = newToken;
      response = await doFetch(token); // repete o pedido com o novo token
    } else {
      // Não foi possível renovar — sessão expirada
      await AsyncStorage.multiRemove(['@cioeste:access', '@cioeste:refresh', '@cioeste:user']);
      if (onSessionExpired) onSessionExpired();
      throw new Error('Sessão expirada. Faça login novamente.');
    }
  }

  const text = await response.text();
  console.log('[API] status:', response.status, url);
  if (!response.ok) {
    console.log('[API] response body:', text.substring(0, 500));
  }

  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }

  if (response.status === 401) {
    // 401 após tentativa de refresh ou login com credenciais erradas
    throw new Error(data?.detail || data?.message || 'E-mail ou senha incorretos.');
  }

  if (!response.ok) {
    throw new Error(data?.detail || data?.message || JSON.stringify(data) || 'Erro na requisição');
  }
  return data as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ access: string; refresh: string; user: any }>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }, true),
  me: () => request<any>('/users/me/'),
  dashboard: () => request<any>('/dashboard/'),
  teamDashboard: () => request<any>('/teams/dashboard_summary/'),
  matchesDashboard: () => request<any>('/matches/dashboard_stats/'),

  teams: (params?: Record<string, any> | string) => request<any>(`/teams/${toQuery(params)}`),
  createTeam: (body: any) => request<any>('/teams/', { method: 'POST', body: JSON.stringify(body) }),
  updateTeam: (id: number, body: any) => request<any>(`/teams/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteTeam: (id: number) => request<any>(`/teams/${id}/`, { method: 'DELETE' }),
  teamPlayers: (id: number) => request<any>(`/teams/${id}/players/`),
  teamStaff: (id: number) => request<any>(`/teams/${id}/staff/`),

  players: (params?: Record<string, any> | string) => request<any>(`/players/${toQuery(params)}`),
  createPlayer: (body: any) => request<any>('/players/', { method: 'POST', body: JSON.stringify(body) }),
  updatePlayer: (id: number, body: any) => request<any>(`/players/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deletePlayer: (id: number) => request<any>(`/players/${id}/`, { method: 'DELETE' }),
  addPlayerTeam: (id: number, team: number) => request<any>(`/players/${id}/add_team/`, { method: 'POST', body: JSON.stringify({ team }) }),

  matches: (params?: Record<string, any> | string) => request<any>(`/matches/${toQuery(params)}`),
  match: (id: number) => request<any>(`/matches/${id}/`),
  saveSumula: (id: number) => request<any>(`/matches/${id}/save_sumula/`, { method: 'POST' }),
  uploadSumula: (id: number, file: any) => {
    const form = new FormData();
    form.append('sumula_file', file);
    return request<any>(`/matches/${id}/upload_sumula/`, { method: 'POST', body: form });
  },

  clubs: (params?: Record<string, any> | string) => request<any>(`/clubs/${toQuery(params)}`),
  venues: (params?: Record<string, any> | string) => request<any>(`/venues/${toQuery(params)}`),

  createStaff: (body: any) => request<any>('/staff/', { method: 'POST', body: JSON.stringify(body) }),
  updateStaff: (id: number, body: any) => request<any>(`/staff/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteStaff: (id: number) => request<any>(`/staff/${id}/`, { method: 'DELETE' }),

  uploadTeamShield: (id: number, form: FormData) => {
    console.log('[API] uploadTeamShield team', id);
    return request<any>(`/teams/${id}/`, { method: 'PATCH', body: form });
  },

  uploadPlayerDoc: (id: number, field: string, file: { uri: string; name: string; type: string }) => {
    const form = new FormData();
    form.append(field, { uri: file.uri, name: file.name, type: file.type } as any);
    console.log('[API] uploadPlayerDoc player', id, field);
    return request<any>(`/players/${id}/`, { method: 'PATCH', body: form });
  },
};
