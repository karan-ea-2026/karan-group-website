/* Resilient video loading: posters first, sources attached near the viewport,
   play only while visible, never autoplay under reduced motion or Save-Data. */
import { $$, observe, on, cleanup, RM, SAVE_DATA } from './util.js';

export function media() {
  const vids = $$('video[data-src]');
  /* posters below the first screen load only when their video comes near */
  const posters = $$('video[data-poster]');
  observe(posters, (e, io) => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.poster = e.target.dataset.poster; }, { rootMargin: '600px 0px' });
  if (!vids.length) return;
  const still = RM() || SAVE_DATA();
  const load = v => {
    if (v.dataset.loaded) return;
    v.dataset.loaded = '1';
    v.preload = 'metadata';
    on(v, 'error', () => { v.removeAttribute('src'); v.dataset.failed = '1'; }, { once: true }); /* poster stays as fallback */
    v.src = v.dataset.src;
  };
  observe(vids, (e) => {
    const v = e.target;
    if (e.isIntersecting) {
      load(v);
      if (!still && !v.dataset.failed) { const p = v.play(); if (p) p.catch(() => {}); }
    } else if (!v.paused) v.pause();
  }, { rootMargin: '300px 0px', threshold: 0.01 });
  /* pause everything when the tab is hidden */
  cleanup(on(document, 'visibilitychange', () => { if (document.hidden) vids.forEach(v => v.pause()); }));
}
