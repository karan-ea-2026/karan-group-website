/* Colour theme switch: light (default) or dark, remembered for the visitor.
   The dark stylesheet is loaded on demand; the light one is switched off only once dark has loaded. */
import { $$, on } from './util.js';

const KEY = 'karan-theme';
const COLOR = { light: '#F4F8F8', dark: '#0F1318' };

export function themeSwitch() {
  const html = document.documentElement;
  const light = document.getElementById('css-light');
  const btns = $$('[data-theme-set]');
  if (!light || !btns.length) return;

  const mark = t => {
    html.setAttribute('data-theme', t);
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeSet === t)));
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', COLOR[t]);
  };

  const apply = t => {
    let dark = document.getElementById('css-dark');
    if (t === 'dark') {
      if (dark && !dark.disabled && dark.sheet) { light.disabled = true; mark(t); return; }
      if (!dark) {
        dark = document.createElement('link');
        dark.rel = 'stylesheet'; dark.id = 'css-dark';
        dark.href = light.getAttribute('href').replace('site.css', 'site-dark.css');
        light.after(dark);
      }
      dark.disabled = false;
      const done = () => { light.disabled = true; mark(t); };
      if (dark.sheet) done(); else dark.addEventListener('load', done, { once: true });
    } else {
      light.disabled = false;
      if (dark) dark.disabled = true;
      mark(t);
    }
    try { localStorage.setItem(KEY, t); } catch (e) {}
    document.dispatchEvent(new CustomEvent('karan:theme', { detail: { theme: t } }));
  };

  mark(html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  btns.forEach(b => on(b, 'click', () => { if (b.getAttribute('aria-pressed') !== 'true') apply(b.dataset.themeSet); }));
}
