/* Station finder: one state object, URL-driven (?country=&q=), no re-rendering of markup. */
import { $, $$, on } from './util.js';

const ART = () => document.documentElement.dataset.env === 'artifact'; /* viewer allows only plain #name addresses */
const slug = c => c.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/* Home-page mini finder: production uses ?country=&q=; the artifact build passes #in-<country> */
export function finderMini() {
  const f = $('[data-finder-mini]'); if (!f) return;
  /* the home map follows the country picked here */
  on(f.elements.country, 'change', () => document.dispatchEvent(new CustomEvent('karan:map', { detail: { country: f.elements.country.value } })));
  if (!ART()) return;
  on(f, 'submit', e => {
    e.preventDefault();
    try { sessionStorage.setItem('karan-q', f.elements.q?.value || ''); } catch (err) {}
    const c = f.elements.country.value;
    location.href = 'stations.html' + (c ? '#in-' + slug(c) : '');
  });
}

export function finder() {
  const form = $('[data-finder]'), list = $('[data-station-list]');
  if (!form || !list) return;
  const items = $$('.station', list), bars = $$('.bar[data-country]'), count = $('.finder__count');
  const sel = form.elements.country, q = form.elements.q, total = items.length;
  const params = new URLSearchParams(location.search);
  const state = { country: params.get('country') || '', q: (params.get('q') || '').slice(0, 60) };
  if (ART()) {
    const m = location.hash.match(/^#in-([a-z0-9-]+)$/);
    const hit = m && [...sel.options].find(o => o.value && slug(o.value) === m[1]);
    if (hit) state.country = hit.value;
    try { state.q = (sessionStorage.getItem('karan-q') || '').slice(0, 60); sessionStorage.removeItem('karan-q'); } catch (err) {}
  }

  /* Station map: follows the country filter; "Show on map" focuses one station */
  let lastCountry = null;
  const mapCountry = () => { if (state.country === lastCountry) return; lastCountry = state.country; document.dispatchEvent(new CustomEvent('karan:map', { detail: { country: state.country } })); };
  items.forEach(li => {
    const b = $('[data-map-i]', li); if (!b) return;
    on(b, 'click', () => document.dispatchEvent(new CustomEvent('karan:map', { detail: { index: +b.dataset.mapI } })));
  });
  on(document, 'karan:pin', e => items.forEach(li => li.classList.toggle('is-on', +($('[data-map-i]', li)?.dataset.mapI) === e.detail.index)));

  /* phones: show the first 12 matching stations, with a button for the rest */
  const small = matchMedia('(max-width: 760px)');
  let expanded = false;
  const more = document.createElement('p'); more.className = 'stations-more';
  const moreBtn = document.createElement('button'); moreBtn.type = 'button'; moreBtn.className = 'btn btn--line'; more.append(moreBtn);
  list.after(more);
  on(moreBtn, 'click', () => { expanded = true; render(false); });
  on(small, 'change', () => render(false));

  const render = (announce = true) => {
    sel.value = state.country; q.value = state.q;
    const needle = state.q.trim().toLowerCase();
    let n = 0;
    items.forEach(li => {
      const show = (!state.country || li.dataset.country === state.country) && (!needle || li.dataset.q.includes(needle));
      li.hidden = !show; n += show;
    });
    bars.forEach(b => b.setAttribute('aria-pressed', b.dataset.country === state.country));
    list.classList.toggle('is-empty', n === 0);
    let shown = 0;
    items.forEach(li => { if (li.hidden) { li.removeAttribute('data-cap'); return; } shown++; li.toggleAttribute('data-cap', small.matches && !expanded && shown > 12); });
    more.hidden = !(small.matches && !expanded && n > 12);
    moreBtn.textContent = `Show all ${n} stations`;
    mapCountry();
    if (count && announce) count.textContent = n
      ? `Showing ${n} of ${total} stations${state.country ? ' in ' + state.country : ''}${needle ? ` matching “${state.q.trim()}”` : ''}`
      : `No stations match. Try another town, or choose All countries.`;
  };
  const sync = () => {
    if (ART()) return;
    const u = new URL(location.href);
    state.country ? u.searchParams.set('country', state.country) : u.searchParams.delete('country');
    state.q ? u.searchParams.set('q', state.q) : u.searchParams.delete('q');
    try { history.replaceState(null, '', u); } catch (e) { /* sandboxed viewers may block this */ }
  };
  on(form, 'submit', e => { e.preventDefault(); expanded = false; state.country = sel.value; state.q = q.value; render(); sync(); });
  on(sel, 'change', () => { state.country = sel.value; render(); sync(); });
  let t; on(q, 'input', () => { clearTimeout(t); t = setTimeout(() => { state.q = q.value; render(); sync(); }, 250); });
  bars.forEach(b => on(b, 'click', () => { state.country = state.country === b.dataset.country ? '' : b.dataset.country; render(); sync(); }));
  render(!!(state.country || state.q));
}
