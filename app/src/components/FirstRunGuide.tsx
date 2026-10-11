import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Tractor, Droplets, Wallet, TrendingUp, BrainCircuit, ArrowRight } from 'lucide-react';
import { Button } from './ui';

const STEPS = [
  { icon: Tractor, t: 'Check your farm details', d: 'Name, size and soil — fix anything the signup wizard guessed wrong.', to: '/app/farm' },
  { icon: Droplets, t: 'Look at your soil readings', d: 'Run the simulator once so you know what a normal day looks like.', to: '/app/soil' },
  { icon: Wallet, t: 'Add what you have spent', d: 'Two or three expenses is enough to start. The totals do the rest.', to: '/app/finance' },
  { icon: TrendingUp, t: 'Compare a mandi or two', d: 'Search your crop, pick nearby markets, check the dates on each row.', to: '/app/market' },
  { icon: BrainCircuit, t: 'Ask for crop advice', d: 'Use your real numbers. Save anything useful for later.', to: '/app/advisor' },
];

export function guideKey(userId: string) {
  return `agrisense-guide-seen-${userId}`;
}

export function shouldShowGuide(userId: string) {
  try {
    return localStorage.getItem(guideKey(userId)) !== '1';
  } catch { return false; }
}

/** First-run "how to use" panel shown after a user's first login. */
export function FirstRunGuide({ userId, userName }: { userId: string; userName: string }) {
  const [open, setOpen] = useState(() => shouldShowGuide(userId));
  const [done, setDone] = useState<string[]>([]);
  if (!open) return null;

  const dismiss = (remember = true) => {
    if (remember) {
      try { localStorage.setItem(guideKey(userId), '1'); } catch { /* noop */ }
    }
    setOpen(false);
  };

  const toggle = (t: string) => setDone((d) => (d.includes(t) ? d.filter((x) => x !== t) : [...d, t]));

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4 animate-page-in" role="dialog" aria-label="How to use AgriSense">
      <div className="w-full max-w-lg rounded-lg border border-forest-900/20 bg-cream-50 p-6 animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-700">First time here?</p>
            <h2 className="mt-1 font-display text-3xl font-semibold">Start here, {userName.split(' ')[0] || 'friend'}</h2>
            <p className="mt-1 text-sm leading-relaxed text-charcoal-600">Five small steps. Ten minutes total, and you can stop anywhere — your progress saves itself.</p>
          </div>
          <button onClick={() => dismiss()} aria-label="Close guide" className="rounded-md p-1.5 text-charcoal-600 transition-colors hover:bg-mist-100"><X size={18} /></button>
        </div>
        <ol className="mt-4 space-y-2">
          {STEPS.map((s) => {
            const checked = done.includes(s.t);
            return (
              <li key={s.t}>
                <Link to={s.to} onClick={() => dismiss()} className={`group flex items-center gap-3 rounded-md border px-3 py-2.5 transition-all hover:border-forest-900 hover:bg-white ${checked ? 'border-forest-900/15 bg-mist-100/60' : 'border-forest-900/15 bg-white'}`}>
                  <button
                    aria-label={checked ? `Mark ${s.t} not done` : `Mark ${s.t} done`}
                    onClick={(e) => { e.preventDefault(); toggle(s.t); }}
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-sm border text-xs font-bold transition-colors ${checked ? 'border-forest-900 bg-forest-900 text-cream-50' : 'border-forest-900/30 text-transparent hover:border-forest-900'}`}
                  >✓</button>
                  <s.icon size={18} className="shrink-0 text-forest-700" />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm font-semibold ${checked ? 'text-charcoal-600 line-through' : ''}`}>{s.t}</span>
                    <span className="block truncate text-xs text-charcoal-600">{s.d}</span>
                  </span>
                  <ArrowRight size={15} className="shrink-0 text-charcoal-600 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 flex items-center justify-between gap-2">
          <p className="text-xs text-charcoal-600">{done.length} of {STEPS.length} done</p>
          <Button onClick={() => dismiss()}>Got it — take me in</Button>
        </div>
      </div>
    </div>
  );
}

/** Small inline strip to reopen the guide later from the dashboard. */
export function GuideReopen({ userId }: { userId: string }) {
  const [tick, setTick] = useState(0);
  void tick;
  return (
    <button
      onClick={() => { try { localStorage.removeItem(guideKey(userId)); } catch { /* noop */ } setTick((t) => t + 1); window.location.reload(); }}
      className="text-xs font-medium text-forest-800 underline hover:text-forest-900"
    >
      Show the getting-started guide again
    </button>
  );
}
