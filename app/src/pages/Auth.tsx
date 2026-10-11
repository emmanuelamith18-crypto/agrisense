import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo, ThemeToggle } from '../components/Layout';
import { Button, Card, Input, DemoBanner } from '../components/ui';
import { db, hash, nowISO, uid } from '../lib/store';

export function Signup() {
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name || !f.email.includes('@') || f.password.length < 6) {
      setErr('Enter name, valid email, and password (min 6 chars).'); return;
    }
    let id = '';
    db.write(d => {
      if (d.users.some(u => u.email.toLowerCase() === f.email.toLowerCase())) { setErr('Email already registered. Please login.'); return; }
      id = uid('u_');
      d.users.push({ id, name: f.name, email: f.email, passwordHash: hash(f.password), language: 'en', state: '', district: '', createdAt: nowISO() });
      d.sessionUserId = id;
    });
    if (!err && id) nav('/onboarding');
    else if (db.read().users.some(u => u.email.toLowerCase() === f.email.toLowerCase()) && !id) return;
    else if (id) nav('/onboarding');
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
          <Button type="submit" className="w-full">Get Started</Button>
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
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const d = db.read();
    const u = d.users.find(u => u.email.toLowerCase() === f.email.toLowerCase() && u.passwordHash === hash(f.password));
    if (!u) { setErr('Invalid email or password. Try demo: demo@agrisense.in / demo1234'); return; }
    db.write(dd => { dd.sessionUserId = u.id; const farm = dd.farms.find(x => x.userId === u.id); dd.activeFarmId = farm?.id ?? null; });
    nav('/app');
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
          <Button type="submit" className="w-full">Login</Button>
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
  const [done, setDone] = useState(false);
  return (
    <div className="relative grid min-h-screen place-items-center bg-mist-100/60 p-4">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <Card className="w-full max-w-md">
        <Logo />
        <h1 className="mt-4 text-2xl font-semibold">Reset password</h1>
        {!done ? (
          <form className="mt-4 space-y-3" onSubmit={e => { e.preventDefault(); setDone(true); }}>
            <Input label="Email" value={email} onChange={e => setEmail(e.target.value)} />
            <Button type="submit" className="w-full">Send reset link</Button>
          </form>
        ) : <p className="mt-4 text-sm">If an account exists for <b>{email}</b>, a reset link was sent (demo build — check console / contact support).</p>}
        <p className="mt-3 text-center text-sm"><Link to="/login" className="underline">Back to login</Link></p>
      </Card>
    </div>
  );
}
