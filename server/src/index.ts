import express from 'express';
import cors from 'cors';
import { read, write, uid, nowISO, hashPw } from './db.js';
import { userAuth, ownFarm } from './auth.js';
import { llmAdvice } from './advisor.js';
import { getMandi } from './market.js';

const app = express();
const PORT = Number(process.env.PORT ?? 8080);
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use((req, _res, next) => { console.log(`${new Date().toISOString()} ${req.method} ${req.path}`); next(); });

const need = (v: unknown, name: string) => {
  if (v === undefined || v === null || v === '') throw Object.assign(new Error(`Missing ${name}`), { status: 400 });
};

// ---------- health ----------
app.get('/api/health', (_req, res) => res.json({ ok: true, time: nowISO() }));

// ---------- auth ----------
app.post('/api/auth/signup', (req, res) => {
  try {
    const { name, email, password } = req.body ?? {};
    need(name, 'name'); need(email, 'email'); need(password, 'password');
    if (String(password).length < 6) { res.status(400).json({ error: 'Password min 6 chars' }); return; }
    const d = read();
    if (d.users.some(u => String(u.email).toLowerCase() === String(email).toLowerCase())) { res.status(409).json({ error: 'Email already registered' }); return; }
    const id = uid('u_');
    write(dd => {
      dd.users.push({ id, name, email, passwordHash: hashPw(String(password)), language: 'en', state: '', district: '', createdAt: nowISO() } as never);
      dd.tokens.push({ id: uid('tok_'), token: uid('tok_'), userId: id, createdAt: nowISO() } as never);
    });
    const token = String(read().tokens.filter(t => String(t.userId) === id).pop()?.token);
    res.json({ user: { id, name, email }, token });
  } catch (e: unknown) { res.status((e as { status?: number }).status ?? 500).json({ error: (e as Error).message }); }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const d = read();
  const u = d.users.find(u => String(u.email).toLowerCase() === String(email ?? '').toLowerCase() && String(u.passwordHash) === hashPw(String(password ?? '')));
  if (!u) { res.status(401).json({ error: 'Invalid email or password' }); return; }
  const token = uid('tok_');
  write(dd => { dd.tokens.push({ id: token, token, userId: String(u.id), createdAt: nowISO() } as never); });
  res.json({ user: { id: u.id, name: u.name, email: u.email }, token });
});

app.post('/api/auth/forgot', (req, res) => {
  // Demo: acknowledge without leaking account existence
  res.json({ ok: true, message: `If an account exists for ${req.body?.email ?? ''}, a reset link was sent.` });
});

// ---------- farms ----------
app.get('/api/farms', userAuth, (req, res) => {
  const userId = (req as unknown as { userId: string }).userId;
  res.json(read().farms.filter(f => String(f.userId) === userId));
});

app.post('/api/farms', userAuth, (req, res) => {
  try {
    const userId = (req as unknown as { userId: string }).userId;
    const { name, size, unit, soilType, irrigation, state, district } = req.body ?? {};
    need(name, 'name');
    const id = uid('farm_');
    write(dd => { dd.farms.push({ id, userId, name, size: Number(size) || 1, unit: unit ?? 'acre', soilType: soilType ?? '', irrigation: irrigation ?? '', state: state ?? '', district: district ?? '', createdAt: nowISO() } as never); });
    res.status(201).json({ id });
  } catch (e: unknown) { res.status(400).json({ error: (e as Error).message }); }
});

// ---------- fields / crop cycles ----------
app.get('/api/fields', userAuth, (req, res) => {
  const userId = (req as unknown as { userId: string }).userId;
  const d = read();
  const farmIds = d.farms.filter(f => String(f.userId) === userId).map(f => String(f.id));
  res.json(d.fields.filter(f => farmIds.includes(String(f.farmId))));
});

app.post('/api/fields', userAuth, (req, res) => {
  try {
    const userId = (req as unknown as { userId: string }).userId;
    const { farmId, name, crop, variety, sowingDate, expectedHarvest, area } = req.body ?? {};
    need(farmId, 'farmId'); need(name, 'name'); need(crop, 'crop');
    if (!ownFarm(userId, String(farmId))) { res.status(403).json({ error: 'Not your farm' }); return; }
    const id = uid('fld_');
    write(dd => { dd.fields.push({ id, farmId, name, area: Number(area) || 1, crop, variety: variety ?? '', sowingDate: sowingDate ?? '', expectedHarvest: expectedHarvest ?? '', stage: 'Sowing', status: 'active' } as never); });
    res.status(201).json({ id });
  } catch (e: unknown) { res.status(400).json({ error: (e as Error).message }); }
});

// ---------- sensors ----------
app.get('/api/sensors', userAuth, (req, res) => {
  const userId = (req as unknown as { userId: string }).userId;
  const d = read();
  const farmIds = d.farms.filter(f => String(f.userId) === userId).map(f => String(f.id));
  res.json(d.sensors.filter(s => farmIds.includes(String(s.farmId))));
});

app.post('/api/sensors/register', userAuth, (req, res) => {
  try {
    const userId = (req as unknown as { userId: string }).userId;
    const { farmId, name } = req.body ?? {};
    need(farmId, 'farmId');
    if (!ownFarm(userId, String(farmId))) { res.status(403).json({ error: 'Not your farm' }); return; }
    const id = uid('sen_');
    const deviceId = `AS-SENSOR-${Math.floor(Math.random() * 900) + 100}`;
    const deviceToken = 'dev_' + Math.random().toString(36).slice(2, 14);
    write(dd => { dd.sensors.push({ id, farmId, name: name || 'Field Sensor', deviceId, deviceToken, status: 'simulated', moistureThresholdLow: 20, moistureThresholdHigh: 60, createdAt: nowISO() } as never); });
    res.status(201).json({ id, deviceId, deviceToken });
  } catch (e: unknown) { res.status(400).json({ error: (e as Error).message }); }
});

// Device ingestion — device token auth, NOT user token
app.post('/api/sensors/:deviceId/readings', (req, res) => {
  const { deviceId } = req.params;
  const h = req.headers.authorization ?? '';
  const dev = h.startsWith('Bearer ') ? h.slice(7) : '';
  const d = read();
  const s = d.sensors.find(s => String(s.deviceId) === deviceId);
  if (!s) { res.status(404).json({ error: 'Unknown device' }); return; }
  if (String(s.deviceToken) !== dev) { res.status(401).json({ error: 'Invalid device token' }); return; }
  const { soilMoisture, soilTemperature, soilPH, timestamp } = req.body ?? {};
  const m = Number(soilMoisture);
  if (!Number.isFinite(m) || m < 0 || m > 100) { res.status(400).json({ error: 'soilMoisture 0–100 required' }); return; }
  const row = { id: uid('rd_'), sensorId: String(s.id), soilMoisture: m, soilTemperature: Number(soilTemperature ?? 0), soilPH: Number(soilPH ?? 0), timestamp: timestamp ?? nowISO(), simulated: false };
  write(dd => {
    dd.readings.push(row as never);
    (dd.sensors.find(x => String(x.id) === String(s.id)) as unknown as Record<string, unknown>).status = 'connected';
  });
  res.status(201).json({ ok: true, id: row.id });
});

app.get('/api/sensors/:id/readings', userAuth, (req, res) => {
  const userId = (req as unknown as { userId: string }).userId;
  const d = read();
  const s = d.sensors.find(s => String(s.id) === req.params.id);
  if (!s || !ownFarm(userId, String(s.farmId))) { res.status(404).json({ error: 'Sensor not found' }); return; }
  const limit = Math.min(Number(req.query.limit ?? 100), 1000);
  res.json(d.readings.filter(r => String(r.sensorId) === String(s.id)).slice(-limit));
});

app.post('/api/sensors/:id/simulate', userAuth, (req, res) => {
  const userId = (req as unknown as { userId: string }).userId;
  const d = read();
  const s = d.sensors.find(s => String(s.id) === req.params.id);
  if (!s || !ownFarm(userId, String(s.farmId))) { res.status(404).json({ error: 'Sensor not found' }); return; }
  const n = Math.min(Number(req.body?.hours ?? 24), 200);
  const t = Date.now();
  write(dd => {
    for (let i = 0; i < n; i++) {
      dd.readings.push({
        id: uid('rd_'), sensorId: String(s.id),
        soilMoisture: Math.round((32 + Math.random() * 14 - 7) * 10) / 10,
        soilTemperature: Math.round((27 + Math.random() * 4 - 2) * 10) / 10,
        soilPH: Math.round((6.4 + (Math.random() - 0.5) * 0.6) * 10) / 10,
        timestamp: new Date(t - (n - i) * 3600_000).toISOString(), simulated: true,
      } as never);
    }
  });
  res.json({ ok: true, generated: n, simulated: true });
});

// ---------- finance ----------
app.post('/api/expenses', userAuth, (req, res) => {
  try {
    const userId = (req as unknown as { userId: string }).userId;
    const { farmId, category, amount, date, notes } = req.body ?? {};
    need(farmId, 'farmId'); need(category, 'category'); need(amount, 'amount');
    if (!ownFarm(userId, String(farmId))) { res.status(403).json({ error: 'Not your farm' }); return; }
    const id = uid('ex_');
    write(dd => { dd.expenses.push({ id, farmId, category, amount: Number(amount), date: date ?? nowISO().slice(0, 10), notes: notes ?? '' } as never); });
    res.status(201).json({ id });
  } catch (e: unknown) { res.status(400).json({ error: (e as Error).message }); }
});

app.post('/api/income', userAuth, (req, res) => {
  try {
    const userId = (req as unknown as { userId: string }).userId;
    const { farmId, quantity, pricePerUnit, date } = req.body ?? {};
    need(farmId, 'farmId'); need(quantity, 'quantity'); need(pricePerUnit, 'pricePerUnit');
    if (!ownFarm(userId, String(farmId))) { res.status(403).json({ error: 'Not your farm' }); return; }
    const total = Number(quantity) * Number(pricePerUnit);
    const id = uid('in_');
    write(dd => { dd.incomes.push({ id, farmId, quantity: Number(quantity), unit: 'quintal', pricePerUnit: Number(pricePerUnit), total, date: date ?? nowISO().slice(0, 10) } as never); });
    res.status(201).json({ id, total });
  } catch (e: unknown) { res.status(400).json({ error: (e as Error).message }); }
});

app.get('/api/finance/summary', userAuth, (req, res) => {
  const userId = (req as unknown as { userId: string }).userId;
  const farmId = String(req.query.farmId ?? '');
  if (!ownFarm(userId, farmId)) { res.status(403).json({ error: 'Not your farm' }); return; }
  const d = read();
  const ex = d.expenses.filter(e => String(e.farmId) === farmId);
  const inc = d.incomes.filter(i => String(i.farmId) === farmId);
  const totalCost = ex.reduce((s, e) => s + Number(e.amount), 0);
  const revenue = inc.reduce((s, i) => s + Number(i.total), 0);
  res.json({ totalCost, revenue, profit: revenue - totalCost });
});

// ---------- advisory ----------
app.post('/api/advisory', userAuth, async (req, res) => {
  try {
    const userId = (req as unknown as { userId: string }).userId;
    const { farmId, inputs } = req.body ?? {};
    need(farmId, 'farmId'); need(inputs, 'inputs');
    if (!ownFarm(userId, String(farmId))) { res.status(403).json({ error: 'Not your farm' }); return; }
    const { data, demoMode } = await llmAdvice(inputs);
    const id = uid('ad_');
    write(dd => { dd.advice.push({ id, farmId, inputs, ...data, demoMode, createdAt: nowISO() } as never); });
    res.json({ id, ...data, demoMode });
  } catch (e: unknown) { res.status(500).json({ error: (e as Error).message }); }
});

app.get('/api/advisory', userAuth, (req, res) => {
  const userId = (req as unknown as { userId: string }).userId;
  const d = read();
  const farmIds = d.farms.filter(f => String(f.userId) === userId).map(f => String(f.id));
  res.json(d.advice.filter(a => farmIds.includes(String(a.farmId))).slice(-50));
});

// ---------- market ----------
app.get('/api/market', async (req, res) => {
  try {
    const r = await getMandi({
      commodity: String(req.query.commodity ?? '') || undefined,
      state: String(req.query.state ?? '') || undefined,
      limit: Math.min(Number(req.query.limit ?? 50), 500),
      refresh: req.query.refresh === '1',
    });
    res.json(r);
  } catch (e: unknown) { res.status(500).json({ error: (e as Error).message }); }
});

// ---------- activities / notifications ----------
app.get('/api/activities', userAuth, (req, res) => {
  const userId = (req as unknown as { userId: string }).userId;
  const d = read();
  const fieldIds = d.fields.filter(f => d.farms.some(fm => String(fm.id) === String(f.farmId) && String(fm.userId) === userId)).map(f => String(f.id));
  res.json(d.activities.filter(a => fieldIds.includes(String(a.fieldId))));
});

app.post('/api/activities', userAuth, (req, res) => {
  const { fieldId, title, type, dueDate } = req.body ?? {};
  if (!fieldId || !title) { res.status(400).json({ error: 'fieldId + title required' }); return; }
  const id = uid('act_');
  write(dd => { dd.activities.push({ id, fieldId, title, type: type ?? 'other', dueDate: dueDate ?? nowISO().slice(0, 10), done: false } as never); });
  res.status(201).json({ id });
});

app.get('/api/reports/finance.csv', userAuth, (req, res) => {
  const userId = (req as unknown as { userId: string }).userId;
  const farmId = String(req.query.farmId ?? '');
  if (!ownFarm(userId, farmId)) { res.status(403).json({ error: 'Not your farm' }); return; }
  const d = read();
  const rows = [
    'type,category,amount,date',
    ...d.expenses.filter(e => String(e.farmId) === farmId).map(e => `expense,"${e.category}",${e.amount},${e.date}`),
    ...d.incomes.filter(i => String(i.farmId) === farmId).map(i => `income,"${i.quantity}q",${i.total},${i.date}`),
  ];
  res.header('Content-Type', 'text/csv').send(rows.join('\n'));
});

// scheduled market refresh (configurable)
const everyMin = Number(process.env.MARKET_REFRESH_MIN ?? 0);
if (everyMin > 0) {
  setInterval(() => { getMandi({ limit: 100, refresh: true }).catch(e => console.warn('[cron]', e)); }, everyMin * 60_000);
  console.log(`[market] auto-refresh every ${everyMin} min`);
}

app.listen(PORT, () => console.log(`AgriSense API on :${PORT}`));
