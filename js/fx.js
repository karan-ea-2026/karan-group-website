/* Decorative effects: a "fantasy" background (drifting teal/gold glows + rising oil bubbles)
   and a pouring-oil cursor (gooey golden drops). Both are aria-hidden, pointer-events: none,
   off under prefers-reduced-motion; the cursor only on fine pointers. */
import { on, cleanup, RM, FINE } from './util.js';

const rand = (a, b) => a + Math.random() * (b - a);

/* ---------- fantasy background ---------- */
export function fantasy() {
  if (document.querySelector('.bgfx')) return;
  const bg = document.createElement('div');
  bg.className = 'bgfx'; bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = '<i class="bgfx__a"></i><i class="bgfx__b"></i><i class="bgfx__c"></i><i class="bgfx__d"></i><canvas class="bgfx__motes"></canvas>';
  document.body.prepend(bg);
  cleanup(() => bg.remove());
  if (RM()) return;

  const cv = bg.querySelector('canvas'), ctx = cv.getContext('2d');
  const dpr = Math.min(1.5, devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); on(window, 'resize', size);

  const N = Math.round(Math.min(70, (innerWidth * innerHeight) / 22000));
  const motes = Array.from({ length: N }, () => mote(true));
  function mote(anyY) {
    const gold = Math.random() < .7;
    return { x: rand(0, innerWidth), y: anyY ? rand(0, innerHeight) : innerHeight + 20, r: rand(1, gold ? 3.6 : 2.4), vy: rand(.12, .45), ph: rand(0, 6.28), sw: rand(.2, .8), gold, tw: rand(.002, .006) };
  }
  let raf = 0, last = performance.now();
  const tick = t => {
    const dt = Math.min(50, t - last) / 16.7; last = t;
    ctx.clearRect(0, 0, W, H);
    for (const m of motes) {
      m.y -= m.vy * dt; m.ph += .012 * dt;
      const x = m.x + Math.sin(m.ph) * 14 * m.sw;
      if (m.y < -20) Object.assign(m, mote(false));
      const a = .25 + .35 * (0.5 + 0.5 * Math.sin(t * m.tw + m.ph));
      const g = ctx.createRadialGradient(x - m.r * .3, m.y - m.r * .3, 0, x, m.y, m.r * 3);
      g.addColorStop(0, m.gold ? `rgba(255,214,110,${a})` : `rgba(127,227,230,${a})`);
      g.addColorStop(.35, m.gold ? `rgba(249,186,25,${a * .45})` : `rgba(33,136,140,${a * .45})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, m.y, m.r * 3, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  };
  const run = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  run(); on(document, 'visibilitychange', run);
  cleanup(() => cancelAnimationFrame(raf));
}

/* ---------- fuel-nozzle cursor dripping diesel into the page ---------- */
/* The page is treated as the surface of a diesel tank seen from above. The pointer is a small
   nozzle; as it moves, single drops fall from the spout into the surface and send out circular
   ripples that spread and fade. Clicking drops a bigger splash. Fine pointers only; off under
   reduced motion. */
const NOZZLE = `<svg viewBox="0 0 40 30" width="44" height="33" aria-hidden="true">
  <path d="M13 17 L3 26" stroke="#C9D1D9" stroke-width="3.2" stroke-linecap="round"/>
  <rect x="12" y="8" width="24" height="10" rx="5" fill="#1F262E" stroke="#56616D" stroke-width="1"/>
  <path d="M17 18 C18 25 31 25 33 18" fill="none" stroke="#21888C" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="30" cy="13" r="2" fill="#F9BA19"/>
</svg>`;
const TIP = { x: 3 * 44 / 40, y: 26 * 33 / 30 };   /* spout tip in rendered pixels: the hotspot */

export function oilCursor() {
  if (!FINE() || RM()) return;
  const root = document.documentElement;
  const nz = document.createElement('div'); nz.className = 'nozzle is-off'; nz.setAttribute('aria-hidden', 'true'); nz.innerHTML = NOZZLE;
  const cv = document.createElement('canvas'); cv.className = 'diesel'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv, nz);
  cleanup(() => { nz.remove(); cv.remove(); root.classList.remove('has-nozzle'); });
  const ctx = cv.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); on(window, 'resize', size);

  let x = -100, y = -100, travelled = 0, lastDrop = 0, raf = 0, running = false;
  const drops = [], rings = [];

  /* The normal cursor is hidden only while the nozzle is actually showing: not before the
     pointer position is known, not over form fields, and not while a pop-up (drawer, photo
     viewer, apply form) is open, since those sit above everything else. */
  const show = on2 => { nz.classList.toggle('is-off', !on2); root.classList.toggle('has-nozzle', on2); };
  const place = () => { nz.style.transform = `translate(${x - TIP.x}px, ${y - TIP.y}px)`; };
  const blocked = target => !!(target?.closest?.('input, textarea, select, [contenteditable="true"]') || document.querySelector('dialog[open]:modal'));

  /* carry the pointer position across page changes so the nozzle is there straight away */
  try {
    const saved = JSON.parse(sessionStorage.getItem('karan-ptr') || 'null');
    if (saved && Date.now() - saved.t < 8000) { x = saved.x; y = saved.y; place(); show(true); }
  } catch (e) { /* storage unavailable: wait for the first move */ }
  on(window, 'pagehide', () => { try { if (x > -50) sessionStorage.setItem('karan-ptr', JSON.stringify({ x, y, t: Date.now() })); } catch (e) {} });

  on(window, 'pointermove', e => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const nx = e.clientX, ny = e.clientY;
    if (x > -50) travelled += Math.hypot(nx - x, ny - y);
    x = nx; y = ny; place();
    const off = blocked(e.target);
    show(!off);
    /* calm: one small drop per ~220px of travel, never more than ~2 a second */
    if (!off && travelled > 220 && performance.now() - lastDrop > 450) { travelled = 0; drop(false); }
  }, { passive: true });
  on(document, 'pointerleave', () => show(false));
  on(window, 'pointerdown', e => { if (e.button === 0 && !blocked(e.target) && x > -50) drop(true); });
  /* dialogs opening or closing change whether the nozzle may show */
  const mo = new MutationObserver(() => { if (x > -50) show(!document.querySelector('dialog[open]:modal')); });
  mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  cleanup(() => mo.disconnect());

  function drop(big) { drops.push({ x, y, t0: performance.now(), big }); lastDrop = performance.now(); start(); }
  function start() { if (!running && !document.hidden) { running = true; raf = requestAnimationFrame(tick); } }

  const FALL = 220, LIFE = 1200;
  function tick(t) {
    ctx.clearRect(0, 0, W, H);
    /* soft ripples: two faint rings that spread a little and fade */
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i], age = t - r.t0;
      if (age > LIFE + 200) { rings.splice(i, 1); continue; }
      for (let k = 0; k < 2; k++) {
        const u = (age - k * 200) / LIFE; if (u <= 0 || u >= 1) continue;
        const R = (r.big ? 60 : 38) * (1 - Math.pow(1 - u, 2.4)) + 2, a = Math.pow(1 - u, 2) * (r.big ? .5 : .32) * (1 - k * .35);
        const lw = Math.max(.5, (r.big ? 1.8 : 1.3) * (1 - u * .6));
        ctx.lineWidth = lw; ctx.strokeStyle = `rgba(240,190,80,${a})`;
        ctx.beginPath(); ctx.arc(r.x, r.y, R, 0, 6.283); ctx.stroke();
        ctx.lineWidth = lw * .5; ctx.strokeStyle = `rgba(255,240,200,${a * .6})`;
        ctx.beginPath(); ctx.arc(r.x, r.y, R + lw * .4, -2.4, -.8); ctx.stroke();
      }
    }
    /* falling drop: small, shrinks as it falls into the surface */
    for (let i = drops.length - 1; i >= 0; i--) {
      const p = drops[i], u = (t - p.t0) / FALL;
      if (u >= 1) { rings.push({ x: p.x, y: p.y + 4, t0: t, big: p.big }); drops.splice(i, 1); continue; }
      const r = (p.big ? 3.2 : 2.4) * (1 - u * .5), yy = p.y + u * 4;
      ctx.fillStyle = `rgba(222,165,35,${.9 - u * .4})`; ctx.beginPath(); ctx.ellipse(p.x, yy, r, r * 1.2, 0, 0, 6.283); ctx.fill();
    }
    if (drops.length || rings.length) raf = requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, W, H); }
  }
  on(document, 'visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); running = false; } });
  cleanup(() => cancelAnimationFrame(raf));
}
