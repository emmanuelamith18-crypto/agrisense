import type { Request, Response, NextFunction } from 'express';
import { read } from './db.js';

export function userAuth(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization ?? '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) { res.status(401).json({ error: 'Missing Bearer token' }); return; }
  const d = read();
  const t = d.tokens.find(t => t.id === token || t.token === token) as unknown as { userId: string } | undefined;
  const row = (d.tokens as Array<Record<string, unknown>>).find(t => t.token === token || t.id === token);
  if (!row) { res.status(401).json({ error: 'Invalid token' }); return; }
  void t;
  (req as unknown as { userId: string }).userId = String(row.userId);
  next();
}

export function ownFarm(userId: string, farmId: string): boolean {
  const d = read();
  return d.farms.some(f => String(f.id) === farmId && String(f.userId) === userId);
}
