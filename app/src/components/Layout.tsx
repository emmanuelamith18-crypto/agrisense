import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Sprout, LayoutDashboard, Tractor, Droplets, BrainCircuit, Wheat,
  Wallet, TrendingUp, FileText, Settings, Menu, X, LogOut, Bell, ArrowLeft, Sun, Moon,
} from 'lucide-react';
import { activeFarm, currentUser, db } from '../lib/store';
import { applyTheme, currentTheme } from '../lib/theme';

export const PAGE_MAX = 'max-w-[1440px]';

/** Sun/moon toggle. Persists to localStorage, respects system default on first visit. */
export function ThemeToggle() {
  const [dark, setDark] = useState(() => currentTheme() === 'dark');
  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    setDark(!dark);
    applyTheme(next);
  };
  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className="rounded-md p-2 text-charcoal-600 transition-all hover:rotate-12 hover:bg-mist-100 hover:text-forest-900"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-forest-900 text-white">
        <Sprout size={22} />
      </span>
      <span className={`font-display text-2xl font-semibold tracking-tight ${light ? 'text-white' : ''}`}>
        <span className={light ? 'text-amber-300' : 'text-forest-800'}>Agri</span>
        <span className={light ? 'text-white' : 'text-charcoal-900'}>Sense</span>
      </span>
    </Link>
  );
}

export function PublicNav() {
  const [open, setOpen] = useState(false);
  const u = currentUser();
  const links = [['Features', '/#features'], ['How It Works', '/#how'], ['Market Insights', '/market-preview'], ['About', '/#about']];
  return (
    <header className="sticky top-0 z-40 border-b border-forest-900/10 bg-cream-50/90 backdrop-blur">
      <div className={`mx-auto flex ${PAGE_MAX} items-center justify-between px-6 py-3`}>
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          {links.map(([t, h]) => <a key={t} href={h} className="link-sweep text-charcoal-600 hover:text-forest-800">{t}</a>)}
        </nav>
        <div className="hidden items-center gap-1 md:flex">
          <ThemeToggle />
          {u ? <Link to="/app" className="rounded-md bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-800">Dashboard</Link>
            : <>
              <Link to="/login" className="px-4 py-2 text-sm font-semibold text-forest-900 hover:underline">Login</Link>
              <Link to="/signup" className="rounded-md bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-800">Get Started</Link>
            </>}
        </div>
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button className="rounded-md p-2 hover:bg-mist-100" onClick={() => setOpen(!open)} aria-label="menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <div className="border-t border-forest-900/10 bg-cream-50 px-6 py-3 animate-page-in md:hidden">
          {links.map(([t, h]) => <a key={t} href={h} className="block py-2.5 text-sm font-medium" onClick={() => setOpen(false)}>{t}</a>)}
          <div className="flex gap-2 pt-2">
            <Link to="/login" className="flex-1 rounded-md border px-4 py-2 text-center text-sm font-semibold">Login</Link>
            <Link to="/signup" className="flex-1 rounded-md bg-forest-900 px-4 py-2 text-center text-sm font-semibold text-white">Get Started</Link>
          </div>
        </div>
      )}
    </header>
  );
}

/** Full site footer — real destinations, human copy, no dead links. */
export function Footer() {
  return (
    <footer className="bg-forest-950 text-sm text-white/60">
      <div className={`mx-auto grid gap-10 px-6 py-14 md:grid-cols-12 ${PAGE_MAX}`}>
        <div className="md:col-span-4">
          <div className="flex items-center gap-2 text-white"><Sprout size={20} /><span className="font-display text-xl font-semibold tracking-tight">AgriSense</span></div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/55">
            A small team building practical farm tools — soil readings you can trust,
            money maths you can check, and mandi prices with the source attached.
          </p>
          <p className="mt-4 text-xs text-white/40">Made for Indian smallholders. Works fine on a budget phone.</p>
        </div>
        <nav className="md:col-span-2" aria-label="Product">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Product</p>
          <ul className="mt-3 space-y-2.5">
            <li><a href="/#features" className="transition-colors hover:text-white">Features</a></li>
            <li><a href="/#how" className="transition-colors hover:text-white">How it works</a></li>
            <li><Link to="/market-preview" className="transition-colors hover:text-white">Market insights</Link></li>
            <li><Link to="/signup" className="transition-colors hover:text-white">Get started</Link></li>
          </ul>
        </nav>
        <nav className="md:col-span-2" aria-label="Company">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Company</p>
          <ul className="mt-3 space-y-2.5">
            <li><a href="/#about" className="transition-colors hover:text-white">About</a></li>
            <li><Link to="/support" className="transition-colors hover:text-white">Support</Link></li>
            <li><Link to="/login" className="transition-colors hover:text-white">Login</Link></li>
          </ul>
        </nav>
        <nav className="md:col-span-2" aria-label="Legal">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Legal</p>
          <ul className="mt-3 space-y-2.5">
            <li><Link to="/terms" className="transition-colors hover:text-white">Terms of use</Link></li>
            <li><Link to="/privacy" className="transition-colors hover:text-white">Privacy policy</Link></li>
            <li><Link to="/support" className="transition-colors hover:text-white">Data &amp; corrections</Link></li>
          </ul>
        </nav>
        <div className="md:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Data sources</p>
          <ul className="mt-3 space-y-2.5 text-white/55">
            <li><a href="https://agmarknet.gov.in/" target="_blank" rel="noreferrer" className="transition-colors hover:text-white">Agmarknet</a></li>
            <li><a href="https://www.data.gov.in/" target="_blank" rel="noreferrer" className="transition-colors hover:text-white">data.gov.in</a></li>
            <li><span>CACP / MSP notices</span></li>
            <li><span>IMD (where configured)</span></li>
          </ul>
        </div>
      </div>
      <div className={`mx-auto flex flex-col gap-2 px-6 pb-8 sm:flex-row sm:items-center sm:justify-between ${PAGE_MAX}`}>
        <p className="border-t border-white/10 pt-4 text-xs text-white/35 sm:flex-1">Demo data is always labelled. Wholesale mandi prices are not retail prices and not a promise of what you will receive.</p>
        <p className="pt-4 text-xs text-white/35 sm:pl-6 sm:text-right">© {new Date().getFullYear()} AgriSense</p>
      </div>
    </footer>
  );
}

const NAV = [
  ['Overview', '/app', LayoutDashboard],
  ['My Farm', '/app/farm', Tractor],
  ['Crop Planner', '/app/planner', Sprout],
  ['Soil Monitoring', '/app/soil', Droplets],
  ['AI Crop Advisor', '/app/advisor', BrainCircuit],
  ['Crop Management', '/app/crops', Wheat],
  ['Financial Planner', '/app/finance', Wallet],
  ['Market Prices', '/app/market', TrendingUp],
  ['Reports', '/app/reports', FileText],
  ['Settings', '/app/settings', Settings],
] as const;

const TITLES: Record<string, { title: string; back: string; backLabel: string }> = {
  '/app': { title: 'Overview', back: '/', backLabel: 'Back to home' },
  '/app/farm': { title: 'My Farm', back: '/app', backLabel: 'Back to overview' },
  '/app/planner': { title: 'Crop Planner', back: '/app', backLabel: 'Back to overview' },
  '/app/soil': { title: 'Soil Monitoring', back: '/app', backLabel: 'Back to overview' },
  '/app/advisor': { title: 'AI Crop Advisor', back: '/app', backLabel: 'Back to overview' },
  '/app/crops': { title: 'Crop Management', back: '/app', backLabel: 'Back to overview' },
  '/app/finance': { title: 'Financial Planner', back: '/app', backLabel: 'Back to overview' },
  '/app/market': { title: 'Market Prices', back: '/app', backLabel: 'Back to overview' },
  '/app/reports': { title: 'Reports', back: '/app', backLabel: 'Back to overview' },
  '/app/settings': { title: 'Settings', back: '/app', backLabel: 'Back to overview' },
};

export function AppShell() {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const user = currentUser();
  const farm = activeFarm();

  if (!user) {
    return <div className="p-10 text-center">Please <Link to="/login" className="underline">login</Link> first.</div>;
  }

  const logout = () => {
    db.write(d => { d.sessionUserId = null; });
    nav('/');
  };

  const crumb = TITLES[loc.pathname] ?? { title: '', back: '/app', backLabel: 'Back to overview' };
  const showBack = loc.pathname !== '/app';

  return (
    <div className="min-h-screen bg-cream-50">
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-forest-900/10 bg-white/90 px-4 py-2.5 backdrop-blur lg:pl-64">
        <div className="flex min-w-0 items-center gap-2">
          <button className="rounded-md p-2 hover:bg-mist-100 lg:hidden" onClick={() => setOpen(!open)} aria-label="menu">{open ? <X /> : <Menu />}</button>
          {showBack && (
            <button onClick={() => nav(crumb.back)} className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-forest-900/20 bg-white px-3 py-1.5 text-xs font-semibold text-forest-900 transition-all hover:border-forest-900 hover:bg-mist-100">
              <ArrowLeft size={14} /> <span className="hidden sm:inline">{crumb.backLabel}</span><span className="sm:hidden">Back</span>
            </button>
          )}
          <div className="truncate text-sm">
            <span className="text-charcoal-600">Welcome, <span className="font-semibold text-charcoal-900">{user.name}</span></span>
            {farm && <span className="ml-2 hidden rounded border border-forest-900/20 bg-mist-100 px-2 py-0.5 text-xs font-semibold text-forest-900 sm:inline">{farm.name}</span>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />
          <span className="relative rounded-md p-2 transition-colors hover:bg-mist-100"><Bell size={18} /><span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500" /></span>
          <button onClick={logout} className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm text-charcoal-600 transition-colors hover:bg-mist-100"><LogOut size={16} /> <span className="hidden sm:inline">Logout</span></button>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1440px]">
        <aside className={`fixed inset-y-0 left-0 z-20 w-60 transform border-r border-forest-900/10 bg-forest-950 p-4 pt-16 text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:pt-4 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="mb-6 hidden lg:block"><Logo light /></div>
          <nav className="space-y-1">
            {NAV.map(([t, h, Icon]) => (
              <NavLink key={h} to={h} end={h === '/app'} onClick={() => setOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 rounded-md border-l-2 px-3.5 py-2.5 text-sm font-medium transition-all ${isActive ? 'border-amber-400 bg-white/10 text-white' : 'border-transparent text-white/70 hover:translate-x-0.5 hover:bg-white/10 hover:text-white'}`}>
                <Icon size={18} /> {t}
              </NavLink>
            ))}
          </nav>
          <div className="mt-8 border-t border-white/10 px-3 pt-4">
            <p className="text-[11px] leading-relaxed text-white/40">Sense the soil. Plan the season. Grow with confidence.</p>
            <Link to="/support" className="mt-2 inline-block text-xs font-medium text-amber-300/90 hover:text-amber-300">Need help? Talk to support →</Link>
          </div>
        </aside>
        {open && <button aria-label="close menu" className="fixed inset-0 z-10 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}
        <main className="min-w-0 flex-1 px-4 py-5 sm:px-8 sm:py-7 animate-page-in" key={loc.pathname}><Outlet /></main>
      </div>
    </div>
  );
}
