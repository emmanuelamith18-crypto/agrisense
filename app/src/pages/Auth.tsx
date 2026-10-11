import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo, ThemeToggle } from '../components/Layout';
import { Button, Card, Input, DemoBanner } from '../components/ui';
import { db, hash, nowISO, uid } from '../lib/store';
import { localUserId, nextRouteFor, serviceForgot, serviceLogin, serviceSignup } from '../lib/service';

export function Signup() {
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await serviceSignup(f.name, f.email, f.password);
    setBusy(false);
    if (!r.ok) { setErr(r.error); return; }
    nav(nextRouteFor(localUserId() ?? ''));
  };
  return (
    <div className="relative grid min-h-screen place-items-center bg-mist-100/60 p-4">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <Card className="w-full max-w-md">
        <Logo />
        <h1 className="mt-4 text-2xl font-semibold">Create your account</h1>
        <p className="text-sm text-charcoal-600">Start with free features. No sensor needed.</p>
        <form onSubmit={go} className="mt-4 space-y-3">
          <Input label="Full name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. Ramesh Patel" />
          <Input label="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="you@example.com" />
          <Input label="Password" type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} placeholder="Min 6 characters" />
          {err && <p className="text-sm font-medium text-amber-800">{err}</p>}
          <Button type="submit" className="w-full">{busy ? 'Creating…' : 'Get Started'}</Button>
        </form>
        <p className="mt-3 text-center text-sm">Have an account? <Link to="/login" className="font-semibold text-forest-800 underline">Login</Link></p>
      </Card>
    </div>
  );
}

export function Login() {
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await serviceLogin(f.email, f.password);
    setBusy(false);
    if (!r.ok) { setErr(r.error); return; }
    nav(nextRouteFor(localUserId() ?? ''));
  };
  const demo = () => {
    db.write(d => {
      let u = d.users.find(x => x.email === 'demo@agrisense.in');
      if (!u) {
        u = { id: uid('u_'), name: 'Demo Farmer', email: 'demo@agrisense.in', passwordHash: hash('demo1234'), language: 'en', state: 'Punjab', district: 'Ludhiana', createdAt: nowISO() };
        d.users.push(u);
        const farmId = uid('farm_');
        d.farms.push({ id: farmId, userId: u.id, name: 'Demo Farm', size: 2, unit: 'acre', soilType: 'Loamy', irrigation: 'Tube Well', state: 'Punjab', district: 'Ludhiana', createdAt: nowISO() });
      }
      d.sessionUserId = u.id;
      d.activeFarmId = d.farms.find(x => x.userId === u.id)?.id ?? null;
    });
    const d = db.read();
    const farm = d.farms.find(x => x.userId === d.sessionUserId);
    if (farm) import('../lib/store').then(m => m.seedDemo(d.sessionUserId!, farm.id));
    nav('/app');
  };
  return (
    <div className="relative grid min-h-screen place-items-center bg-mist-100/60 p-4">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <Card className="w-full max-w-md">
        <Logo />
        <h1 className="mt-4 text-2xl font-semibold">Welcome back</h1>
        <form onSubmit={go} className="mt-4 space-y-3">
          <Input label="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
          <Input label="Password" type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
          {err && <p className="text-sm font-medium text-amber-800">{err}</p>}
          <Button type="submit" className="w-full">{busy ? 'Logging in…' : 'Login'}</Button>
          <Button variant="outline" className="w-full" onClick={demo}>Try Demo Account</Button>
        </form>
        <div className="mt-3 text-center text-sm">
          <Link to="/forgot" className="text-forest-800 underline">Forgot password?</Link>
          <span className="mx-2">·</span>
          <Link to="/signup" className="font-semibold text-forest-800 underline">Sign up</Link>
        </div>
        <div className="mt-4"><DemoBanner text="Demo credentials: demo@agrisense.in / demo1234 — demo data is isolated from real accounts." /></div>
      </Card>
    </div>
  );
}

export function Forgot() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState('');
  return (
    <div className="relative grid min-h-screen place-items-center bg-mist-100/60 p-4">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <Card className="w-full max-w-md">
        <Logo />
        <h1 className="mt-4 text-2xl font-semibold">Reset password</h1>
        {!done ? (
          <form className="mt-4 space-y-3" onSubmit={async e => { e.preventDefault(); setDone(await serviceForgot(email)); }}>
            <Input label="Email" value={email} onChange={e => setEmail(e.target.value)} />
            <Button type="submit" className="w-full">Send reset link</Button>
          </form>
        ) : <p className="mt-4 text-sm">{done}</p>}
        <p className="mt-3 text-center text-sm"><Link to="/login" className="underline">Back to login</Link></p>
      </Card>
    </div>
  );
}
