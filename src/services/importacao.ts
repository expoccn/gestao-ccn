import { getAccessToken, notifyAuthExpired } from '@/lib/authStorage';
import type { CcnHealthResponse, CcnImportPayload, CcnImportResponse } from '@/types/importacao';

const API_BASE = (import.meta.env['VITE_CCN_API_BASE_URL'] || '').replace(/\/$/, '');

class ImportApiError extends Error {
  constructor(message: string, readonly status = 0, readonly code?: string) { super(message); this.name = 'ImportApiError'; }
}

async function request<T>(path: string, init?: RequestInit, timeoutMs = 60_000): Promise<T> {
  if (!API_BASE) throw new ImportApiError('A importação exige VITE_CCN_API_BASE_URL configurada.', 0, 'API_NOT_CONFIGURED');
  const controller = new AbortController();
  const timeout = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const token = getAccessToken();
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers || {}),
      },
    });
    const text = await response.text();
    let body: Record<string, unknown> = {};
    try { body = text ? JSON.parse(text) as Record<string, unknown> : {}; }
    catch { throw new ImportApiError('O serviço de importação retornou uma resposta inválida.', response.status, 'INVALID_JSON'); }
    if (!response.ok) {
      if (response.status === 401) notifyAuthExpired();
      const message = String(body.message || body.error || 'Não foi possível concluir a importação.');
      throw new ImportApiError(message, response.status, typeof body.error === 'string' ? body.error : undefined);
    }
    return body as T;
  } catch (error) {
    if (error instanceof ImportApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') throw new ImportApiError('A importação excedeu o tempo limite.', 0, 'TIMEOUT');
    throw new ImportApiError('Não foi possível conectar ao serviço de importação.', 0, 'NETWORK_ERROR');
  } finally { globalThis.clearTimeout(timeout); }
}

export function commitCcnImport(payload: CcnImportPayload) {
  return request<CcnImportResponse>('/importacao/commit', { method: 'POST', body: JSON.stringify(payload) }, 90_000);
}

export function fetchCcnHealth() {
  return request<CcnHealthResponse>('/health', undefined, 15_000);
}
