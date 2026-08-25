import rawSnapshot from '@/data/ccn-mock.json';
import type { CcnSnapshot } from '@/types/ccn';
import { getAccessToken, notifyAuthExpired } from '@/lib/authStorage';

const API_BASE = (import.meta.env['VITE_CCN_API_BASE_URL'] || '').replace(/\/$/, '');

export const CCN_DATA_MODE = API_BASE ? 'api' : 'mock';

export async function fetchCcnSnapshot(): Promise<CcnSnapshot> {
  if (!API_BASE) return rawSnapshot as unknown as CcnSnapshot;

  const controller = new AbortController();
  const timeout = globalThis.setTimeout(() => controller.abort(), 15000);
  try {
    const token = getAccessToken();
    const response = await fetch(`${API_BASE}/snapshot`, {
      headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: controller.signal,
      cache: 'no-store',
    });
    if (response.status === 401) notifyAuthExpired();
    if (!response.ok) throw new Error('Não foi possível carregar a base CCN.');
    return await response.json() as CcnSnapshot;
  } finally {
    globalThis.clearTimeout(timeout);
  }
}
