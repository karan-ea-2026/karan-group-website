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

const run = fn => { try { fn(); } catch (e) { console.error('[karan]', fn.name, e); } };

run(header); run(menus); run(dialogs); run(lightbox); run(tabs); run(filters); run(rails); run(swipeHints);
run(() => initForms()); run(() => apply(initForms)); run(finder); run(finderMini); run(media); run(stationMap); run(maps); run(chat);
run(fantasy); run(oilCursor);
run(reveals); run(counters);
/* GSAP scripts are deferred classic scripts, so they are ready before this module runs. */
run(gsapMotion);

/* Pages kept in the back/forward cache keep their state; others are cleaned up. */
addEventListener('pagehide', e => { if (!e.persisted) teardown(); });
