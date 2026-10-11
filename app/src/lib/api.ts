// API client: uses VITE_API_URL when set, else expects local-only mode.
// Server is optional — all pages fall back to localStorage store.
const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');

export const apiEnabled = Boolean(BASE);
export const tokenKey = 'agrisense-api-token';

export function apiToken(): string | null {
  return localStorage.getItem(tokenKey);
}

async function req(path: string, opts: RequestInit = {}, auth = true): Promise<unknown> {
  if (!BASE) throw new Error('API not configured');
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) {
    const t = apiToken();
    if (t) h.Authorization = `Bearer ${t}`;
  }
  const r = await fetch(`${BASE}${path}`, { ...opts, headers: { ...h, ...(opts.headers as Record<string, string> ?? {}) } });
  if (!r.ok) throw new Error((await r.json().catch(() => ({ error: r.statusText }))).error ?? r.statusText);
  return r.json();
}

export const api = {
  signup: (name: string, email: string, password: string) =>
    req('/api/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password }) }, false),
  login: (email: string, password: string) =>
    req('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }, false),
  forgot: (email: string) =>
    req('/api/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) }, false),
  market: (q: { commodity?: string; state?: string; limit?: number; refresh?: boolean }) => {
    const p = new URLSearchParams();
    if (q.commodity) p.set('commodity', q.commodity);
    if (q.state) p.set('state', q.state);
    if (q.limit) p.set('limit', String(q.limit));
    if (q.refresh) p.set('refresh', '1');
    return req(`/api/market?${p}`, {}, false);
  },
  readings: (sensorId: string, limit = 100) => req(`/api/sensors/${sensorId}/readings?limit=${limit}`),
  advisory: (farmId: string, inputs: Record<string, string>) =>
    req('/api/advisory', { method: 'POST', body: JSON.stringify({ farmId, inputs }) }),
};
