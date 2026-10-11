import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, TriangleAlert } from 'lucide-react';

// Shared primitives: crisp 1px borders, no shadows, Sora display + Manrope body.
// Amber used sparingly. All surfaces follow the .dark theme via index.css.

export function Button({ children, to, onClick, variant = 'primary', type, className = '' }: {
  children: ReactNode; to?: string; onClick?: () => void; variant?: 'primary' | 'outline' | 'ghost' | 'accent';
  type?: 'button' | 'submit'; className?: string;
}) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold tracking-wide transition-all duration-150 active:translate-y-px ';
  const styles: Record<string, string> = {
    primary: 'bg-forest-900 text-cream-50 border border-forest-900 hover:bg-forest-800 hover:border-forest-800 dark:bg-forest-800 dark:border-forest-700 dark:hover:bg-forest-700',
    outline: 'border border-forest-900/30 text-forest-900 hover:border-forest-900 hover:bg-mist-100 bg-white',
    ghost: 'text-charcoal-600 hover:text-forest-900 hover:bg-mist-100 border border-transparent',
    accent: 'bg-amber-600 text-white border border-amber-700 hover:bg-amber-700',
  };
  const cls = base + styles[variant] + ' ' + className;
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  return <button type={type ?? 'button'} onClick={onClick} className={cls}>{children}</button>;
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-forest-900/15 bg-white p-5 ${className}`}>{children}</div>;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  const { label, ...rest } = props;
  return (
    <label className="block">
      {label && <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-600">{label}</span>}
      <input {...rest} className="w-full rounded-md border border-forest-900/20 bg-cream-50 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-forest-700 focus:bg-white" />
    </label>
  );
}

export function Select({ label, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-600">{label}</span>}
      <select {...rest} className="w-full rounded-md border border-forest-900/20 bg-cream-50 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-forest-700 focus:bg-white">{children}</select>
    </label>
  );
}

export function Badge({ children, tone = 'pine' }: { children: ReactNode; tone?: 'pine' | 'accent' | 'neutral' }) {
  const m: Record<string, string> = {
    pine: 'border-forest-900/25 bg-mist-200 text-forest-900',
    accent: 'border-amber-700/40 bg-amber-100 text-amber-800',
    neutral: 'border-forest-900/20 bg-transparent text-charcoal-600',
  };
  return <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${m[tone]}`}>{children}</span>;
}

export function Empty({ title, hint, action }: { title: string; hint: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-forest-900/25 bg-mist-100/60 p-8 text-center animate-page-in">
      <p className="font-display text-xl font-semibold tracking-tight text-forest-900">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-charcoal-600">{hint}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function DemoBanner({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 rounded-md border border-amber-700/30 border-l-4 border-l-amber-600 bg-amber-50 px-4 py-2.5 text-xs leading-relaxed text-amber-900">
      <TriangleAlert size={14} className="mt-0.5 shrink-0" />
      <span>{text}</span>
    </div>
  );
}

export function SectionTitle({ kicker, title, sub }: { kicker?: string; title: string; sub?: string }) {
  return (
    <div>
      {kicker && (
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-amber-700">
          <span aria-hidden className="inline-block h-px w-6 bg-amber-700/70" />
          {kicker}
        </p>
      )}
      <h2 className="mt-2 font-display text-3xl font-medium text-charcoal-900 sm:text-4xl">{title}</h2>
      {sub && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-charcoal-600">{sub}</p>}
    </div>
  );
}

/** Editorial ledger strip: one bordered unit with hairline dividers. */
export function StatStrip({ items }: { items: Array<{ label: string; value: string; note?: string; accent?: boolean }> }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-forest-900/15 bg-forest-900/15 lg:grid-cols-4">
      {items.map((s) => (
        <div key={s.label} className="bg-white px-5 py-4 transition-colors hover:bg-cream-50">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-600">{s.label}</p>
          <p className={`mt-1 font-display text-4xl font-semibold ${s.accent ? 'text-amber-700' : 'text-charcoal-900'}`}>{s.value}</p>
          {s.note && <p className="mt-0.5 text-xs text-charcoal-600">{s.note}</p>}
        </div>
      ))}
    </div>
  );
}

/** Back navigation — always give the user a way out. */
export function BackLink({ to, label }: { to: string; label: string }) {
  const nav = useNavigate();
  return (
    <button
      onClick={() => nav(to)}
      className="group inline-flex items-center gap-2 rounded-md border border-forest-900/20 bg-white px-3.5 py-2 text-sm font-medium text-forest-900 transition-all hover:border-forest-900 hover:bg-mist-100"
    >
      <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
      {label}
    </button>
  );
}

/** Scroll-reveal wrapper: fades content up once when it enters the viewport. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }),
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ ['--reveal-delay' as string]: `${delay}ms` }}>{children}</div>;
}

/* ---------------- Skeleton loading screens ---------------- */

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`skeleton rounded-md ${className}`} />;
}

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="rounded-lg border border-forest-900/15 bg-white p-5" aria-label="Loading" role="status">
      <Skeleton className="h-4 w-1/3" />
      <div className="mt-3 space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-full" />
        ))}
      </div>
    </div>
  );
}

export function StatStripSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-forest-900/15 bg-forest-900/15 lg:grid-cols-4" role="status" aria-label="Loading stats">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="bg-white px-5 py-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-2 h-9 w-24" />
          <Skeleton className="mt-2 h-3 w-16" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ height = 230 }: { height?: number }) {
  return (
    <div className="rounded-lg border border-forest-900/15 bg-white p-5" role="status" aria-label="Loading chart">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-4 w-full" />
      <div style={{ height }} className="skeleton mt-2 w-full rounded-md" />
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="grid gap-3 md:grid-cols-2" role="status" aria-label="Loading results">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-lg border border-forest-900/15 bg-white p-5">
          <div className="flex justify-between gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="mt-3 h-3 w-2/3" />
          <Skeleton className="mt-2 h-3 w-full" />
          <Skeleton className="mt-2 h-8 w-24" />
        </div>
      ))}
    </div>
  );
}
