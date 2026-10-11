import { useState } from 'react';
import { Card, Button, Input, Select, SectionTitle, Badge, DemoBanner, Empty } from '../../components/ui';
import { activeFarm, db, nowISO, uid } from '../../lib/store';
import { generateAdvice } from '../../lib/advisor';

export default function AdvisorPage() {
  const d = db.read();
  const farm = activeFarm();
  const [, force] = useState(0);
  const [f, setF] = useState({ crop: 'Wheat', soil: farm?.soilType ?? 'Loamy', moisture: '34', ph: '6.4', temp: '27', irrigation: farm?.irrigation ?? 'Tube Well', stage: 'Tillering', sowing: '', symptoms: '', location: farm?.district ?? '' });
  const [follow, setFollow] = useState('');
  const [chat, setChat] = useState<string[]>([]);

  if (!farm) return <Empty title="No farm" hint="Create a farm first." />;
  const history = d.advice.filter(a => a.farmId === farm.id).slice().reverse();

  const ask = () => {
    const r = generateAdvice({ ...f, district: f.location });
    db.write(dd => {
      dd.advice.push({
        id: uid('ad_'), farmId: farm.id, inputs: { ...f },
        summary: r.summary, soilSuitability: r.soilSuitability, irrigation: r.irrigation,
        fertilizer: r.fertilizer, care: r.care, risks: r.risks, nextSteps: r.nextSteps,
        confidence: r.confidence, createdAt: nowISO(), demoMode: true,
      });
    });
    force(x => x + 1);
  };

  const sendFollow = () => {
    if (!follow.trim()) return;
    setChat(c => [...c, 'You: ' + follow, 'Advisor (demo): Noted — ' + follow.slice(0, 80) + '. General tip: keep logging moisture + growth stage; confirm chemical doses with your local agri officer.']);
    setFollow('');
  };

  return (
    <div className="space-y-4">
      <SectionTitle kicker="AI Crop Advisor" title="Ask for tailored guidance" sub="Distinguishes measured facts from assumptions. Demo mode until server LLM key is configured." />
      <DemoBanner text="DEMO MODE — rule-based advice, not a live LLM call. Never invents sensor/weather/market readings." />
      <Card>
        <div className="grid gap-3 sm:grid-cols-3">
          <Select label="Crop" value={f.crop} onChange={e => setF({ ...f, crop: e.target.value })}><option>Rice</option><option>Wheat</option><option>Maize</option></Select>
          <Input label="Location / district" value={f.location} onChange={e => setF({ ...f, location: e.target.value })} />
          <Select label="Soil" value={f.soil} onChange={e => setF({ ...f, soil: e.target.value })}><option>Alluvial</option><option>Black (Regur)</option><option>Red</option><option>Loamy</option><option>Clay</option><option>Sandy</option></Select>
          <Input label="Moisture %" value={f.moisture} onChange={e => setF({ ...f, moisture: e.target.value })} />
          <Input label="pH" value={f.ph} onChange={e => setF({ ...f, ph: e.target.value })} />
          <Input label="Temp °C" value={f.temp} onChange={e => setF({ ...f, temp: e.target.value })} />
          <Select label="Irrigation" value={f.irrigation} onChange={e => setF({ ...f, irrigation: e.target.value })}><option>Tube Well</option><option>Canal</option><option>Drip</option><option>Sprinkler</option><option>Rainfed</option></Select>
          <Input label="Growth stage" value={f.stage} onChange={e => setF({ ...f, stage: e.target.value })} />
          <Input label="Symptoms (optional)" value={f.symptoms} onChange={e => setF({ ...f, symptoms: e.target.value })} placeholder="e.g. yellow leaves" />
        </div>
        <div className="mt-3"><Button onClick={ask}>Get recommendations</Button></div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          {history.length === 0 && <Empty title="No advice yet" hint="Fill inputs above and request recommendations." />}
          {history.map(a => (
            <Card key={a.id}>
              <div className="flex items-center gap-2"><Badge tone="accent">DEMO</Badge><span className="text-xs text-charcoal-600">{new Date(a.createdAt).toLocaleString()}</span></div>
              <p className="mt-2 text-sm"><b>Summary:</b> {a.summary}</p>
              <p className="text-sm"><b>Soil:</b> {a.soilSuitability}</p>
              <p className="text-sm"><b>Irrigation:</b> {a.irrigation}</p>
              <p className="text-sm"><b>Fertilizer:</b> {a.fertilizer}</p>
              <p className="text-sm"><b>Care:</b> {a.care}</p>
              <p className="text-sm"><b>Risks:</b> {a.risks}</p>
              <p className="text-sm"><b>Next:</b> {a.nextSteps}</p>
              <p className="text-xs text-charcoal-600"><b>Confidence:</b> {a.confidence}</p>
            </Card>
          ))}
        </div>
        <Card>
          <p className="font-bold">Follow-up chat</p>
          <div className="mt-2 h-64 overflow-y-auto rounded-xl bg-cream-100 p-3 text-sm">
            {chat.length === 0 ? <p className="text-charcoal-600">Ask a follow-up, e.g. “When should I irrigate next?”</p> : chat.map((m, i) => <p key={i} className="mb-2 rounded-lg bg-white p-2">{m}</p>)}
          </div>
          <div className="mt-2 flex gap-2">
            <Input value={follow} onChange={e => setFollow(e.target.value)} placeholder="Type follow-up…" />
            <Button onClick={sendFollow}>Send</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
