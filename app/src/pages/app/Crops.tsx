import { useState } from 'react';
import { Check } from 'lucide-react';
import { Card, Button, Input, Select, SectionTitle, Badge, Empty } from '../../components/ui';
import { activeFarm, db, uid } from '../../lib/store';

export default function CropsPage() {
  const d = db.read();
  const farm = activeFarm();
  const [, force] = useState(0);
  const [nf, setNf] = useState({ name: 'Field 1', crop: 'Wheat', variety: '', sowing: '', harvest: '', area: '2' });
  const [act, setAct] = useState({ fieldId: '', title: '', type: 'irrigation', due: '' });

  if (!farm) return <Empty title="No farm" hint="Create a farm first." />;
  const fields = d.fields.filter(f => f.farmId === farm.id);
  if (!act.fieldId && fields[0]) setAct({ ...act, fieldId: fields[0].id });
  const acts = d.activities.filter(a => fields.some(f => f.id === a.fieldId));

  const addField = () => {
    db.write(dd => {
      dd.fields.push({
        id: uid('fld_'), farmId: farm.id, name: nf.name, area: Number(nf.area) || 1,
        crop: nf.crop, variety: nf.variety, sowingDate: nf.sowing, expectedHarvest: nf.harvest,
        stage: 'Sowing', status: 'active',
      });
    });
    force(x => x + 1);
  };

  const addAct = () => {
    if (!act.fieldId || !act.title) return;
    db.write(dd => {
      dd.activities.push({ id: uid('act_'), fieldId: act.fieldId, title: act.title, type: act.type as never, dueDate: act.due || new Date().toISOString().slice(0, 10), done: false });
    });
    setAct({ ...act, title: '' }); force(x => x + 1);
  };

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Crop Management" title="Fields, cycles & reminders" sub="Timeline per crop cycle + calendar of upcoming tasks." />
      <Card>
        <p className="font-bold">Add field / crop cycle</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          <Input label="Field name" value={nf.name} onChange={e => setNf({ ...nf, name: e.target.value })} />
          <Select label="Crop" value={nf.crop} onChange={e => setNf({ ...nf, crop: e.target.value })}><option>Rice</option><option>Wheat</option><option>Maize</option></Select>
          <Input label="Variety" value={nf.variety} onChange={e => setNf({ ...nf, variety: e.target.value })} />
          <Input label="Area" type="number" value={nf.area} onChange={e => setNf({ ...nf, area: e.target.value })} />
          <Input label="Sowing" type="date" value={nf.sowing} onChange={e => setNf({ ...nf, sowing: e.target.value })} />
          <Input label="Expected harvest" type="date" value={nf.harvest} onChange={e => setNf({ ...nf, harvest: e.target.value })} />
        </div>
        <div className="mt-3"><Button onClick={addField}>Add field</Button></div>
      </Card>

      {fields.length === 0 && <Empty title="No fields" hint="Add your first field above." />}
      <div className="grid gap-3 md:grid-cols-2">
        {fields.map(f => (
          <Card key={f.id}>
            <div className="flex justify-between"><p className="font-semibold">{f.name} · {f.crop}</p>
              <Badge tone={f.status === 'active' ? 'pine' : 'neutral'}>{f.status}</Badge></div>
            <p className="text-sm text-charcoal-600">{f.area} acre · {f.variety || 'local variety'} · {f.sowingDate || '—'} → {f.expectedHarvest || '—'}</p>
            <div className="mt-2 flex gap-1 text-[11px]">
              {['Sowing', 'Tillering', 'Flowering', 'Grain-fill', 'Harvest'].map(s => (
                <button key={s} onClick={() => { db.write(dd => { dd.fields.find(x => x.id === f.id)!.stage = s; }); force(x => x + 1); }}
                  className={`rounded border px-2 py-1 ${f.stage === s ? 'border-forest-900 bg-forest-900 text-white' : 'border-forest-900/20 bg-white hover:border-forest-900/50'}`}>{s}</button>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <Button variant="ghost" onClick={() => { db.write(dd => { dd.fields.find(x => x.id === f.id)!.status = f.status === 'active' ? 'archived' : 'active'; }); force(x => x + 1); }}>
                {f.status === 'active' ? 'Archive' : 'Restore'}
              </Button>
            </div>
            <div className="mt-2 border-t pt-2">
              <p className="text-xs font-bold uppercase">Timeline</p>
              {acts.filter(a => a.fieldId === f.id).map(a => (
                <p key={a.id} className="text-sm">• {a.title} — {a.dueDate} {a.done ? <span className="inline-flex items-center gap-1 font-semibold text-forest-700"><Check size={14} /> done</span> : <button className="underline" onClick={() => { db.write(dd => { dd.activities.find(x => x.id === a.id)!.done = true; }); force(x => x + 1); }}>mark done</button>}</p>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <p className="font-bold">Schedule reminder (Crop Care · Premium)</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-4">
          <Select label="Field" value={act.fieldId} onChange={e => setAct({ ...act, fieldId: e.target.value })}>
            {fields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </Select>
          <Input label="Task" value={act.title} onChange={e => setAct({ ...act, title: e.target.value })} placeholder="e.g. 2nd irrigation" />
          <Select label="Type" value={act.type} onChange={e => setAct({ ...act, type: e.target.value })}>
            <option value="irrigation">Irrigation</option><option value="fertilizer">Fertilizer</option>
            <option value="inspection">Inspection</option><option value="pest">Pest</option><option value="harvest">Harvest</option>
          </Select>
          <Input label="Due" type="date" value={act.due} onChange={e => setAct({ ...act, due: e.target.value })} />
        </div>
        <div className="mt-3"><Button onClick={addAct}>Add reminder</Button></div>
      </Card>
    </div>
  );
}
