import type { Activity, Advice, Expense, Farm, Field, Income, Reading, Sensor, User } from './types';

const K = 'agrisense-db-v1';

interface DB {
  users: User[];
  sessionUserId: string | null;
  farms: Farm[];
  fields: Field[];
  sensors: Sensor[];
  readings: Reading[];
  expenses: Expense[];
  incomes: Income[];
  activities: Activity[];
  advice: Advice[];
  activeFarmId: string | null;
}

const empty: DB = {
  users: [], sessionUserId: null, farms: [], fields: [],
  sensors: [], readings: [], expenses: [], incomes: [],
  activities: [], advice: [], activeFarmId: null,
};

function load(): DB {
  try {
    const raw = localStorage.getItem(K);
    if (!raw) return structuredClone(empty);
    return { ...structuredClone(empty), ...JSON.parse(raw) };
  } catch { return structuredClone(empty); }
}

function save(db: DB) {
  localStorage.setItem(K, JSON.stringify(db));
}

export const db = {
  read(): DB { return load(); },
  write(mut: (d: DB) => void) {
    const d = load(); mut(d); save(d);
  },
  reset() { localStorage.removeItem(K); },
};

export const uid = (p = '') => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const nowISO = () => new Date().toISOString();
export const inr = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

// Simple hash (demo only — replace with bcrypt server-side in production)
export const hash = (s: string) => {
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return 'h' + Math.abs(h).toString(36);
};

export function currentUser(): User | null {
  const d = load();
  return d.users.find(u => u.id === d.sessionUserId) ?? null;
}

export function activeFarm(): Farm | null {
  const d = load();
  if (d.activeFarmId) {
    const f = d.farms.find(f => f.id === d.activeFarmId);
    if (f) return f;
  }
  const u = currentUser();
  if (!u) return null;
  return d.farms.find(f => f.userId === u.id) ?? null;
}

export function seedDemo(_userId: string, farmId: string) {
  db.write(d => {
    if (d.sensors.some(s => s.farmId === farmId)) return;
    const sId = uid('sen_');
    d.sensors.push({
      id: sId, farmId, name: 'Field Sensor 1', deviceId: 'AS-SENSOR-001',
      status: 'simulated', moistureThresholdLow: 20, moistureThresholdHigh: 60,
      supports: { moisture: true, temperature: true, ph: true }, createdAt: nowISO(),
    });
    const t = Date.now();
    for (let i = 24; i >= 0; i--) {
      d.readings.push({
        id: uid('rd_'), sensorId: sId,
        soilMoisture: Math.round((32 + Math.sin(i / 3) * 8 + Math.random() * 4) * 10) / 10,
        soilTemperature: Math.round((27 + Math.cos(i / 4) * 2 + Math.random()) * 10) / 10,
        soilPH: Math.round((6.4 + Math.sin(i / 5) * 0.3) * 10) / 10,
        timestamp: new Date(t - i * 3600_000).toISOString(), simulated: true,
      });
    }
    if (!d.expenses.some(e => e.farmId === farmId)) {
      const cats: Array<[string, number]> = [['Seeds', 4500], ['Fertilizers', 6800], ['Labour', 9000], ['Irrigation', 2500], ['Pesticides', 1800]];
      cats.forEach(([c, a]) => d.expenses.push({ id: uid('ex_'), farmId, category: c, amount: a, date: new Date().toISOString().slice(0, 10) }));
    }
  });
}
