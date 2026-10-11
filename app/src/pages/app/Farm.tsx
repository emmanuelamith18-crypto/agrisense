import { useState } from 'react';
import { Card, Button, Input, Select, SectionTitle, Empty } from '../../components/ui';
import { IRRIGATION, SOIL_TYPES, STATES, CROPS } from '../../lib/data';
import { activeFarm, currentUser, db, nowISO, uid } from '../../lib/store';

export function FarmPage() {
  const d = db.read();
  const user = currentUser();
  const farm = activeFarm();
  const [, force] = useState(0);
  const [showNew, setShowNew] = useState(false);
  const [nf, setNf] = useState({ name: '', size: '2', unit: 'acre', soilType: 'Loamy', irrigation: 'Tube Well', state: 'Punjab', district: '' });

  if (!user) return null;
  const farms = d.farms.filter(f => f.userId === user.id);

  const create = () => {
    db.write(dd => {
      const id = uid('farm_');
      dd.farms.push({ id, userId: user.id, name: nf.name || 'My Farm', size: Number(nf.size) || 1, unit: nf.unit as 'acre' | 'hectare', soilType: nf.soilType, irrigation: nf.irrigation, state: nf.state, district: nf.district, createdAt: nowISO() });
      dd.activeFarmId = id;
    });
    setShowNew(false); force(x => x + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <SectionTitle kicker="My Farm" title="Farms & fields" />
        <Button variant="outline" onClick={() => setShowNew(!showNew)}>+ New farm</Button>
      </div>
      {showNew && (
        <Card><div className="grid gap-3 sm:grid-cols-3">
          <Input label="Farm name" value={nf.name} onChange={e => setNf({ ...nf, name: e.target.value })} />
          <Input label="Size" type="number" value={nf.size} onChange={e => setNf({ ...nf, size: e.target.value })} />
          <Select label="Unit" value={nf.unit} onChange={e => setNf({ ...nf, unit: e.target.value })}>
            <option value="acre">Acre</option><option value="hectare">Hectare</option>
          </Select>
          <Select label="Soil" value={nf.soilType} onChange={e => setNf({ ...nf, soilType: e.target.value })}>{SOIL_TYPES.map(s => <option key={s}>{s}</option>)}</Select>
          <Select label="Irrigation" value={nf.irrigation} onChange={e => setNf({ ...nf, irrigation: e.target.value })}>{IRRIGATION.map(s => <option key={s}>{s}</option>)}</Select>
          <Select label="State" value={nf.state} onChange={e => setNf({ ...nf, state: e.target.value })}>{STATES.map(s => <option key={s}>{s}</option>)}</Select>
        </div>
          <div className="mt-3"><Button onClick={create}>Save farm</Button></div></Card>
      )}
      {farms.length === 0 && <Empty title="No farms" hint="Create your first farm above." />}
      {farms.map(f => (
        <Card key={f.id} className={farm?.id === f.id ? 'outline outline-2 outline-amber-600' : ''}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><p className="font-semibold">{f.name}</p>
              <p className="text-sm text-charcoal-600">{f.size} {f.unit} · {f.soilType} · {f.irrigation} · {f.district || f.state}</p></div>
            <Button variant={farm?.id === f.id ? 'primary' : 'outline'} onClick={() => { db.write(dd => { dd.activeFarmId = f.id; }); force(x => x + 1); }}>
              {farm?.id === f.id ? 'Active ✓' : 'Switch'}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function PlannerPage() {
  const [crop, setCrop] = useState('Rice');
  const c = CROPS[crop];
  const [other, setOther] = useState('Wheat');

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Crop Planner · Free" title="Basic crop planner" sub="Growing requirements for Rice, Wheat, Maize." />
      <div className="flex gap-2">
        {Object.keys(CROPS).map(k => (
          <button key={k} onClick={() => setCrop(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${crop === k ? 'bg-forest-900 text-white' : 'bg-white border'}`}>{k}</button>
        ))}
      </div>
      <Card>
        <p className="text-xl font-semibold">{crop}</p>
        <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
          <p><b>Season:</b> {c.season}</p><p><b>Duration:</b> {c.duration}</p>
          <p><b>Water:</b> {c.water}</p><p><b>Soil:</b> {c.soil}</p>
          <p><b>Temp:</b> {c.temp}</p><p><b>pH:</b> {c.ph}</p>
          <p><b>Cost/acre:</b> ₹{c.costPerAcre.toLocaleString('en-IN')}</p><p><b>Yield/acre:</b> {c.yieldPerAcre}</p>
        </div>
        <ul className="mt-2 list-disc pl-5 text-sm">{c.tips.map(t => <li key={t}>{t}</li>)}</ul>
      </Card>
      <SectionTitle title="Smart crop comparison · Premium" sub="Side-by-side cost, yield and profit." />
      <div className="flex gap-2 items-center">
        <span className="text-sm">Compare {crop} vs</span>
        <select value={other} onChange={e => setOther(e.target.value)} className="rounded-xl border px-3 py-2 text-sm">
          {Object.keys(CROPS).filter(k => k !== crop).map(k => <option key={k}>{k}</option>)}
        </select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[crop, other].map(k => {
          const v = CROPS[k];
          return <Card key={k}><p className="font-semibold">{k}</p>
            <p className="text-sm">Cost/acre: ₹{v.costPerAcre.toLocaleString('en-IN')}</p>
            <p className="text-sm">Yield: {v.yieldPerAcre}</p><p className="text-sm">Water: {v.water}</p></Card>;
        })}
      </div>
    </div>
  );
}
