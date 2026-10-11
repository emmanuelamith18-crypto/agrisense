import { api, apiEnabled, tokenKey } from './api';
import { db, hash, nowISO, uid } from './store';

/**
 * Auth service — the swap pattern for the whole app.
 *
 * LOCAL MODE (default): everything stays in browser localStorage.
 * SERVER MODE: set VITE_API_URL + VITE_USE_SERVER_AUTH=true and the same
 * functions below talk to the Express API instead. Callers don't change.
 *
 * Other pages (farms, sensors, finance…) still use the local store directly.
 * They migrate one by one following the contract in ENDPOINTS.md — same shape:
 *  1. try server when its flag is on,
 *  2. otherwise (or on network failure in local mode) use the local store.
 */

export const serverAuthEnabled =
  apiEnabled && (import.meta.env.VITE_USE_SERVER_AUTH as string | undefined) === 'true';

export type AuthResult = { ok: true; error?: undefined } | { ok: false; error: string };

function validEmail(e: string) {
  return e.includes('@');
}

/** Keep a local mirror of the server user so the rest of the (local-mode) UI works. */
function mirrorServerUser(u: { id: string; name: string; email: string }, password: string) {
  db.write(d => {
    let ex = d.users.find(x => x.id === u.id || x.email.toLowerCase() === u.email.toLowerCase());
    if (!ex) {
      ex = {
        id: u.id, name: u.name, email: u.email, passwordHash: hash(password),
        language: 'en', state: '', district: '', createdAt: nowISO(),
      };
      d.users.push(ex);
    } else {
      ex.name = u.name;
    }
    d.sessionUserId = ex.id;
    const farm = d.farms.find(x => x.userId === ex!.id);
    d.activeFarmId = farm?.id ?? null;
  });
}

/** Where should the user land next? Dashboard if they have a farm, else onboarding. */
export function nextRouteFor(userId: string): string {
  const d = db.read();
  return d.farms.some(f => f.userId === userId) ? '/app' : '/onboarding';
}

export function localUserId(): string | null {
  return db.read().sessionUserId;
}

export async function serviceSignup(name: string, email: string, password: string): Promise<AuthResult> {
  if (!name.trim() || !validEmail(email) || password.length < 6) {
    return { ok: false, error: 'Enter your name, a valid email, and a password (min 6 chars).' };
  }
  if (serverAuthEnabled) {
    try {
      const r = await api.signup(name.trim(), email.trim(), password) as {
        user: { id: string; name: string; email: string }; token: string;
      };
      localStorage.setItem(tokenKey, r.token);
      mirrorServerUser(r.user, password);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Server signup failed.' };
    }
  }
  let error = '';
  db.write(d => {
    if (d.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      error = 'This email is already registered. Please login.';
      return;
    }
    const id = uid('u_');
    d.users.push({
      id, name: name.trim(), email: email.trim(), passwordHash: hash(password),
      language: 'en', state: '', district: '', createdAt: nowISO(),
    });
    d.sessionUserId = id;
  });
  return error ? { ok: false, error } : { ok: true };
}

export async function serviceLogin(email: string, password: string): Promise<AuthResult> {
  if (serverAuthEnabled) {
    try {
      const r = await api.login(email.trim(), password) as {
        user: { id: string; name: string; email: string }; token: string;
      };
      localStorage.setItem(tokenKey, r.token);
      mirrorServerUser(r.user, password);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid email or password.' };
    }
  }
  const d = db.read();
  const u = d.users.find(
    x => x.email.toLowerCase() === email.toLowerCase() && x.passwordHash === hash(password),
  );
  if (!u) return { ok: false, error: 'Invalid email or password. Try demo: demo@agrisense.in / demo1234' };
  db.write(dd => {
    dd.sessionUserId = u.id;
    dd.activeFarmId = dd.farms.find(x => x.userId === u.id)?.id ?? null;
  });
  return { ok: true };
}

export async function serviceLogout() {
  try { localStorage.removeItem(tokenKey); } catch { /* noop */ }
  db.write(d => { d.sessionUserId = null; });
}

export async function serviceForgot(email: string): Promise<string> {
  if (serverAuthEnabled) {
    try {
      const r = await api.forgot(email.trim()) as { message?: string };
      return r.message ?? 'If an account exists, a reset link was sent.';
    } catch { /* fall through to demo message */ }
  }
  return `If an account exists for ${email}, a reset link was sent (demo build — no email is actually delivered).`;
}
