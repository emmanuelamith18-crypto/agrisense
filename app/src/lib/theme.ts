/** Dark / light theme. `.dark` lives on <html>; an inline script in index.html
 *  applies the saved (or system) theme pre-paint to avoid a flash. */

export type Theme = 'dark' | 'light';

const KEY = 'agrisense-theme';

export function currentTheme(): Theme {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) return 'dark';
  try {
    const t = localStorage.getItem(KEY);
    if (t === 'dark' || t === 'light') return t;
  } catch { /* noop */ }
  return 'light';
}

export function applyTheme(t: Theme) {
  document.documentElement.classList.toggle('dark', t === 'dark');
  try { localStorage.setItem(KEY, t); } catch { /* noop */ }
}
