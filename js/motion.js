/* Motion system: calm, slow, damped. Nothing here blocks LCP: hero text is visible in the HTML
   and only translates via CSS. Every effect is skipped under prefers-reduced-motion. */
import { $, $$, on, observe, cleanup, RM, FINE } from './util.js';

const T = { enter: 0.9, word: 1.0, letter: 1.1, count: 1600, hover: 0.5, magnet: 0.9 };
const EASE = 'power3.out', EASE_IO = 'sine.inOut';
const inView = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight * 0.92 && r.bottom > 0; };

/* ---------- reveals (CSS transitions, triggered by IntersectionObserver) ---------- */
export function reveals() {
  const els = $$('[data-reveal], [data-frame]');
  if (RM()) { els.forEach(e => e.classList.add('in')); return; }
  observe(els, (e, io) => {
    if (!e.isIntersecting) return;
    const el = e.target, sibs = el.parentElement ? [...el.parentElement.children].filter(c => c.matches('[data-reveal]')) : [];
    const i = Math.max(0, sibs.indexOf(el));
    el.style.setProperty('--delay', `${Math.min(i * 0.09, 0.45)}s`);
    el.classList.add('in'); io.unobserve(el);
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
}

/* ---------- counters ---------- */
export function counters() {
  const els = $$('[data-count]');
  if (RM()) return;
  els.forEach(el => { if (!inView(el)) el.textContent = '0'; });
  observe(els, (e, io) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, n = +el.dataset.count, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / T.count), v = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(n * v).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, { threshold: 0.4 });
}

/* ---------- GSAP-powered pieces (optional enhancement) ---------- */
export function gsapMotion() {
  const G = window.gsap, ST = window.ScrollTrigger;
  if (!G || !ST || RM()) return;
  G.registerPlugin(ST);
  cleanup(() => { ST.getAll().forEach(t => t.kill()); G.killTweensOf('*'); });

  /* section headings: word-by-word rise, only for headings below the fold */
  $$('[data-split]').forEach(h => {
    if (inView(h)) return;
    const words = splitWords(h);
    G.set(words, { yPercent: 105 });
    ST.create({ trigger: h, start: 'top 88%', once: true, onEnter: () => G.to(words, { yPercent: 0, duration: T.word, ease: EASE, stagger: 0.06 }) });
  });

  /* manifesto: words brighten as you read */
  $$('[data-manifesto]').forEach(m => {
    const words = splitWords(m, true);
    G.fromTo(words, { opacity: 0.82 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: m, start: 'top 80%', end: 'bottom 45%', scrub: 1.2 } });
  });

  /* Speed / Skill / Scale panels: restored from the earlier version */
  $$('[data-sss]').forEach(box => {
    const tl = G.timeline({ scrollTrigger: { trigger: box, start: 'top 82%' } });
    $$(':scope>li', box).forEach((c, i) => {
      tl.from(c, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.35, ease: 'expo.inOut' }, i * .22)
        .fromTo($$('.w1 .ch', c), LETTER[i], { ...SHOWN, duration: 1.2, stagger: .07, ease: 'expo.out' }, i * .22 + .6)
        .from($$('p,.no', c), { y: 24, opacity: 0, duration: 1.05, ease: 'expo.out' }, i * .22 + .95)
        .from($('.fx', c), { opacity: 0, scale: .8, duration: 1.6, ease: 'expo.out' }, i * .22 + .7);
    });
  });

  chapters(G);
  stackedCards(G);

  /* CTA ring + footer word: slow scroll-linked drift */
  $$('.cta').forEach(c => G.fromTo($('.cta__ring', c), { rotate: -20, scale: 0.85 }, { rotate: 40, scale: 1.08, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: 1.5 } }));
  const fw = $('.ftr__word'); if (fw) G.fromTo(fw, { yPercent: 35 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top bottom', end: 'bottom bottom', scrub: 1.5 } });

  /* group-company marquee: slow, pauses on hover/focus */
  $$('[data-marquee]').forEach(t => {
    const tw = G.to(t, { xPercent: -50, duration: 60, ease: 'none', repeat: -1 });
    on(t, 'mouseenter', () => G.to(tw, { timeScale: 0, duration: 0.8 }));
    on(t, 'mouseleave', () => G.to(tw, { timeScale: 1, duration: 0.8 }));
  });

  pointerEffects(G);
  addEventListener('load', () => ST.refresh(), { once: true });
}

/* Earlier-version letter effects: Speed streaks in, Skill flips up, Scale grows. */
const LETTER = [
  { x: -160, skewX: 45, opacity: 0, filter: 'blur(8px)' },
  { rotationX: -100, yPercent: 60, opacity: 0, transformOrigin: '50% 100%' },
  { scaleY: 0, opacity: 0, transformOrigin: '50% 100%' }
];
const SHOWN = { x: 0, y: 0, xPercent: 0, yPercent: 0, skewX: 0, rotationX: 0, scaleY: 1, scale: 1, opacity: 1, filter: 'blur(0px)' };

/* Speed → Skill → Scale cinematic chapters: restored from the earlier version */
function chapters(G) {
  const ch = $('[data-chap]'); if (!ch) return;
  ch.classList.add('pinned'); cleanup(() => ch.classList.remove('pinned'));
  const sc = $$('.scene', ch), ix = $$('.ix span', ch);
  const small = innerWidth <= 760;   /* phones: shorter sequence, first chapter visible on arrival */
  sc.forEach((s, i) => { if (i) G.set(s, { clipPath: 'inset(100% 0% 0% 0%)' }); if (small && !i) return; G.set($$('.ln i,.fact', s), { yPercent: 110, opacity: 0 }); G.set($$('.big .ch', s), { opacity: 0 }); });
  const tl = G.timeline({ scrollTrigger: { trigger: ch, start: 'top top', end: () => '+=' + innerHeight * (small ? 3.2 : 5.5), pin: true, scrub: 1.6, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: s => { const k = Math.min(2, Math.floor(s.progress * 3)); ix.forEach((e, i) => e.classList.toggle('on', i === k)); } } });
  sc.forEach((s, i) => {
    if (i) tl.to(s, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power2.inOut' }).fromTo($('video', s), { scale: 1.3 }, { scale: 1, duration: 1.8, ease: 'power2.out' }, '<');
    if (!(small && !i)) tl.fromTo($$('.big .ch', s), LETTER[i], { ...SHOWN, duration: .9, stagger: .08, ease: 'expo.out' })
      .to($$('.ln i', s), { yPercent: 0, opacity: 1, duration: .65, stagger: .45 })
      .to($('.fact', s), { yPercent: 0, opacity: 1, duration: .5 });
    tl.to({}, { duration: small ? .6 : 1 });
    if (i < 2) tl.to($('.cap', s), { opacity: 0, y: -60, duration: .65 });
  });
}

/* Business showcase: the block pins, each business wipes up over the last while the one behind
   eases back; its text rises line by line; a progress rail tracks the four. */
function stackedCards(G) {
  const box = $('.scards'); if (!box) return;
  const cards = $$('.scard', box), rail = $$('.sprog li', box);
  if (cards.length < 2) return;
  const parts = c => [$('.no', c), $('h3', c), $('.lead', c), ...$$('.chips li', c), $('.btn', c)].filter(Boolean);
  const mm = G.matchMedia(); cleanup(() => mm.revert());
  mm.add('(min-height: 560px)', () => {
    box.classList.add('is-pinned');
    cards.forEach((c, i) => {
      G.set(c, { zIndex: i + 1 });
      if (i) { G.set(c, { clipPath: 'inset(100% 0% 0% 0% round 40px)' }); G.set(parts(c), { y: 46, opacity: 0 }); }
    });
    /* first business introduces itself when the section arrives */
    G.from(parts(cards[0]), { y: 46, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: box, start: 'top 75%', once: true } });
    G.fromTo(cards[0].firstElementChild, { scale: 1.18 }, { scale: 1, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: box, start: 'top 80%', once: true } });

    const seg = 1 / (cards.length - 1);
    const tl = G.timeline({ defaults: { ease: 'power3.inOut' }, scrollTrigger: {
      trigger: box, start: 'center center', end: () => '+=' + innerHeight * 2.6, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: st => {
        const k = Math.min(cards.length - 1, Math.round(st.progress / seg));
        rail.forEach((li, i) => { li.classList.toggle('on', i === k); li.style.setProperty('--f', i < k ? 1 : i === k ? 1 : 0); });
      } } });
    tl.to({}, { duration: .35 }); /* short hold on the first card */
    cards.slice(1).forEach((c, j) => {
      const prev = cards[j];
      tl.to(c, { clipPath: 'inset(0% 0% 0% 0% round 40px)', duration: 1 })
        .fromTo(c.firstElementChild, { scale: 1.3, yPercent: 10 }, { scale: 1, yPercent: 0, duration: 1.3, ease: 'power2.out' }, '<')
        .to(prev, { scale: .9, yPercent: -3, filter: 'brightness(.55)', duration: 1 }, '<')
        .to(parts(c), { y: 0, opacity: 1, duration: .55, stagger: .07, ease: 'power3.out' }, '-=.45')
        .to({}, { duration: .5 }); /* hold so each business can be read */
    });
    return () => { box.classList.remove('is-pinned'); G.set([...cards, ...cards.flatMap(parts), ...cards.map(c => c.firstElementChild)], { clearProps: 'all' }); };
  });
}

/* Cursor, magnetic buttons, gentle card tilt — fine pointers only */
function pointerEffects(G) {
  if (!FINE()) return;
  /* the fuel-nozzle cursor (fx.js) replaces the old ring cursor */
  $$('[data-magnet]').forEach(b => {
    on(b, 'pointermove', e => { const r = b.getBoundingClientRect(); G.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: T.magnet, ease: EASE }); });
    on(b, 'pointerleave', () => G.to(b, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, .5)' }));
  });
  $$('[data-tilt]').forEach(el => {
    on(el, 'pointermove', e => { const r = el.getBoundingClientRect(); G.to(el, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 6, rotateX: -((e.clientY - r.top) / r.height - 0.5) * 6, transformPerspective: 900, duration: 0.8, ease: EASE }); });
    on(el, 'pointerleave', () => G.to(el, { rotateX: 0, rotateY: 0, duration: 1, ease: EASE }));
  });
}

/* Wrap each word in a mask span; text stays readable to assistive tech. */
function splitWords(el, flat = false) {
  if (el.dataset.split === 'done') return $$('.w-i', el);
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.append(' '); return; }
        const inner = document.createElement('span'); inner.className = 'w-i'; inner.textContent = p; inner.style.display = 'inline-block';
        if (flat) { frag.append(inner); return; }
        const outer = document.createElement('span'); outer.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em';
        outer.append(inner); frag.append(outer);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
  });
  walk(el); el.dataset.split = 'done';
  return $$('.w-i', el);
}
