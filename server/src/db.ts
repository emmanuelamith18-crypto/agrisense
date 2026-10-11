import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
mkdirSync(root, { recursive: true });
const FILE = join(root, 'db.json');

export interface Row { id: string; [k: string]: unknown }

interface Tables {
  users: Row[]; tokens: Row[]; farms: Row[]; fields: Row[];
  sensors: Row[]; readings: Row[]; expenses: Row[]; incomes: Row[];
  activities: Row[]; advice: Row[]; marketCache: Row[]; notifications: Row[];
}

const empty: Tables = {
  users: [], tokens: [], farms: [], fields: [], sensors: [],
  readings: [], expenses: [], incomes: [], activities: [],
  advice: [], marketCache: [], notifications: [],
};

export function read(): Tables {
  try {
    if (!existsSync(FILE)) return structuredClone(empty);
    return { ...structuredClone(empty), ...JSON.parse(readFileSync(FILE, 'utf8')) };
  } catch { return structuredClone(empty); }
}

export function write(mut: (d: Tables) => void): Tables {
  const d = read(); mut(d);
  writeFileSync(FILE, JSON.stringify(d, null, 1));
  return d;
}

export const uid = (p = '') => p + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const nowISO = () => new Date().toISOString();
export const hashPw = (s: string) => {
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return 'h' + Math.abs(h).toString(36);
};
