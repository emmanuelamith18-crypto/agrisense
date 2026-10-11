import { read, write, nowISO } from './db.js';

export interface MandiRow {
  commodity: string; variety: string; state: string; district: string;
  market: string; minPrice: number; maxPrice: number; modalPrice: number;
  unit: string; date: string; source: string;
}

const SAMPLE: MandiRow[] = [
  { commodity: 'Rice', variety: 'Common', state: 'Punjab', district: 'Ludhiana', market: 'Ludhiana Mandi', minPrice: 2100, maxPrice: 2350, modalPrice: 2230, unit: '₹/quintal', date: '2026-10-08', source: 'SAMPLE' },
  { commodity: 'Wheat', variety: 'HD-2967', state: 'Madhya Pradesh', district: 'Indore', market: 'Indore Mandi', minPrice: 2200, maxPrice: 2600, modalPrice: 2425, unit: '₹/quintal', date: '2026-10-08', source: 'SAMPLE' },
  { commodity: 'Maize', variety: 'Yellow', state: 'Karnataka', district: 'Davangere', market: 'Davangere APMC', minPrice: 1900, maxPrice: 2150, modalPrice: 2040, unit: '₹/quintal', date: '2026-10-07', source: 'SAMPLE' },
  { commodity: 'Soybean', variety: 'Yellow', state: 'Maharashtra', district: 'Latur', market: 'Latur APMC', minPrice: 4300, maxPrice: 4800, modalPrice: 4560, unit: '₹/quintal', date: '2026-10-07', source: 'SAMPLE' },
  { commodity: 'Onion', variety: 'Red', state: 'Maharashtra', district: 'Nashik', market: 'Lasalgaon Mandi', minPrice: 1200, maxPrice: 1800, modalPrice: 1500, unit: '₹/quintal', date: '2026-10-06', source: 'SAMPLE' },
];

async function fetchGov(commodity?: string, state?: string, limit = 100): Promise<MandiRow[]> {
  const key = process.env.GOV_API_KEY;
  const res = process.env.GOV_RESOURCE_ID;
  if (!key || !res) throw new Error('gov not configured');
  let lastErr: unknown = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const p = new URLSearchParams({ 'api-key': key, format: 'json', limit: String(Math.min(limit, 500)) });
      if (commodity) p.set('filters[commodity]', commodity);
      if (state) p.set('filters[state]', state);
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 12000);
      const r = await fetch(`https://api.data.gov.in/resource/${res}?${p}`, { signal: ctrl.signal });
      clearTimeout(t);
      if (r.status === 429) { await new Promise(s => setTimeout(s, 1000 * (attempt + 1))); continue; }
      if (!r.ok) throw new Error('gov ' + r.status);
      const j = await r.json();
      const rows: MandiRow[] = (j.records ?? []).map((x: Record<string, string>) => ({
        commodity: x.commodity ?? x.crop ?? '—', variety: x.variety ?? '—',
        state: x.state ?? '—', district: x.district ?? '—', market: x.market ?? x.mandi ?? '—',
        minPrice: Number(x.min_price ?? 0), maxPrice: Number(x.max_price ?? 0), modalPrice: Number(x.modal_price ?? 0),
        unit: '₹/quintal', date: String(x.arrival_date ?? x.date ?? ''), source: 'data.gov.in / Agmarknet (live)',
      })).filter((x: MandiRow) => x.modalPrice > 0);
      // dedupe commodity+market+date
      const seen = new Set<string>();
      return rows.filter(x => {
        const k = `${x.commodity}|${x.market}|${x.date}`;
        if (seen.has(k)) return false; seen.add(k); return true;
      });
    } catch (e) { lastErr = e; await new Promise(s => setTimeout(s, 500 * (attempt + 1))); }
  }
  throw lastErr;
}

export async function getMandi(opts: { commodity?: string; state?: string; limit?: number; refresh?: boolean }) {
  const ttlMin = Number(process.env.MARKET_TTL_MIN ?? 360);
  const d = read();
  const cacheAge = (r: { fetchedAt?: unknown }) => Date.now() - new Date(String(r.fetchedAt ?? 0)).getTime();

  if (!opts.refresh) {
    const cached = d.marketCache.filter(r => {
      const x = r as unknown as MandiRow & { fetchedAt: string };
      if (opts.commodity && !x.commodity.toLowerCase().includes(opts.commodity.toLowerCase())) return false;
      if (opts.state && !x.state.toLowerCase().includes(opts.state.toLowerCase())) return false;
      return cacheAge(x) < ttlMin * 60_000 && x.source.includes('live');
    });
    if (cached.length) {
      return { records: cached.slice(0, opts.limit ?? 100) as unknown as MandiRow[], live: true, updatedAt: String((cached[0] as unknown as { fetchedAt: string }).fetchedAt), source: 'data.gov.in / Agmarknet (live, cached)' };
    }
  }

  try {
    const rows = await fetchGov(opts.commodity, opts.state, opts.limit ?? 100);
    if (rows.length) {
      const at = nowISO();
      write(dd => {
        for (const r of rows) {
          dd.marketCache.push({ id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, ...r, fetchedAt: at } as never);
        }
        dd.marketCache.splice(0, Math.max(0, dd.marketCache.length - 5000)); // cap
      });
      return { records: rows.slice(0, opts.limit ?? 100), live: true, updatedAt: at, source: 'data.gov.in / Agmarknet (live)' };
    }
  } catch (e) { console.warn('[market] gov failed:', e); }

  let rows = SAMPLE;
  if (opts.commodity) rows = rows.filter(r => r.commodity.toLowerCase().includes(opts.commodity!.toLowerCase()));
  if (opts.state) rows = rows.filter(r => r.state.toLowerCase().includes(opts.state!.toLowerCase()));
  return { records: rows, live: false, updatedAt: nowISO(), source: 'SAMPLE DATA — set GOV_API_KEY + GOV_RESOURCE_ID for live Agmarknet' };
}
