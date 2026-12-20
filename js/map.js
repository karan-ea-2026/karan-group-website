/* Karan Global network map. The static image is the fallback (and what crawlers see);
   the live SVG loads only when the map nears the viewport. */
import { $, $$, on, observe, cleanup, RM } from './util.js';
import { COUNTRIES, MAP_HUBS, countStations } from './data.js';

const NS = 'http://www.w3.org/2000/svg';
const arcD = (a, b, bend = 0.18) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1]; return `M${a[0]} ${a[1]} Q${mx - dy * bend} ${my + dx * bend} ${b[0]} ${b[1]}`; };
const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.append(n); return n; };
const label = (parent, x, y, text, cls, anchor = 'end') => { const t = el('text', { x, y, class: cls, 'text-anchor': anchor, 'aria-hidden': 'true' }, parent); t.textContent = text; return t; };

export function maps() {
  const roots = $$('[data-map]'); if (!roots.length) return;
  observe(roots, (e, io) => { if (e.isIntersecting) { io.unobserve(e.target); mount(e.target); } }, { rootMargin: '400px 0px' });
}

async function mount(root) {
  let d;
  try { const r = await fetch('map.json'); if (!r.ok) throw 0; d = await r.json(); } catch (e) { return; } /* keep the image */
  const canvas = $('[data-map-canvas]', root), tip = $('.netmap__tip', root);
  const svg = el('svg', { viewBox: `0 0 ${d.w} ${d.h}`, role: 'group', 'aria-label': 'Karan Group network: nine African countries linked to the Dubai strategic head office and the Ahmedabad back office' });
  const defs = el('defs', {}, svg);
  const g = el('linearGradient', { id: 'arc-g', x1: 0, x2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#F9BA19' }, g); el('stop', { offset: 1, 'stop-color': '#3FB4B8' }, g);
  const glow = el('filter', { id: 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); el('feGaussianBlur', { stdDeviation: 3 }, glow);

  const base = el('g', { class: 'base', 'aria-hidden': 'true' }, svg);
  d.base.forEach(p => el('path', { d: p }, base));
  const hcs = el('g', { class: 'hcs' }, svg);
  const info = n => { const c = COUNTRIES.find(x => x.n === n), s = countStations(n); return { c, text: c ? `${s ? `${s} station${s > 1 ? 's' : ''} · ` : ''}${c.biz[0]}` : '' }; };
  Object.entries(d.hi).forEach(([n, v]) => {
    const office = n === 'UAE' || n === 'India', c = COUNTRIES.find(x => x.n === n);
    const p = el('path', { d: v.d, class: 'hc' + (office ? ' hc--x' : ''), 'data-c': n }, hcs);
    if (c) { p.setAttribute('tabindex', '0'); p.setAttribute('role', 'link'); p.setAttribute('aria-label', `${n}: ${info(n).text}. Open country page`); }
  });
  const arcs = el('g', { class: 'arcs', 'aria-hidden': 'true' }, svg);
  const dub = d.pts.Dubai, ahm = d.pts.Ahmedabad;
  const paths = Object.values(MAP_HUBS).filter(h => d.pts[h]).map(h => el('path', { class: 'arc', d: arcD(dub, d.pts[h]) }, arcs));
  paths.push(el('path', { class: 'arc arc--bo', d: arcD(dub, ahm, -0.25) }, arcs));
  const dots = el('g', { 'aria-hidden': 'true' }, svg), pins = el('g', { class: 'pins', 'aria-hidden': 'true' }, svg);
  const pin = (pt, cls, r, i) => { el('circle', { class: `ring ${cls ? 'ring--' + cls : ''}`, cx: pt[0], cy: pt[1], r, style: `animation-delay:${(i * 0.37) % 3}s` }, pins); el('circle', { class: `hub ${cls ? 'hub--' + cls : ''}`, cx: pt[0], cy: pt[1], r }, pins); };
  Object.values(MAP_HUBS).forEach((h, i) => d.pts[h] && pin(d.pts[h], '', 4.5, i));
  pin(dub, 'hq', 7, 0); pin(ahm, 'bo', 6, 1);
  label(pins, dub[0] - 16, dub[1] - 34, 'Dubai', 'lab'); label(pins, dub[0] - 16, dub[1] - 12, 'Strategic head office', 'lab2');
  label(pins, ahm[0], ahm[1] + 38, 'Ahmedabad', 'lab', 'middle'); label(pins, ahm[0], ahm[1] + 60, 'Back-office support', 'lab2', 'middle');

  canvas.replaceChildren(svg);

  /* interactions: hover/focus highlight + a tooltip pinned in the corner (never covers labels it describes) */
  const hl = (n, on2) => $$(`[data-c="${CSS.escape(n)}"]`, root).forEach(x => x.classList.toggle('hl', on2));
  const show = n => { const { c, text } = info(n); if (!c) return; tip.replaceChildren(Object.assign(document.createElement('b'), { textContent: n }), document.createTextNode(text)); tip.classList.add('on'); };
  const hide = () => tip.classList.remove('on');
  const go = n => { const c = COUNTRIES.find(x => x.n === n); if (c) location.href = `country-${c.slug}.html`; };
  $$('.hc[data-c]', svg).forEach(p => {
    const n = p.dataset.c;
    on(p, 'pointerenter', () => { hl(n, true); show(n); }); on(p, 'pointerleave', () => { hl(n, false); hide(); });
    on(p, 'focus', () => { hl(n, true); show(n); }); on(p, 'blur', () => { hl(n, false); hide(); });
    on(p, 'click', () => go(n)); on(p, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(n); } });
  });
  $$('.nl[data-c]', root).forEach(a => { on(a, 'pointerenter', () => hl(a.dataset.c, true)); on(a, 'pointerleave', () => hl(a.dataset.c, false)); on(a, 'focus', () => hl(a.dataset.c, true)); on(a, 'blur', () => hl(a.dataset.c, false)); });

  if (RM()) return; /* static, fully drawn */

  /* entrance: base fades, countries fill, routes draw slowly (1.4s, staggered) */
  const lens = paths.map(p => p.getTotalLength());
  paths.forEach((p, i) => { p.style.strokeDasharray = lens[i]; p.style.strokeDashoffset = lens[i]; });
  svg.classList.add('is-drawing');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    svg.classList.add('is-in');
    paths.forEach((p, i) => { p.style.transition = `stroke-dashoffset 1.4s cubic-bezier(.65,0,.35,1) ${0.5 + i * 0.12}s`; p.style.strokeDashoffset = 0; });
  }));

  /* travelling lights, paused when offscreen or tab hidden */
  const lights = paths.flatMap((p, i) => [0, 0.5].map(o => ({ p, L: lens[i], o, sp: p.classList.contains('arc--bo') ? 1 / 5200 : 1 / (6500 + i * 400),
    c: el('circle', { r: p.classList.contains('arc--bo') ? 4 : 3, fill: i % 2 ? '#F9BA19' : '#7FE3E6', filter: 'url(#glow)' }, dots) })));
  let raf = 0, visible = false, start = performance.now() + 2200;
  const tick = t => {
    const k = Math.max(0, t - start);
    lights.forEach(l => { const pt = l.p.getPointAtLength(((k * l.sp + l.o) % 1) * l.L); l.c.setAttribute('cx', pt.x); l.c.setAttribute('cy', pt.y); });
    raf = requestAnimationFrame(tick);
  };
  const run = () => { cancelAnimationFrame(raf); if (visible && !document.hidden) raf = requestAnimationFrame(tick); };
  observe([root], e => { visible = e.isIntersecting; run(); }, { threshold: 0 });
  on(document, 'visibilitychange', run);
  cleanup(() => cancelAnimationFrame(raf));
}
