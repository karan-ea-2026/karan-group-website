/* Small shared helpers and a teardown registry. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FINE = () => matchMedia('(pointer: fine)').matches;
export const SAVE_DATA = () => !!(navigator.connection && navigator.connection.saveData);

const teardowns = new Set();
/** Register a cleanup function (observers, listeners, rAF loops). */
export const cleanup = fn => { if (fn) teardowns.add(fn); return fn; };
/** addEventListener that returns its own remover and registers it for teardown. */
export const on = (el, type, fn, opts) => {
  if (!el) return () => {};
  el.addEventListener(type, fn, opts);
  const off = () => el.removeEventListener(type, fn, opts);
  teardowns.add(off); return off;
};
/** Run every registered cleanup (called on pagehide when the page is not kept in bfcache). */
export const teardown = () => { teardowns.forEach(fn => { try { fn(); } catch (e) { /* ignore */ } }); teardowns.clear(); };

/** IntersectionObserver helper that auto-registers disconnect. */
export const observe = (els, cb, opts) => {
  const io = new IntersectionObserver(entries => entries.forEach(e => cb(e, io)), opts);
  els.forEach(el => io.observe(el));
  cleanup(() => io.disconnect());
  return io;
};

/** Escape text for safe insertion as HTML. */
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
