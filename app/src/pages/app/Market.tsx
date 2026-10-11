import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, Button, Input, SectionTitle, Badge, DemoBanner, BackLink, TableSkeleton } from '../../components/ui';
import { PublicNav, Footer, PAGE_MAX } from '../../components/Layout';
import { SAMPLE_MSP } from '../../lib/data';
import { fetchMandiPrices } from '../../lib/govData';
import type { MarketRecord } from '../../lib/types';
import { inr } from '../../lib/store';

export function MarketPreview() {
  return (
    <div className="min-h-screen bg-cream-50">
      <PublicNav />
      <main className={`mx-auto px-6 py-8 animate-page-in ${PAGE_MAX}`}>
        <BackLink to="/" label="Back to home" />
        <div className="mt-4">
          <MarketPage preview />
        </div>
        <div className="mt-8 rounded-lg border border-forest-900/15 bg-white p-5 text-sm leading-relaxed text-charcoal-600">
          <p>Like what you see? <Link to="/signup" className="font-semibold text-forest-800 underline">Create a free account</Link> to compare mandis, track history and get Sell Smart notes for your own crop.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function MarketPage({ preview = false }: { preview?: boolean }) {
  const [q, setQ] = useState('');
  const [state, setState] = useState('');
  const [records, setRecords] = useState<MarketRecord[]>([]);
  const [live, setLive] = useState(false);
  const [updated, setUpdated] = useState('');
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [compare, setCompare] = useState<string[]>([]);

  const load = async () => {
    setLoading(true);
    // Keep skeletons visible briefly so the transition reads as loading, not a flash.
    const [r] = await Promise.all([
      fetchMandiPrices({ commodity: q || undefined, state: state || undefined, limit: 50 }),
      new Promise((res) => setTimeout(res, 450)),
    ]);
    setRecords(r.records); setLive(r.live); setUpdated(r.updatedAt); setSource(r.source);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggle = (m: string) => setCompare(c => c.includes(m) ? c.filter(x => x !== m) : [...c, m].slice(-3));
  const compared = records.filter(r => compare.includes(r.market));

  return (
    <div className={preview ? 'space-y-4' : 'space-y-4 animate-page-in'}>
      {!preview && <BackLink to="/app" label="Back to overview" />}
      <SectionTitle kicker={live ? 'Market Prices · LIVE' : 'Market Prices · SAMPLE'} title="Mandi prices & Sell Smart"
        sub="Wholesale prices only — never retail, never a promise of what you will be paid. Every row carries its market, date and source." />
      <DemoBanner text={live ? `LIVE from ${source}. Updated ${new Date(updated).toLocaleString()}.` : `${source}. Last refresh ${new Date(updated).toLocaleString()}. Add VITE_GOV_API_KEY + VITE_GOV_RESOURCE_ID for live Agmarknet.`} />
      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-44 flex-1"><Input label="Commodity" value={q} onChange={e => setQ(e.target.value)} placeholder="e.g. Wheat" /></div>
          <div className="min-w-44 flex-1"><Input label="State" value={state} onChange={e => setState(e.target.value)} placeholder="e.g. Punjab" /></div>
          <div className="flex items-end pb-px"><Button onClick={load}>Search</Button></div>
        </div>
      </Card>
      {loading ? <TableSkeleton rows={4} /> : (
        <div className="grid gap-3 md:grid-cols-2 animate-fade-up">
          {records.map((r, i) => (
            <Card key={i} className="lift">
              <div className="flex justify-between gap-2">
                <p className="font-display text-xl font-semibold">{r.commodity} <span className="font-sans text-sm font-normal normal-case tracking-normal text-charcoal-600">· {r.variety}</span></p>
                <Badge tone={live ? 'pine' : 'accent'}>{live ? 'LIVE' : 'SAMPLE'}</Badge>
              </div>
              <p className="mt-0.5 text-sm">{r.market}, {r.district}, {r.state}</p>
              <p className="mt-1.5 text-sm">Min <b>{inr(r.minPrice)}</b> · Max <b>{inr(r.maxPrice)}</b> · Modal <b className="text-forest-800">{inr(r.modalPrice)}</b> {r.unit}</p>
              <p className="mt-0.5 text-xs text-charcoal-600">Reported {r.date} · {r.source}</p>
              {!preview && <Button variant="outline" className="mt-3" onClick={() => toggle(r.market)}>{compare.includes(r.market) ? 'Remove from compare' : 'Compare this mandi'}</Button>}
            </Card>
          ))}
        </div>
      )}
      {!preview && compared.length > 0 && (
        <Card>
          <p className="font-display text-xl font-semibold">Compare mandis ({compared.length})</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={compared.map(c => ({ m: c.market.split(' ')[0], modal: c.modalPrice, min: c.minPrice, max: c.maxPrice }))}>
              <XAxis dataKey="m" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip />
              <Line type="monotone" dataKey="modal" stroke="#17452a" strokeWidth={2} name="Modal" />
              <Line type="monotone" dataKey="min" stroke="#55614f" strokeDasharray="4 3" dot={false} name="Min" />
              <Line type="monotone" dataKey="max" stroke="#d97706" strokeDasharray="5 3" dot={false} name="Max" />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs leading-relaxed text-charcoal-600">Sell Smart (demo): highest modal among selected is <b>{compared.sort((a, b) => b.modalPrice - a.modalPrice)[0]?.market}</b>. Check transport cost and arrival volumes before loading the trolley — this is history, not a price promise.</p>
        </Card>
      )}
      <Card>
        <p className="font-display text-xl font-semibold">MSP reference — separate from mandi price</p>
        <p className="mt-1 text-xs leading-relaxed text-charcoal-600">Minimum Support Price is announced by the government for certain crops and seasons. It is not what every mandi pays, and not every crop has one.</p>
        <div className="mt-2 divide-y divide-forest-900/10 border-y border-forest-900/10">
          {SAMPLE_MSP.map(m => <p key={m.crop} className="flex flex-wrap justify-between gap-2 py-2 text-sm"><span>{m.crop} · {m.season}</span><span><b>{inr(m.msp)}</b> {m.unit} <span className="text-xs text-charcoal-600">({m.source})</span></span></p>)}
        </div>
      </Card>
    </div>
  );
}
