/* Header, navigation, dialogs, tabs, filters, rails, lightbox. */
import { $, $$, on, cleanup } from './util.js';

/* ---------- header: solid on scroll, hide on scroll down, progress ---------- */
export function header() {
  const hdr = $('[data-hdr]'); if (!hdr) return;
  let last = scrollY, ticking = false;
  const update = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    hdr.classList.toggle('is-solid', y > 24);
    const menuOpen = hdr.querySelector('.mega.is-open, .dd[open]');
    hdr.classList.toggle('is-hidden', y > 320 && y > last + 4 && !menuOpen);
    if (y < last - 4) hdr.classList.remove('is-hidden');
    hdr.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    last = y; ticking = false;
  };
  cleanup(on(window, 'scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true }));
  update();
  /* keep anchored targets clear of the fixed header */
  const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--hdr', hdr.offsetHeight + 'px'));
  ro.observe(hdr); cleanup(() => ro.disconnect());
}

/* ---------- mega menu (disclosure) + countries dropdown ---------- */
export function menus() {
  $$('[data-mega]').forEach(m => {
    const b = $('button', m);
    const set = open => { m.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open); };
    let hoverAt = 0;
    on(b, 'click', () => set(performance.now() - hoverAt < 600 ? true : !m.classList.contains('is-open')));
    on(m, 'mouseenter', () => { if (matchMedia('(hover: hover)').matches) { hoverAt = performance.now(); set(true); } });
    on(m, 'mouseleave', () => matchMedia('(hover: hover)').matches && set(false));
    on(m, 'focusout', e => { if (!m.contains(e.relatedTarget)) set(false); });
    on(m, 'keydown', e => { if (e.key === 'Escape') { set(false); b.focus(); } });
  });
  $$('[data-dd]').forEach(dd => {
    on(dd, 'keydown', e => { if (e.key === 'Escape' && dd.open) { dd.open = false; $('summary', dd).focus(); } });
  });
  on(document, 'click', e => { $$('[data-dd][open]').forEach(dd => { if (!dd.contains(e.target)) dd.open = false; }); });
}

/* ---------- dialogs: native <dialog> gives focus trapping + Esc; we restore focus ---------- */
const openers = new WeakMap();
export function openDialog(d, from = document.activeElement) {
  if (!d || d.open) return;
  openers.set(d, from);
  d.classList.contains('chat') ? d.show() : d.showModal();
  if (d.classList.contains('chat')) document.addEventListener('keydown', escChat);
  const ctrl = document.querySelector(`[aria-controls="${d.id}"]`); if (ctrl) ctrl.setAttribute('aria-expanded', 'true');
  const f = d.querySelector('[autofocus], input, button:not([data-close]), a, [tabindex="0"]'); (f || d).focus();
}
function escChat(e) { if (e.key === 'Escape') { const c = $('#chat'); if (c && c.open) { e.preventDefault(); closeDialog(c); } } }
export function closeDialog(d) {
  if (!d || !d.open) return;
  d.close();
}
export function dialogs() {
  $$('dialog').forEach(d => {
    on(d, 'close', () => {
      const ctrl = document.querySelector(`[aria-controls="${d.id}"]`); if (ctrl) ctrl.setAttribute('aria-expanded', 'false');
      if (d.classList.contains('chat')) document.removeEventListener('keydown', escChat);
      const back = openers.get(d); if (back && back.focus) back.focus();
    });
    on(d, 'click', e => { if (e.target === d && !d.classList.contains('chat')) closeDialog(d); });
    $$('[data-close]', d).forEach(b => on(b, 'click', () => closeDialog(d)));
  });
  $$('[data-open]').forEach(b => on(b, 'click', () => openDialog($('#' + b.dataset.open), b)));
  /* close the drawer when a link inside it is followed */
  const drawer = $('#drawer'); if (drawer) $$('a', drawer).forEach(a => on(a, 'click', () => closeDialog(drawer)));
}

/* ---------- lightbox ---------- */
export function lightbox() {
  const lb = $('#lightbox'); if (!lb) return;
  const im = $('img', lb);
  $$('[data-lightbox]').forEach(b => on(b, 'click', () => {
    im.removeAttribute('src'); im.alt = b.dataset.alt || '';
    im.src = b.dataset.lightbox; openDialog(lb, b);
  }));
}

/* ---------- tabs (WAI-ARIA pattern, hash-aware) ---------- */
export function tabs() {
  $$('[data-tabs]').forEach(root => {
    const tabs = $$('[role="tab"]', root), panels = $$('[role="tabpanel"]', root);
    root.classList.add('is-ready');
    const select = (t, focus) => {
      tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      panels.forEach(p => { p.hidden = p.id !== t.getAttribute('aria-controls'); });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      on(t, 'click', () => { select(t); history.replaceState(null, '', '#' + t.getAttribute('aria-controls')); });
      on(t, 'keydown', e => {
        const k = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i }[e.key];
        if (k === undefined) return; e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true);
      });
    });
    const fromHash = () => { const t = tabs.find(x => '#' + x.getAttribute('aria-controls') === location.hash); select(t || tabs[0]); };
    fromHash(); on(window, 'hashchange', fromHash);
  });
}

/* ---------- filter chips (offices, jobs) ---------- */
export function filters() {
  $$('[data-filter]').forEach(group => {
    const sec = group.closest('section'), list = $('[data-filter-list]', sec), status = $('[data-filter-status]', sec);
    const items = $$('[data-key]', list);
    $$('button', group).forEach(b => on(b, 'click', () => {
      $$('button', group).forEach(x => x.setAttribute('aria-pressed', x === b));
      let n = 0; items.forEach(it => { const show = !b.dataset.val || it.dataset.key === b.dataset.val; it.hidden = !show; n += show; });
      if (status) status.textContent = `${n} result${n === 1 ? '' : 's'}${b.dataset.val ? ' in ' + b.dataset.val : ''}`;
    }));
  });
}

/* ---------- native horizontal rail with buttons + arrow keys ---------- */
export function rails() {
  $$('[data-rail]').forEach(r => {
    const t = $('.rail__track', r), step = () => (t.firstElementChild?.offsetWidth || 300) + 20;
    const go = dir => t.scrollBy({ left: dir * step(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    on($('[data-rail-prev]', r), 'click', () => go(-1));
    on($('[data-rail-next]', r), 'click', () => go(1));
    on(t, 'keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  });
}

/* ---------- job application modal ---------- */
export function apply(initForms) {
  const tpl = $('#apply-tpl'), modal = $('#modal'); if (!tpl || !modal) return;
  $$('[data-apply]').forEach(b => on(b, 'click', () => {
    const body = $('.modal__body', modal); body.replaceChildren(tpl.content.cloneNode(true));
    $('.modal__role', body).textContent = b.dataset.apply;
    const f = $('form', body);
    const hidden = document.createElement('input'); hidden.type = 'hidden'; hidden.name = 'Role'; hidden.value = b.dataset.apply; f.prepend(hidden);
    initForms(body); openDialog(modal, b);
  }));
}

/* ---------- phones: hint that card rows can be swiped ---------- */
export function swipeHints() {
  const mq = matchMedia('(max-width: 760px)');
  const apply = () => {
    $$('.swipe-hint').forEach(h => h.remove());
    if (!mq.matches) return;
    $$('.cards, .films, .news, .offices').forEach(row => {
      if (row.scrollWidth <= row.clientWidth + 8 || row.children.length < 2) return;
      const h = document.createElement('p'); h.className = 'swipe-hint'; h.setAttribute('aria-hidden', 'true');
      h.textContent = `Swipe for more · ${row.children.length}`;
      row.before(h);
    });
  };
  apply(); on(mq, 'change', apply);
}
