import { useState } from 'react';
import { Card, Button, SectionTitle, Select, Empty } from '../../components/ui';
import { activeFarm, currentUser, db, inr } from '../../lib/store';
import { financeSummary } from '../../lib/data';

export default function ReportsPage() {
  const d = db.read();
  const farm = activeFarm();
  const [range, setRange] = useState('all');
  if (!farm) return <Empty title="No farm" hint="Create a farm first." />;

  const inRange = (iso: string) => {
    if (range === 'all') return true;
    const t = new Date(iso).getTime();
    const days = range === '7d' ? 7 : 30;
    return Date.now() - t < days * 86400_000;
  };

  const expenses = d.expenses.filter(e => e.farmId === farm.id && inRange(e.date));
  const incomes = d.incomes.filter(i => i.farmId === farm.id && inRange(i.date));
  const sensors = d.sensors.filter(s => s.farmId === farm.id);
  const readings = d.readings.filter(r => sensors.some(s => s.id === r.sensorId) && inRange(r.timestamp));
  const advice = d.advice.filter(a => a.farmId === farm.id && inRange(a.createdAt));
  const fin = financeSummary(expenses, incomes);

  const csv = (rows: string[][]) => rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const download = (name: string, text: string) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    a.download = name; a.click();
  };

  const exportFinance = () => download(`agrisense-finance-${farm.name}.csv`,
    csv([['type', 'category', 'amount', 'date'], ...expenses.map(e => ['expense', e.category, String(e.amount), e.date]), ...incomes.map(i => ['income', `${i.quantity}q`, String(i.total), i.date])]));
  const exportSoil = () => download(`agrisense-soil-${farm.name}.csv`,
    csv([['timestamp', 'moisture', 'temp', 'ph', 'simulated'], ...readings.map(r => [r.timestamp, String(r.soilMoisture), String(r.soilTemperature), String(r.soilPH), String(r.simulated)])]));

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <SectionTitle kicker="Reports" title="Export & print" sub="Filter by date. All exports include source labels." />
        <Select value={range} onChange={e => setRange(e.target.value)}>
          <option value="all">All time</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option>
        </Select>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Card><p className="font-bold">Finance</p><p className="text-sm">Cost {inr(fin.totalCost)} · Revenue {inr(fin.actualRevenue)} · Profit {inr(fin.profit)}</p>
          <div className="mt-2 flex gap-2"><Button variant="outline" onClick={exportFinance}>CSV</Button><Button variant="ghost" onClick={() => window.print()}>Print</Button></div></Card>
        <Card><p className="font-bold">Soil ({readings.length})</p><p className="text-sm">Readings in range. Simulated: {readings.filter(r => r.simulated).length}</p>
          <div className="mt-2 flex gap-2"><Button variant="outline" onClick={exportSoil}>CSV</Button></div></Card>
        <Card><p className="font-bold">AI advice ({advice.length})</p><p className="text-sm">Saved recommendations in range.</p>
          <div className="mt-2"><Button variant="outline" onClick={() => download(`agrisense-advice-${farm.name}.csv`, csv([['date', 'summary'], ...advice.map(a => [a.createdAt, a.summary])]))}>CSV</Button></div></Card>
      </div>
      <Card>
        <p className="font-bold">Weather & alerts</p>
        <p className="text-sm text-charcoal-600">Connect a weather API key to show current temp, rainfall probability, humidity, wind + forecast here. Last update: —. Sensor alerts (threshold/disconnect) stay separate from weather alerts.</p>
        <p className="mt-1 text-xs">Configure: VITE_WEATHER_API_KEY (Open-Meteo / IMD where authorized).</p>
      </Card>
    </div>
  );
}

export function SettingsPage() {
  const user = currentUser();
  const farm = activeFarm();
  const [, force] = useState(0);
  if (!user) return null;

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Settings" title="Profile & preferences" />
      <Card>
        <p className="font-bold">{user.name} · {user.email}</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          <label className="block text-sm">Language
            <select value={user.language} onChange={e => { db.write(dd => { dd.users.find(x => x.id === user.id)!.language = e.target.value; }); force(x => x + 1); }} className="mt-1 w-full rounded-xl border px-3 py-2">
              <option value="en">English</option><option value="hi">हिन्दी (soon)</option><option value="pa">ਪੰਜਾਬੀ (soon)</option>
            </select></label>
          <label className="block text-sm">Farm unit
            <select value={farm?.unit ?? 'acre'} onChange={e => { if (farm) { db.write(dd => { dd.farms.find(x => x.id === farm.id)!.unit = e.target.value as 'acre' | 'hectare'; }); force(x => x + 1); } }} className="mt-1 w-full rounded-xl border px-3 py-2">
              <option value="acre">Acre</option><option value="hectare">Hectare</option>
            </select></label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => { db.write(dd => { dd.activeFarmId = null; dd.sessionUserId = null; }); window.location.href = '/'; }}>Logout</Button>
          <Button variant="ghost" onClick={() => { if (confirm('Delete all local demo data?')) { db.reset(); window.location.href = '/'; } }}>Delete my data</Button>
        </div>
        <p className="mt-2 text-xs text-charcoal-600">Privacy: data stored locally in this demo build. Production uses Postgres + server authZ (users access only their farms).</p>
      </Card>
      <Card>
        <p className="font-bold">Integrations (env)</p>
        <pre className="mt-2 overflow-x-auto rounded-md bg-forest-950 p-3 text-xs text-cream-100">{`VITE_GOV_API_KEY=       # data.gov.in key for live mandi
VITE_GOV_RESOURCE_ID=  # daily mandi resource id
VITE_WEATHER_API_KEY=  # weather provider
VITE_LLM_ENDPOINT=     # server LLM proxy (never expose keys in browser)`}</pre>
      </Card>
    </div>
  );
}
