import type {
  AdminCreateUserResponse,
  AdminResetPasswordResponse,
  AdminUpdateUserResponse,
  AdminUsersResponse,
  ChangePasswordResponse,
  LoginResponse,
  LogoutResponse,
  MeResponse,
} from '@/types/auth';
import { getAccessToken, notifyAuthExpired } from '@/lib/authStorage';

export const AUTH_API_BASE_URL = (
  import.meta.env['VITE_AUTH_API_BASE_URL'] ||
  import.meta.env['VITE_CCN_API_BASE_URL'] ||
  ''
).replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  code: string | undefined;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function safeServiceMessage(message: string | undefined, status: number) {
  const fallback = status === 401
    ? 'Sessão inválida ou expirada.'
    : status === 403
      ? 'Você não tem permissão para concluir esta ação.'
      : status >= 500
        ? 'O serviço de acesso está temporariamente indisponível.'
        : 'Não foi possível concluir a solicitação.';
  if (!message || /\b(n8n|redis|webhook|workflow|backend)\b/i.test(message)) return fallback;
  return message;
}

async function apiRequest<T>(path: string, init?: RequestInit, timeoutMs = 15000): Promise<T> {
  if (!AUTH_API_BASE_URL) {
    throw new ApiError('Configure VITE_AUTH_API_BASE_URL para habilitar o acesso.', 0, 'AUTH_NOT_CONFIGURED');
  }
  const controller = new AbortController();
  const timeout = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const token = getAccessToken();
    const response = await fetch(`${AUTH_API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers || {}),
      },
    });
    const text = await response.text();
    const body = text ? JSON.parse(text) as Record<string, unknown> : {};
    if (!response.ok) {
      if (response.status === 401) notifyAuthExpired();
      throw new ApiError(safeServiceMessage(String(body['message'] || body['error'] || ''), response.status), response.status, typeof body['error'] === 'string' ? body['error'] : undefined);
    }
    return body as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') throw new ApiError('Tempo limite excedido ao consultar o serviço de acesso.', 0, 'TIMEOUT');
    if (error instanceof SyntaxError) throw new ApiError('O serviço de acesso retornou uma resposta inválida.', 0, 'INVALID_JSON');
    throw new ApiError('Não foi possível conectar ao serviço de acesso.', 0, 'NETWORK_ERROR');
  } finally {
    globalThis.clearTimeout(timeout);
  }
}

export function loginAccess(username: string, password: string) {
  return apiRequest<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
}
export function fetchCurrentAccess() { return apiRequest<MeResponse>('/auth/me'); }
export function logoutAccess() { return apiRequest<LogoutResponse>('/auth/logout', { method: 'POST' }); }
export function changeAccessPassword(currentPassword: string, newPassword: string) {
  return apiRequest<ChangePasswordResponse>('/auth/change-password', { method: 'POST', body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }) });
}
export function fetchAdminUsers() { return apiRequest<AdminUsersResponse>('/auth/admin-users'); }
export function createAdminUser(payload: { username: string; display_name: string; role: 'ADMIN' | 'VIEWER' }) {
  return apiRequest<AdminCreateUserResponse>('/auth/admin-create-user', { method: 'POST', body: JSON.stringify(payload) });
}
export function updateAdminUser(payload: { user_id: string; display_name: string; role: 'ADMIN' | 'VIEWER'; active: boolean }) {
  return apiRequest<AdminUpdateUserResponse>('/auth/admin-update-user', { method: 'POST', body: JSON.stringify(payload) });
}
export function resetAdminUserPassword(userId: string) {
  return apiRequest<AdminResetPasswordResponse>('/auth/admin-reset-password', { method: 'POST', body: JSON.stringify({ user_id: userId }) });
}
