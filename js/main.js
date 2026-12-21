/* Entry point. Every feature is independent: one failing never blocks the rest. */
import { teardown } from './util.js';
import { header, menus, dialogs, lightbox, tabs, filters, rails, apply, swipeHints } from './ui.js';
import { initForms } from './forms.js';
import { finder, finderMini } from './finder.js';
import { media } from './media.js';
import { maps } from './map.js';
import { stationMap } from './smap.js';
import { chat } from './chat.js';
import { reveals, counters, gsapMotion } from './motion.js';
import { fantasy, oilCursor } from './fx.js';
import { themeSwitch } from './theme.js';

const run = fn => { try { fn(); } catch (e) { console.error('[karan]', fn.name, e); } };

run(themeSwitch); run(header); run(menus); run(dialogs); run(lightbox); run(tabs); run(filters); run(rails); run(swipeHints);
run(() => initForms()); run(() => apply(initForms)); run(finder); run(finderMini); run(media); run(stationMap); run(maps); run(chat);
run(fantasy); run(oilCursor);
run(reveals); run(counters);
/* The animation library only drives effects below the first screen, so it loads after the page
   has finished loading and never competes with the first paint. */
const loadScript = src => new Promise((ok, fail) => { const t = document.createElement('script'); t.src = src; t.onload = ok; t.onerror = fail; document.head.append(t); });
const startMotion = () => {
  if (!document.documentElement.classList.contains('m')) return;   /* reduced motion: skip entirely */
  loadScript('js/vendor/gsap.min.js').then(() => loadScript('js/vendor/ScrollTrigger.min.js')).then(() => run(gsapMotion)).catch(() => {});
};
if (document.readyState === 'complete') startMotion(); else addEventListener('load', startMotion, { once: true });

/* Pages kept in the back/forward cache keep their state; others are cleaned up. */
addEventListener('pagehide', e => { if (!e.persisted) teardown(); });
