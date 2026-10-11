import { useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, Button, Input, Select, SectionTitle, Badge, Empty, DemoBanner } from '../../components/ui';
import { activeFarm, db, nowISO, uid } from '../../lib/store';

export default function SoilPage() {
  const d = db.read();
  const farm = activeFarm();
  const [, force] = useState(0);
  const [name, setName] = useState('');
  const [simCount, setSimCount] = useState('24');

  if (!farm) return <Empty title="No farm" hint="Create a farm first." />;
  const sensors = d.sensors.filter(s => s.farmId === farm.id);
  const sel = sensors[0];
  const readings = d.readings.filter(r => r.sensorId === sel?.id).slice(-60);
  const latest = readings[readings.length - 1];

  const register = () => {
    const n = sensors.length + 1;
    db.write(dd => {
      dd.sensors.push({
        id: uid('sen_'), farmId: farm.id, name: name || `Field Sensor ${n}`,
        deviceId: `AS-SENSOR-${String(Math.floor(Math.random() * 900) + 100)}`,
        status: 'simulated', moistureThresholdLow: 20, moistureThresholdHigh: 60,
        supports: { moisture: true, temperature: true, ph: true }, createdAt: nowISO(),
      });
    });
    setName(''); force(x => x + 1);
  };

  const simulate = () => {
    if (!sel) return;
    const n = Math.min(Number(simCount) || 1, 100);
    const t = Date.now();
    db.write(dd => {
      for (let i = 0; i < n; i++) {
        dd.readings.push({
          id: uid('rd_'), sensorId: sel.id,
          soilMoisture: Math.round((32 + Math.random() * 14 - 7) * 10) / 10,
          soilTemperature: Math.round((27 + Math.random() * 4 - 2) * 10) / 10,
          soilPH: Math.round((6.4 + (Math.random() - 0.5) * 0.6) * 10) / 10,
          timestamp: new Date(t - (n - i) * 3600_000).toISOString(), simulated: true,
        });
      }
      const s = dd.sensors.find(x => x.id === sel.id)!;
      s.status = 'simulated';
    });
    force(x => x + 1);
  };

  const alert = latest && sel && (latest.soilMoisture < sel.moistureThresholdLow || latest.soilMoisture > sel.moistureThresholdHigh)
    ? `Moisture ${latest.soilMoisture}% outside threshold ${sel.moistureThresholdLow}–${sel.moistureThresholdHigh}%`
    : null;

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Soil Monitoring" title="IoT soil monitoring" sub="ESP32-ready ingestion layer. Only moisture is measured by the low-cost probe — temp/pH shown as simulated until capable hardware is registered." />
      <DemoBanner text="SIMULATOR ACTIVE — all readings below are simulated test data, kept separate from real device data." />

      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <Input label="Sensor name" value={name} onChange={e => setName(e.target.value)} placeholder="Field Sensor" />
          <div className="flex items-end gap-2">
            <Button onClick={register}>Register sensor</Button>
          </div>
          <div className="ml-auto flex items-end gap-2">
            <Input label="Hours to simulate" type="number" value={simCount} onChange={e => setSimCount(e.target.value)} />
            <Button variant="outline" onClick={simulate}>▶ Run simulator</Button>
          </div>
        </div>
      </Card>

      {sensors.length === 0 && <Empty title="No sensors" hint="Register a sensor above to begin." />}
      {sel && (
        <>
          <div className="grid gap-px overflow-hidden rounded-lg border border-forest-900/15 bg-forest-900/15 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white px-5 py-4"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal-600">Sensor</p><p className="mt-1 font-display text-xl font-semibold">{sel.name}</p><p className="text-xs text-charcoal-600">{sel.deviceId}</p><span className="mt-1 inline-block"><Badge tone="accent">{sel.status.toUpperCase()}</Badge></span></div>
            <div className="bg-white px-5 py-4 lg:col-span-1"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal-600">Moisture</p><p className="mt-1 font-display text-4xl font-semibold text-amber-700">{latest?.soilMoisture ?? '—'}<span className="text-xl">%</span></p><p className="mt-0.5 text-xs text-charcoal-600">Threshold {sel.moistureThresholdLow}–{sel.moistureThresholdHigh}%</p></div>
            <div className="bg-white px-5 py-4"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal-600">Temperature</p><p className="mt-1 font-display text-3xl font-semibold">{latest?.soilTemperature ?? '—'}°C</p></div>
            <div className="bg-white px-5 py-4"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal-600">pH</p><p className="mt-1 font-display text-3xl font-semibold">{latest?.soilPH ?? '—'}</p><p className="text-xs text-charcoal-600">{latest ? new Date(latest.timestamp).toLocaleString() : ''}</p></div>
          </div>
          {alert && <div className="flex items-start gap-2 rounded-md border border-amber-700/30 border-l-4 border-l-amber-600 bg-amber-50 p-3 text-sm text-amber-900"><TriangleAlert size={15} className="mt-0.5 shrink-0" /> Threshold alert: {alert}</div>}
          <Card>
            <p className="font-bold">History {latest?.simulated ? '(SIMULATED)' : '(LIVE)'}</p>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={readings.map(r => ({ t: new Date(r.timestamp).toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), m: r.soilMoisture, p: r.soilPH, tp: r.soilTemperature }))}>
                <XAxis dataKey="t" tick={{ fontSize: 9 }} interval={8} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="m" stroke="#17452a" strokeWidth={2} dot={false} name="Moisture %" />
                <Line type="monotone" dataKey="tp" stroke="#d97706" strokeWidth={2} strokeDasharray="5 3" dot={false} name="Temp °C" />
                <Line type="monotone" dataKey="p" stroke="#55614f" strokeWidth={1.5} strokeDasharray="2 3" dot={false} name="pH" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <p className="font-bold">Device ingestion (for ESP32 firmware)</p>
            <pre className="mt-2 overflow-x-auto rounded-md bg-forest-950 p-3 text-xs text-cream-100">{`POST /api/sensors/${sel.deviceId}/readings
Authorization: Bearer <device-token>
{"deviceId":"${sel.deviceId}","soilMoisture":34.5,"soilTemperature":27.2,"soilPH":6.4,"timestamp":"ISO-8601"}`}</pre>
            <div className="mt-2 flex gap-2">
              <Select label="Low threshold" value={sel.moistureThresholdLow} onChange={e => { db.write(dd => { dd.sensors.find(x => x.id === sel.id)!.moistureThresholdLow = Number(e.target.value); }); force(x => x + 1); }}>
                {[10, 15, 20, 25, 30].map(v => <option key={v} value={v}>{v}%</option>)}
              </Select>
              <Select label="High threshold" value={sel.moistureThresholdHigh} onChange={e => { db.write(dd => { dd.sensors.find(x => x.id === sel.id)!.moistureThresholdHigh = Number(e.target.value); }); force(x => x + 1); }}>
                {[50, 60, 70, 80].map(v => <option key={v} value={v}>{v}%</option>)}
              </Select>
              <div className="flex items-end"><Button variant="outline" onClick={() => { db.write(dd => { dd.sensors = dd.sensors.filter(x => x.id !== sel.id); dd.readings = dd.readings.filter(r => r.sensorId !== sel.id); }); force(x => x + 1); }}>Remove</Button></div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
