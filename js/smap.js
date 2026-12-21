/* Indicative station map: an SVG map of the operating region with a pin per station.
   Pan by dragging, zoom with the buttons, click a pin for details. Works offline and in previews.
   Listens for "karan:map" events from the finder: { country } or { index }. */
import { $, $$, on, cleanup, RM, esc } from './util.js';
import { STATIONS, STATION_LL, PHONE } from './data.js';

const NS = 'http://www.w3.org/2000/svg';
/* Mercator fitted to the network map (map.json): lng/lat -> map pixels */
const X = lng => 9.898937548587718 * lng + 198.52834931329357;
const Y = lat => -566.3063983125612 * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI / 180) / 2)) + 439.4469517917373;
const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.append(n); return n; };
const HOME = { x: 395, y: 430, w: 230, h: 330 }; /* Rwanda to Maputo */
const MAPNAME = c => (c === 'DRC' ? 'DR Congo' : c);
const tel = p => (p || '').replace(/[^+0-9]/g, '');

export function stationMap() {
  const root = $('[data-smap]'); if (!root) return;
  const stage = $('.smap__stage', root), card = $('.smap__card', root);
  let data;
  const load = async () => {
    try { if (window.KARAN_MAP) { data = window.KARAN_MAP; return build(); } const r = await fetch('map.json'); if (!r.ok) throw 0; data = await r.json(); } catch (e) { data = null; }
    build();
  };

  const sel = root.closest('section')?.querySelector('select[name="country"]');
  let vb = { ...HOME }, svg, pinsG, labelsG, opsG, anim = 0, active = -1, only = '';
  const pins = [];

  function build() {
    svg = el('svg', { class: 'smap__svg', role: 'img', 'aria-label': 'Map of Karan stations in Zambia, Mozambique, DR Congo, Rwanda, Malawi and Zimbabwe' });
    el('rect', { x: -2000, y: -2000, width: 6000, height: 6000, class: 'smap__sea' }, svg);
    if (data) {
      const g = el('g', { class: 'smap__land' }, svg);
      data.base.forEach(d => el('path', { d }, g));
      const hg = opsG = el('g', { class: 'smap__ops' }, svg);
      Object.entries(data.hi).forEach(([n, v]) => { if (n !== 'UAE' && n !== 'India') el('path', { d: v.d, 'data-c': n }, hg); });
      labelsG = el('g', { class: 'smap__clabels', 'aria-hidden': 'true' }, svg);
      Object.entries(data.hi).forEach(([n, v]) => { if (n === 'UAE' || n === 'India') return; const t = el('text', { x: v.cx, y: v.cy, 'text-anchor': 'middle' }, labelsG); t.dataset.c = n; t.textContent = n === 'DRC' ? 'DR CONGO' : n.toUpperCase(); });
    }
    pinsG = el('g', { class: 'smap__pins' }, svg);
    STATIONS.forEach((s, i) => {
      const ll = STATION_LL[s[1]]; if (!ll) return;
      const g = el('g', { class: 'smap__pin', tabindex: '0', role: 'button', 'aria-label': `${s[1]}, ${s[2]}, ${s[0]}. Show details` }, pinsG);
      el('circle', { class: 'smap__halo', r: 13 }, g);
      el('path', { class: 'smap__drop', d: 'M0 0c-1.5-4.5-8-8.6-8-14.2a8 8 0 0 1 16 0C8-8.6 1.5-4.5 0 0z' }, g);
      el('circle', { class: 'smap__dot', cy: -14.2, r: 3.2 }, g);
      const p = { g, x: X(ll[1]), y: Y(ll[0]), s, i };
      pins.push(p);
      on(g, 'click', e => { e.stopPropagation(); select(i, true); });
      on(g, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i, true); } });
    });
    stage.replaceChildren(svg);
    apply();
    drag();
    if (sel && sel.value) { filter(sel.value); vb = box(pins.filter(p => p.s[0] === sel.value)) || { ...HOME }; }
    on(window, 'resize', apply);
  }

  /* keep pins and labels the same size on screen whatever the zoom */
  function apply() {
    if (!svg) return;
    const W = stage.clientWidth || 800, H = stage.clientHeight || 500;
    const ar = W / H; let { x, y, w, h } = vb;
    if (w / h > ar) { const nh = w / ar; y -= (nh - h) / 2; h = nh; } else { const nw = h * ar; x -= (nw - w) / 2; w = nw; }
    svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
    const k = w / W;
    pins.forEach(p => p.g.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${k * (p.i === active ? 1.35 : 1)})`));
    if (labelsG) { labelsG.style.fontSize = (13 * k) + 'px'; labelsG.style.letterSpacing = (2 * k) + 'px'; labelsG.style.opacity = w > 90 ? 1 : 0; }
  }

  function fly(target, ms = 1100) {
    cancelAnimationFrame(anim);
    if (RM()) { vb = target; apply(); return; }
    const from = { ...vb }, t0 = performance.now();
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const step = t => {
      const k = ease(Math.min(1, (t - t0) / ms));
      vb = { x: from.x + (target.x - from.x) * k, y: from.y + (target.y - from.y) * k, w: from.w + (target.w - from.w) * k, h: from.h + (target.h - from.h) * k };
      apply(); if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  cleanup(() => cancelAnimationFrame(anim));

  function box(list) {
    if (!list.length) return null;
    const xs = list.map(p => p.x), ys = list.map(p => p.y);
    const pad = 16, x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad * 1.8, y1 = Math.max(...ys) + pad;
    const w = Math.max(x1 - x0, 46), h = Math.max(y1 - y0, 46);
    return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
  }
  const fitTo = list => fly(box(list) || { ...HOME });

  /* one country chosen: only its stations stay on the map, the other countries fade back */
  function filter(country) {
    only = country || '';
    pins.forEach(p => { const off = !!only && p.s[0] !== only; p.g.classList.toggle('is-off', off); p.g.setAttribute('aria-hidden', off); off ? p.g.setAttribute('tabindex', '-1') : p.g.setAttribute('tabindex', '0'); });
    root.classList.toggle('is-filtered', !!only);
    [opsG, labelsG].forEach(g => g && [...g.children].forEach(n => n.classList.toggle('is-on', n.dataset.c === only)));
    const leg = $('.smap__legend span', root); if (leg) leg.lastChild.textContent = only ? `${pins.filter(p => !only || p.s[0] === only).length} Karan stations in ${MAPNAME(only)}` : `${pins.length} Karan stations`;
  }

  function select(i, fromMap) {
    active = i;
    const p = pins.find(q => q.i === i); if (!p) return;
    if (only && p.s[0] !== only) filter(p.s[0]);
    pins.forEach(q => q.g.classList.toggle('is-on', q.i === i));
    pinsG.append(p.g); /* draw the chosen pin above its neighbours */
    const s = p.s, phone = PHONE[s[0]];
    const q = encodeURIComponent(`Karan Filling Station ${s[1]}, ${MAPNAME(s[0])}`);
    card.innerHTML = `<button type="button" class="smap__x" aria-label="Close details">×</button><p class="smap__c">${esc(s[0])} · ${esc(s[2])}${s[3] ? ' <span class="badge">New</span>' : ''}</p><h3>Karan Filling Station · ${esc(s[1])}</h3><p class="smap__acts"><a href="https://www.google.com/maps/search/?api=1&amp;query=${q}" target="_blank" rel="noopener">Directions ↗</a>${phone ? `<a href="tel:${tel(phone)}">Call ${esc(phone)}</a>` : ''}</p>`;
    card.hidden = false;
    on($('.smap__x', card), 'click', () => { card.hidden = true; active = -1; pins.forEach(q2 => q2.g.classList.remove('is-on')); apply(); });
    fly({ x: p.x - 22, y: p.y - 21, w: 44, h: 40 }, fromMap ? 900 : 1200);
    document.dispatchEvent(new CustomEvent('karan:pin', { detail: { index: i } }));
  }

  /* zoom buttons */
  const zoom = f => { const cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2, w = Math.min(600, Math.max(8, vb.w * f)), h = Math.min(600, Math.max(8, vb.h * f)); fly({ x: cx - w / 2, y: cy - h / 2, w, h }, 600); };
  on($('[data-smap-in]', root), 'click', () => zoom(.6));
  on($('[data-smap-out]', root), 'click', () => zoom(1 / .6));
  on($('[data-smap-home]', root), 'click', () => {
    card.hidden = true; active = -1; pins.forEach(q => q.g.classList.remove('is-on'));
    if (sel && sel.value) { sel.value = ''; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    filter(''); fly({ ...HOME });
  });

  /* drag to pan (mouse, pen and touch) */
  function drag() {
    let start = null;
    on(stage, 'pointerdown', e => { if (e.target.closest('.smap__pin')) return; start = { x: e.clientX, y: e.clientY, vb: { ...vb } }; stage.setPointerCapture(e.pointerId); stage.classList.add('is-drag'); });
    on(stage, 'pointermove', e => { if (!start) return; const k = svg.viewBox.baseVal.width / stage.clientWidth; vb = { ...start.vb, x: start.vb.x - (e.clientX - start.x) * k, y: start.vb.y - (e.clientY - start.y) * k }; apply(); });
    const end = () => { start = null; stage.classList.remove('is-drag'); };
    on(stage, 'pointerup', end); on(stage, 'pointercancel', end);
  }

  on(document, 'karan:map', e => {
    const d = e.detail || {};
    if (typeof d.index === 'number') { root.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'center' }); select(d.index); return; }
    card.hidden = true; active = -1; pins.forEach(q => q.g.classList.remove('is-on'));
    filter(d.country);
    fitTo(pins.filter(p => !d.country || p.s[0] === d.country));
  });

  load();
}
