import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wheat, ArrowRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, Empty, SectionTitle, Badge, DemoBanner, Button, StatStrip, StatStripSkeleton, ChartSkeleton, CardSkeleton } from '../../components/ui';
import { FirstRunGuide, GuideReopen } from '../../components/FirstRunGuide';
import { activeFarm, currentUser, db, inr } from '../../lib/store';
import { financeSummary } from '../../lib/data';

export default function Overview() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 550);
    return () => clearTimeout(t);
  }, []);

  const d = db.read();
  const user = currentUser();
  const farm = activeFarm();
  if (!farm) return <Empty title="No farm yet" hint="Tell us where you farm and we will set up your dashboard — it takes about two minutes." action={<Button to="/app/farm">Set up my farm</Button>} />;

  const fields = d.fields.filter(f => f.farmId === farm.id && f.status === 'active');
  const sensors = d.sensors.filter(s => s.farmId === farm.id);
  const readings = d.readings.filter(r => sensors.some(s => s.id === r.sensorId)).slice(-20);
  const expenses = d.expenses.filter(e => e.farmId === farm.id);
  const incomes = d.incomes.filter(i => i.farmId === farm.id);
  const acts = d.activities.filter(a => fields.some(f => f.id === a.fieldId) && !a.done).slice(0, 5);
  const fin = financeSummary(expenses, incomes);
  const latest = readings[readings.length - 1];

  const chart = useMemo(() => readings.map(r => ({
    t: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    moisture: r.soilMoisture, temp: r.soilTemperature,
  })), [readings]);

  const pie = useMemo(() => {
    const m = new Map<string, number>();
    expenses.forEach(e => m.set(e.category, (m.get(e.category) ?? 0) + e.amount));
    return [...m.entries()].map(([name, value]) => ({ name, value }));
  }, [expenses]);

  if (loading) {
    return (
      <div className="space-y-5 animate-page-in">
        <SectionTitle kicker="Overview" title={`${farm.name} · ${farm.size} ${farm.unit}`} sub="Pulling together your latest soil, tasks and money…" />
        <StatStripSkeleton />
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7"><ChartSkeleton /></div>
          <div className="lg:col-span-5"><ChartSkeleton /></div>
        </div>
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7"><CardSkeleton lines={4} /></div>
          <div className="lg:col-span-5"><CardSkeleton lines={3} /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-page-in">
      {user && <FirstRunGuide userId={user.id} userName={user.name} />}
      <SectionTitle kicker="Overview" title={`${farm.name} · ${farm.size} ${farm.unit}`} sub={`${farm.district || farm.state} · ${farm.soilType} soil · ${farm.irrigation}`} />
      <DemoBanner text="Sensor + market widgets below use SIMULATED / SAMPLE data until live integrations are configured. Live readings will be labelled LIVE." />

      <StatStrip items={[
        { label: 'Soil Moisture', value: latest ? `${latest.soilMoisture}%` : '—', note: latest?.simulated ? 'SIMULATED' : 'LIVE', accent: true },
        { label: 'Soil Temp', value: latest ? `${latest.soilTemperature}°C` : '—', note: 'Sensor' },
        { label: 'Soil pH', value: latest ? `${latest.soilPH}` : '—', note: 'Sensor' },
        { label: 'Est. Profit', value: `${fin.profit >= 0 ? '▲' : '▼'} ${inr(Math.abs(fin.profit))}`, note: fin.profit >= 0 ? 'Above costs so far' : 'Below costs so far' },
      ]} />

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-xl font-semibold">Recent soil readings</p>
            {latest && <Badge tone={latest.simulated ? 'accent' : 'pine'}>{latest.simulated ? 'Simulated' : 'Live'}</Badge>}
          </div>
          {chart.length === 0 ? <Empty title="No readings yet" hint="Head to Soil Monitoring and run the simulator once — you will see a day of readings here." /> : (
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={chart}>
                <XAxis dataKey="t" tick={{ fontSize: 10 }} interval={4} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="moisture" stroke="#17452a" strokeWidth={2} dot={false} name="Moisture %" />
                <Line type="monotone" dataKey="temp" stroke="#d97706" strokeWidth={2} strokeDasharray="5 3" dot={false} name="Temp °C" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card className="lg:col-span-5">
          <p className="font-display text-xl font-semibold">Where the money went</p>
          {pie.length === 0 ? <Empty title="No expenses yet" hint="Add two or three in the Financial Planner and this chart fills in." /> : (
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie data={pie} dataKey="value" nameKey="name" outerRadius={80} label>
                  {pie.map((_, i) => <Cell key={i} fill={['#17452a', '#2f6b3c', '#7fb069', '#dde7d2', '#d97706'][i % 5]} />)}
                </Pie>
                <Tooltip formatter={(v) => inr(Number(v ?? 0))} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <p className="font-display text-xl font-semibold">Fields ({fields.length})</p>
          {fields.length === 0 ? <p className="mt-2 text-sm">No fields yet. <Link to="/app/crops" className="underline">Add your first field</Link>.</p> :
            <div className="mt-2 divide-y divide-forest-900/10 border-y border-forest-900/10">
              {fields.slice(0, 4).map(f => (
                <p key={f.id} className="flex items-center gap-2 py-2 text-sm"><Wheat size={15} className="shrink-0 text-forest-700" /> <span className="font-semibold">{f.crop}</span> — {f.name} · {f.stage}</p>
              ))}
            </div>}
          <p className="mt-4 font-display text-xl font-semibold">Up next</p>
          {acts.length === 0 ? <p className="mt-1 text-sm text-charcoal-600">Nothing scheduled. <Link to="/app/crops" className="underline">Plan your first task</Link>.</p> :
            <div className="mt-1 divide-y divide-forest-900/10 border-y border-forest-900/10">
              {acts.map(a => <p key={a.id} className="py-2 text-sm">• {a.title} — {a.dueDate}</p>)}
            </div>}
        </Card>
        <Card className="lg:col-span-5">
          <p className="font-display text-xl font-semibold">Money so far</p>
          <div className="mt-2 divide-y divide-forest-900/10 border-y border-forest-900/10 text-sm">
            <p className="flex justify-between py-2"><span className="text-charcoal-600">Spent</span><b>{inr(fin.totalCost)}</b></p>
            <p className="flex justify-between py-2"><span className="text-charcoal-600">Earned</span><b>{inr(fin.actualRevenue)}</b></p>
            <p className="flex justify-between py-2"><span className="text-charcoal-600">Balance</span><b>{fin.profit >= 0 ? '▲' : '▼'} {inr(Math.abs(fin.profit))}</b></p>
          </div>
          <Link to="/app/finance" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-forest-800 transition-all hover:gap-2">Open the planner <ArrowRight size={15} /></Link>
          {user && <div className="mt-4 border-t border-forest-900/10 pt-3"><GuideReopen userId={user.id} /></div>}
        </Card>
      </div>
    </div>
  );
}
