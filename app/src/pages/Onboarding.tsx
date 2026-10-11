import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Input, Select, SectionTitle } from '../components/ui';
import { IRRIGATION, SOIL_TYPES, STATES } from '../lib/data';
import { currentUser, db, nowISO, uid } from '../lib/store';
import { ThemeToggle } from '../components/Layout';

export default function Onboarding() {
  const nav = useNavigate();
  const user = currentUser();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    language: 'en', state: 'Punjab', district: '', farmName: '',
    size: '2', unit: 'acre' as 'acre' | 'hectare', soil: 'Loamy',
    irrigation: 'Tube Well', crop: 'Wheat', sowing: '', sensor: 'simulator',
  });
  if (!user) return <div className="p-10">Please sign up first.</div>;

  const next = () => setStep(s => Math.min(s + 1, 2));
  const back = () => setStep(s => Math.max(s - 1, 0));
  const finish = (skip = false) => {
    db.write(d => {
      const u = d.users.find(x => x.id === user.id)!;
      u.language = f.language; u.state = f.state; u.district = f.district;
      const farmId = uid('farm_');
      d.farms.push({
        id: farmId, userId: user.id, name: skip ? 'My Farm' : (f.farmName || 'My Farm'),
        size: Number(f.size) || 1, unit: f.unit, soilType: f.soil, irrigation: f.irrigation,
        state: f.state, district: f.district, createdAt: nowISO(),
      });
      d.activeFarmId = farmId;
      if (!skip && f.crop) {
        const fieldId = uid('fld_');
        d.fields.push({
          id: fieldId, farmId, name: 'Field 1', area: Number(f.size) || 1,
          crop: f.crop, variety: '', sowingDate: f.sowing, expectedHarvest: '', stage: 'Sowing', status: 'active',
        });
      }
      d.sessionUserId = user.id;
    });
    const d = db.read();
    if (d.activeFarmId) import('../lib/store').then(m => m.seedDemo(user.id, d.activeFarmId!));
    nav('/app');
  };

  return (
    <div className="mx-auto max-w-2xl p-4 py-10">
      <div className="mb-2 flex justify-end"><ThemeToggle /></div>
      <SectionTitle kicker={`Step ${step + 1} of 3`} title={step === 0 ? 'Where do you farm?' : step === 1 ? 'Tell us about your farm' : 'Crop & sensor'} />
      <Card className="mt-4">
        {step === 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Preferred language" value={f.language} onChange={e => setF({ ...f, language: e.target.value })}>
              <option value="en">English</option><option value="hi">हिन्दी (coming soon)</option>
              <option value="pa">ਪੰਜਾਬੀ (coming soon)</option><option value="mr">मराठी (coming soon)</option>
            </Select>
            <Select label="State" value={f.state} onChange={e => setF({ ...f, state: e.target.value })}>
              {STATES.map(s => <option key={s}>{s}</option>)}
            </Select>
            <Input label="District" value={f.district} onChange={e => setF({ ...f, district: e.target.value })} placeholder="e.g. Ludhiana" />
          </div>
        )}
        {step === 1 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Farm name" value={f.farmName} onChange={e => setF({ ...f, farmName: e.target.value })} placeholder="e.g. Green Acres" />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Farm size" type="number" value={f.size} onChange={e => setF({ ...f, size: e.target.value })} />
              <Select label="Unit" value={f.unit} onChange={e => setF({ ...f, unit: e.target.value as 'acre' | 'hectare' })}>
                <option value="acre">Acre</option><option value="hectare">Hectare</option>
              </Select>
            </div>
            <Select label="Soil type (if known)" value={f.soil} onChange={e => setF({ ...f, soil: e.target.value })}>
              {SOIL_TYPES.map(s => <option key={s}>{s}</option>)}
            </Select>
            <Select label="Irrigation" value={f.irrigation} onChange={e => setF({ ...f, irrigation: e.target.value })}>
              {IRRIGATION.map(s => <option key={s}>{s}</option>)}
            </Select>
          </div>
        )}
        {step === 2 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Current crop" value={f.crop} onChange={e => setF({ ...f, crop: e.target.value })}>
              <option>Rice</option><option>Wheat</option><option>Maize</option><option value="">None yet</option>
            </Select>
            <Input label="Sowing date (optional)" type="date" value={f.sowing} onChange={e => setF({ ...f, sowing: e.target.value })} />
            <Select label="IoT sensors" value={f.sensor} onChange={e => setF({ ...f, sensor: e.target.value })}>
              <option value="simulator">Simulator (recommended to start)</option>
              <option value="none">None yet</option>
              <option value="physical">I have a physical device</option>
            </Select>
          </div>
        )}
        <div className="mt-5 flex justify-between">
          <Button variant="ghost" onClick={back}>Back</Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => finish(true)}>Skip</Button>
            {step < 2 ? <Button onClick={next}>Continue</Button> : <Button onClick={() => finish(false)}>Finish → Dashboard</Button>}
          </div>
        </div>
      </Card>
    </div>
  );
}
