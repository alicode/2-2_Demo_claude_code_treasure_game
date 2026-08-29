import type { User, GameScore } from './types';

const TOKEN_KEY = 'treasure-game-token';
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

interface FetchResult<T> {
  data?: T;
  error?: string;
  status: number;
}

async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<FetchResult<T>> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: (json as { error?: string }).error ?? '請求失敗', status: res.status };
    }
    return { data: json as T, status: res.status };
  } catch {
    return { error: '無法連線至伺服器', status: 0 };
  }
}

export async function apiRegister(
  username: string,
  password: string
): Promise<{ success: boolean; token?: string; user?: User; error?: string }> {
  const result = await apiFetch<{ token: string; user: User }>('/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  if (result.data) {
    return { success: true, token: result.data.token, user: result.data.user };
  }
  return { success: false, error: result.error };
}

export async function apiLogin(
  username: string,
  password: string
): Promise<{ success: boolean; token?: string; user?: User; error?: string }> {
  const result = await apiFetch<{ token: string; user: User }>('/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  if (result.data) {
    return { success: true, token: result.data.token, user: result.data.user };
  }
  return { success: false, error: result.error };
}

export async function apiMe(): Promise<{ success: boolean; user?: User; error?: string }> {
  const result = await apiFetch<User>('/me');
  if (result.data) {
    return { success: true, user: result.data };
  }
  return { success: false, error: result.error };
}

export async function apiSaveScore(
  score: number,
  result: 'win' | 'loss' | 'tie'
): Promise<{ success: boolean; error?: string }> {
  const res = await apiFetch('/scores', {
    method: 'POST',
    body: JSON.stringify({ score, result }),
  });
  return res.error ? { success: false, error: res.error } : { success: true };
}

export async function apiGetScores(): Promise<{
  success: boolean;
  scores?: GameScore[];
  error?: string;
}> {
  const result = await apiFetch<{ scores: GameScore[] }>('/scores');
  if (result.data) {
    return { success: true, scores: result.data.scores };
  }
  return { success: false, error: result.error };
}
