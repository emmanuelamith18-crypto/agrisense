import type { MarketRecord } from './types';
import { SAMPLE_MARKET } from './data';

// Govt integration layer: tries data.gov.in resource, falls back to labelled sample.
// Configure VITE_GOV_API_KEY + VITE_GOV_RESOURCE_ID to go live (server proxy recommended).
const API_KEY = import.meta.env.VITE_GOV_API_KEY as string | undefined;
const RESOURCE = import.meta.env.VITE_GOV_RESOURCE_ID as string | undefined;

export async function fetchMandiPrices(opts: { commodity?: string; state?: string; limit?: number } = {}): Promise<{ records: MarketRecord[]; live: boolean; updatedAt: string; source: string }> {
  const updatedAt = new Date().toISOString();
  // 1) Prefer own server proxy (keeps GOV_API_KEY secret, adds caching) when configured
  const apiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');
  if (apiUrl) {
    try {
      const p = new URLSearchParams();
      if (opts.commodity) p.set('commodity', opts.commodity);
      if (opts.state) p.set('state', opts.state);
      p.set('limit', String(opts.limit ?? 50));
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch(`${apiUrl}/api/market?${p}`, { signal: ctrl.signal });
      clearTimeout(t);
      if (res.ok) {
        const j = await res.json();
        if (j.records?.length) return { records: j.records, live: j.live, updatedAt: j.updatedAt, source: j.source };
      }
    } catch (e) { console.warn('server market failed, trying direct/sample', e); }
  }
  if (API_KEY && RESOURCE) {
    try {
      const params = new URLSearchParams({ 'api-key': API_KEY, format: 'json', limit: String(opts.limit ?? 100) });
      if (opts.commodity) params.set('filters[commodity]', opts.commodity);
      if (opts.state) params.set('filters[state]', opts.state);
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(`https://api.data.gov.in/resource/${RESOURCE}?${params}`, { signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) throw new Error('gov api ' + res.status);
      const j = await res.json();
      const recs: MarketRecord[] = (j.records ?? []).map((r: Record<string, string>) => ({
        commodity: r.commodity ?? r.crop ?? '—', variety: r.variety ?? '—',
        state: r.state ?? '—', district: r.district ?? '—', market: r.market ?? r.mandi ?? '—',
        minPrice: Number(r.min_price ?? 0), maxPrice: Number(r.max_price ?? 0), modalPrice: Number(r.modal_price ?? 0),
        unit: '₹/quintal', date: r.arrival_date ?? r.date ?? '', source: 'data.gov.in / Agmarknet (live)',
      }));
      if (recs.length) return { records: recs, live: true, updatedAt, source: 'data.gov.in / Agmarknet (live)' };
    } catch (e) {
      console.warn('gov fetch failed, using sample', e);
    }
  }
  let recs = SAMPLE_MARKET as unknown as MarketRecord[];
  if (opts.commodity) recs = recs.filter(r => r.commodity.toLowerCase().includes(opts.commodity!.toLowerCase()));
  if (opts.state) recs = recs.filter(r => r.state.toLowerCase().includes(opts.state!.toLowerCase()));
  return { records: recs, live: false, updatedAt, source: 'SAMPLE DATA — configure VITE_GOV_API_KEY for live Agmarknet' };
}
