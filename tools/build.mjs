/* Static site generator: writes one HTML file per page into dist/.
   Usage: node tools/build.mjs            (production, for Vercel / any static host)
          node tools/build.mjs --artifact (adds the claude.ai artifact search meta)   */
import fs from 'node:fs';
import path from 'node:path';
import { SITE, PHONE, STATIONS, countStations, COUNTRIES, OFFICES, JOBS, PEOPLE, NEWS, PARTNER } from '../js/data.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
const ARTIFACT = process.argv.includes('--artifact');
const SIZES = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/img-sizes.json'), 'utf8'));
const VERSION = Date.now().toString(36);

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (id, cls = '') => `<svg class="ic ${cls}" aria-hidden="true" focusable="false"><use href="img/sprite.svg#i-${id}"></use></svg>`;
const img = (src, alt = '', { eager = false, cls = '', sizes = '' } = {}) => {
  const [w, h] = SIZES[src] || [1600, 900];
  return `<img src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${cls ? ` class="${cls}"` : ''}${sizes ? ` sizes="${sizes}"` : ''}>`;
};
const vid = (name, { lcp = false } = {}) => `<video class="vid" muted loop playsinline preload="${lcp ? 'metadata' : 'none'}" ${lcp ? 'poster' : 'data-poster'}="img/v-${name}.webp" data-src="videos/${name}.mp4" width="1600" height="900" aria-hidden="true" tabindex="-1"></video>`;
const btn = (href, label, kind = 'gold', extra = '') => `<a class="btn btn--${kind}" href="${href}"${extra}><span>${label}</span>${ic('arrow')}</a>`;
const slugFile = c => `country-${c.slug}.html`;
const tel = p => p.replace(/[^+\d]/g, '');
const ST_COUNTRIES = [...new Set(STATIONS.map(s => s[0]))];
const N_STATIONS = STATIONS.length;

const shead = (k, h, lead = '', aside = '', id = '') => `<header class="shead"><div class="shead__text"><p class="kicker" data-reveal>${k}</p><h2${id ? ` id="${id}"` : ''} data-split>${h}</h2>${lead ? `<p class="lead" data-reveal>${lead}</p>` : ''}</div>${aside ? `<div class="shead__aside" data-reveal>${aside}</div>` : ''}</header>`;
const kpis = (list, cls = '') => `<ul class="kpis ${cls}">${list.map(([n, suf, label, pre = '']) => `<li data-reveal><strong><span class="kpi-pre">${pre}</span><span data-count="${n}">${Number(n).toLocaleString('en-US')}</span><span class="kpi-suf">${suf}</span></strong><span>${label}</span></li>`).join('')}</ul>`;
const acc = items => `<div class="acc">${items.map(([t, body], i) => `<details class="acc__item" data-reveal${i === 0 ? ' open' : ''}><summary><span>${t}</span>${ic('chev', 'acc__chev')}</summary><div class="acc__body">${body}</div></details>`).join('')}</div>`;
const card = ({ icon, title, text, href, more }) => `<article class="card" data-reveal${href ? ' data-tilt' : ''}>${icon ? `<span class="card__ic">${ic(icon)}</span>` : ''}<h3>${href ? `<a href="${href}" class="card__link">${title}</a>` : title}</h3><p>${text}</p>${more ? `<span class="card__more" aria-hidden="true">${more} ${ic('arrow')}</span>` : ''}</article>`;
const media = (src, alt) => src.startsWith('video:') ? vid(src.slice(6)) : img(src, alt);
const split = ({ src, alt = '', k, h, text, list, rev, ratio = '4/5' }) => `<div class="split${rev ? ' split--rev' : ''}"><figure class="frame" style="--ratio:${ratio}" data-frame>${media(src, alt)}</figure><div class="split__text"><p class="kicker" data-reveal>${k}</p><h3 class="h-m" data-split>${h}</h3><p class="lead" data-reveal>${text}</p>${list ? `<ul class="ticks" data-reveal>${list.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}</div></div>`;
const film = ({ name, title, sub, href }) => `<figure class="film" data-reveal><a class="film__media" href="${href}" rel="noopener" target="_blank" aria-label="Watch ${esc(title)} on YouTube (opens in a new tab)" data-cursor="Watch">${vid(name)}<span class="film__play">${ic('play')}</span></a><figcaption><strong>${title}</strong><span>${sub}</span></figcaption></figure>`;
const cta = (h = 'Let’s grow better, together.', label = 'Start a conversation', href = 'contact.html') => `<section class="cta" aria-labelledby="cta-h"><div class="wrap cta__inner"><p class="kicker kicker--light">Speed · Skill · Scale</p><h2 id="cta-h" class="cta__h" data-split>${h}</h2>${btn(href, label, 'gold', ' data-magnet')}</div><div class="cta__ring" aria-hidden="true"></div></section>`;
/* Speed / Skill / Scale graphics, letters and panels: restored exactly from the earlier version */
const FX = {
  speed: `<svg class="fx" viewBox="0 0 300 200" aria-hidden="true">${[20, 46, 72, 98, 124, 150, 176].map((y, i) => `<line class="sl" x1="0" y1="${y}" x2="${120 + (i % 3) * 50}" y2="${y}" style="animation-delay:${(i * .23).toFixed(2)}s;animation-duration:${(0.9 + (i % 3) * .3).toFixed(1)}s"/>`).join('')}<g class="chev"><path d="M190 70l40 30-40 30"/><path d="M225 70l40 30-40 30"/></g></svg>`,
  skill: `<svg class="fx" viewBox="0 0 300 200" aria-hidden="true"><g class="gear g1"><circle cx="0" cy="0" r="46"/><circle cx="0" cy="0" r="16"/>${[...Array(10)].map((_, i) => `<rect x="-8" y="-62" width="16" height="20" rx="3" transform="rotate(${i * 36})"/>`).join('')}</g><g class="gear g2"><circle cx="0" cy="0" r="28"/><circle cx="0" cy="0" r="9"/>${[...Array(8)].map((_, i) => `<rect x="-6" y="-41" width="12" height="15" rx="2" transform="rotate(${i * 45})"/>`).join('')}</g><circle class="aim" cx="236" cy="150" r="22"/><path class="aim" d="M236 118v18M236 164v18M204 150h18M250 150h18"/></svg>`,
  scale: `<svg class="fx" viewBox="0 0 300 200" aria-hidden="true">${[30, 55, 85, 120, 160].map((h, i) => `<rect class="br" x="${40 + i * 48}" y="${190 - h}" width="30" height="${h}" rx="4" style="animation-delay:${i * .18}s"/>`).join('')}<path class="trend" d="M55 150 L103 128 L151 100 L199 66 L247 26"/><circle class="tip2" cx="247" cy="26" r="7"/></svg>`
};
const chars = w => [...w].map(c => `<span class="ch" aria-hidden="true">${c}</span>`).join('');
const sss = (h, a, b, c) => `<section class="sec sec--tight" aria-labelledby="sss-h">
<div class="wrap">${shead('The Karan way', h, '', '', 'sss-h')}
<ul class="sss" data-sss>${[['speed', 'Speed', a], ['skill', 'Skill', b], ['scale', 'Scale', c]].map(([k, w, t], i) => `<li class="s-${k}">${FX[k]}<span class="no">0${i + 1}</span><h3 class="w1" aria-label="${w}">${chars(w)}<span class="ch dot" aria-hidden="true">.</span></h3><p>${t}</p></li>`).join('')}</ul></div></section>`;
const officeCard = o => `<article class="office" data-reveal><p class="office__c">${esc(o[0])}</p><h3>${esc(o[1])}</h3><p class="office__role">${esc(o[2])}</p><address>${esc(o[3])}</address>${(o[4] || PHONE[o[0]]) ? `<a href="tel:${tel(o[4] || PHONE[o[0]])}">${ic('phone')}<span>${esc(o[4] || PHONE[o[0]])}</span></a>` : ''}</article>`;
const stationCard = s => `<li class="station" data-country="${esc(s[0])}" data-q="${esc((s[1] + ' ' + s[2]).toLowerCase())}"><p class="station__c">${esc(s[0])} · ${esc(s[2])}${s[3] ? ' <span class="badge">New</span>' : ''}</p><h3>${esc(s[1])}</h3><p class="station__acts"><button type="button" class="station__map" data-map-i="${STATIONS.indexOf(s)}">${ic('search')}Show on map</button><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent('Karan Filling Station ' + s[1] + ' ' + (s[0] === 'DRC' ? 'DR Congo' : s[0]))}" target="_blank" rel="noopener">${ic('pin')}Directions</a>${PHONE[s[0]] ? `<a href="tel:${tel(PHONE[s[0]])}">${ic('phone')}Call</a>` : ''}</p></li>`;

/* ---------- form builder (validation-ready) ---------- */
let fid = 0;
const field = ([label, type, req, ac], form) => {
  const id = `${form}-${++fid}`, err = `${id}-err`, r = req ? ' required aria-required="true"' : '';
  const lab = `<label for="${id}">${label}${req ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label>`;
  const e = `<p class="field__err" id="${err}" aria-live="polite"></p>`;
  if (Array.isArray(type)) return `<div class="field">${lab}<select id="${id}" name="${esc(label)}"${r} aria-describedby="${err}">${type.map(o => `<option>${o}</option>`).join('')}</select>${e}</div>`;
  if (type === 'country') return `<div class="field">${lab}<select id="${id}" name="Country"${r} aria-describedby="${err}">${COUNTRIES.map(c => `<option>${c.n}</option>`).join('')}</select>${e}</div>`;
  if (type.startsWith('file')) { const [, accept, mb] = type.split(':'); const hint = `${id}-hint`; return `<div class="field field--full">${lab}<input id="${id}" name="${esc(label)}" type="file" accept="${accept}" data-max-mb="${mb}"${r} aria-describedby="${hint} ${err}"><p class="field__hint" id="${hint}">Accepted: ${accept.replace(/\./g, '').toUpperCase().replace(/,/g, ', ')} · up to ${mb} MB</p>${e}</div>`; }
  if (type === 'textarea') return `<div class="field field--full">${lab}<textarea id="${id}" name="${esc(label)}" rows="4" maxlength="2000"${r} aria-describedby="${err}"></textarea>${e}</div>`;
  return `<div class="field">${lab}<input id="${id}" name="${esc(label)}" type="${type}"${ac ? ` autocomplete="${ac}"` : ''}${type === 'number' ? ' min="0" inputmode="numeric"' : ''}${type === 'tel' ? ' pattern="[+0-9 ()-]{7,20}"' : ''}${r} aria-describedby="${err}"></div>`.replace('></div>', `>${e}</div>`);
};
const form = (name, fields, submit, note = '') => `<form class="form" data-form="${name}" novalidate>
<p class="form__req"><span aria-hidden="true">*</span> Required</p>
${fields.map(f => field(f, name)).join('')}
<div class="hp" aria-hidden="true"><label for="${name}-hp">Leave empty</label><input id="${name}-hp" name="company_website" tabindex="-1" autocomplete="off"></div>
<div class="form__foot"><button class="btn btn--gold" type="submit"><span>${submit}</span>${ic('arrow')}</button><p class="form__status" role="status" aria-live="polite"></p></div>${note ? `<p class="form__note">${note}</p>` : ''}
</form>`;

/* ---------- layout ---------- */
const NAV = [['about.html', 'About'], ['stations.html', 'Find a station'], ['global.html', 'Karan Global'], ['careers.html', 'Careers'], ['csr.html', 'CSR'], ['news.html', 'News']];
const BIZ = [['energy.html', 'Karan Energy', 'Retail · Bulk · Import', 'img/station-night.webp'], ['logistics.html', 'Karan Logistics', 'Fleet · Supply chain', 'img/tanker-bridge.webp'], ['agro.html', 'Karan Agro', 'Aura · Avo · Eva', 'img/aura.webp'], ['fuel-on-wheels.html', 'Fuel on Wheels', 'Site delivery', 'img/tanker-sunset.webp']];
const LANGS = [['en', 'EN', 'English', 'index.html'], ['fr', 'FR', 'Français', 'fr.html'], ['pt', 'PT', 'Português', 'pt.html']];

const header = (file, lang) => `<a class="skip" href="#main">Skip to content</a>
<header class="hdr" data-hdr>
  <div class="topbar"><div class="wrap topbar__in">
    <a href="stations.html">${ic('pin')}<span>Find a station</span></a>
    <button type="button" data-chat="whatsapp">${ic('wa')}<span>WhatsApp</span></button>
    <details class="dd" data-dd><summary>${ic('globe')}<span>Countries</span>${ic('chev', 'dd__chev')}</summary>
      <ul class="dd__menu">${COUNTRIES.map(c => `<li><a href="${slugFile(c)}">${c.n === 'UAE' ? 'UAE · Dubai' : c.n === 'India' ? 'India · Ahmedabad' : c.n}</a></li>`).join('')}</ul></details>
    <a class="topbar__tel" href="tel:${tel(SITE.phone)}">${ic('phone')}<span>${SITE.phone}</span></a>
    <div class="themes" role="group" aria-label="Colour theme"><button type="button" data-theme-set="light" aria-pressed="true" title="Light theme"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span>Light</span></button><button type="button" data-theme-set="dark" aria-pressed="false" title="Dark theme"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.6A8.3 8.3 0 0 1 9.4 4a8.3 8.3 0 1 0 10.6 10.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><span>Dark</span></button></div>
    <nav class="langs" aria-label="Language"><ul>${LANGS.map(([code, short, full, href]) => `<li><a href="${href}" hreflang="${code}" lang="${code}" title="${full}"${code === lang ? ' aria-current="true"' : ''}>${short}</a></li>`).join('')}</ul></nav>
  </div></div>
  <div class="wrap nav">
    <a class="nav__logo" href="index.html" aria-label="Karan Group home"><img class="logo-l" src="logo.svg" alt="" width="368" height="142"><img class="logo-d" src="img/logo-dark.svg" alt="" width="368" height="142"></a>
    <nav class="nav__menu" aria-label="Main"><ul>
      <li><a href="about.html"${file === 'about.html' ? ' aria-current="page"' : ''}>About</a></li>
      <li class="mega" data-mega><button type="button" aria-expanded="false" aria-controls="mega-panel"${BIZ.some(b => b[0] === file) ? ' class="is-current"' : ''}>Businesses${ic('chev')}</button>
        <div class="mega__panel" id="mega-panel"><ul>${BIZ.map(b => `<li><a href="${b[0]}"${b[0] === file ? ' aria-current="page"' : ''}>${img(b[3], '')}<span class="mega__t">${b[1]}</span><span class="mega__s">${b[2]}</span></a></li>`).join('')}</ul></div></li>
      ${NAV.slice(1).map(([h, l]) => `<li><a href="${h}"${h === file || (h === 'global.html' && file.startsWith('country-')) ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}
    </ul></nav>
    <a class="btn btn--line btn--sm nav__cta nav__cta--contact" href="contact.html"><span>Contact us</span></a>
    <a class="btn btn--gold btn--sm nav__cta" href="partner.html#bulk"><span>Get Bulk Quote</span></a>
    <button class="nav__burger" type="button" aria-label="Open menu" aria-controls="drawer" aria-expanded="false" data-open="drawer">${ic('menu')}</button>
  </div>
  <div class="hdr__progress" aria-hidden="true"></div>
</header>
<dialog class="drawer" id="drawer" aria-label="Menu">
  <div class="drawer__top"><img class="logo-l" src="logo.svg" alt="" width="368" height="142"><img class="logo-d" src="img/logo-dark.svg" alt="" width="368" height="142"><button type="button" class="iconbtn" aria-label="Close menu" data-close>${ic('close')}</button></div>
  <nav aria-label="Mobile"><ul>
    <li><a href="index.html">Home</a></li><li><a href="about.html">About</a></li>${BIZ.map(b => `<li><a href="${b[0]}">${b[1]}</a></li>`).join('')}
    ${NAV.slice(1).map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="partner.html#bulk">Get Bulk Quote</a></li><li><a href="contact.html">Contact</a></li>
  </ul></nav>
</dialog>`;

const footer = () => `<footer class="ftr">
  <div class="wrap ftr__grid">
    <div class="ftr__brand"><img class="logo-l" src="logo.svg" alt="Karan Group" width="368" height="142" loading="lazy"><img class="logo-d" src="img/logo-dark.svg" alt="Karan Group" width="368" height="142" loading="lazy"><p>Fuel, logistics and edible oils across Africa.</p><p class="ftr__motto">Speed. Skill. <span>Scale.</span></p></div>
    <nav class="ftr__col" aria-label="Businesses"><h2>Businesses</h2><ul>${BIZ.map(b => `<li><a href="${b[0]}">${b[1]}</a></li>`).join('')}<li><a href="stations.html">Find a station</a></li></ul></nav>
    <nav class="ftr__col" aria-label="Company"><h2>Company</h2><ul><li><a href="about.html">About &amp; leadership</a></li><li><a href="global.html">Karan Global</a></li><li><a href="csr.html">CSR</a></li><li><a href="news.html">News &amp; media</a></li><li><a href="careers.html">Careers</a></li></ul></nav>
    <nav class="ftr__col" aria-label="Grow with Karan"><h2>Grow with Karan</h2><ul>${Object.entries(PARTNER).map(([k, p]) => `<li><a href="partner.html#${k}">${p.title}</a></li>`).join('')}</ul></nav>
    <div class="ftr__col"><h2>Contact</h2><ul><li><a href="contact.html">Send an enquiry</a></li><li><a href="tel:${tel(SITE.phone)}">${SITE.phone}</a></li><li><a href="${SITE.facebook}" rel="noopener" target="_blank">Facebook</a></li><li><a href="contact.html#speak-up">Speak-Up line</a></li></ul></div>
  </div>
  <div class="wrap ftr__word" aria-hidden="true" data-word="KARAN"></div>
  <div class="wrap ftr__bottom"><p>© 2026 Karan Group. All rights reserved.</p><p><a href="contact.html#privacy">Privacy</a> · <a href="contact.html#disclaimer">Disclaimer</a> · Website concept</p></div>
</footer>
<button class="fab" type="button" aria-label="Open Ask Karan chat" aria-controls="chat" aria-expanded="false" data-chat="open">${ic('chat')}</button>
<dialog class="chat" id="chat" aria-labelledby="chat-title">
  <header class="chat__head"><span class="chat__av" aria-hidden="true">K</span><div><h2 id="chat-title">Ask Karan</h2><p>Demo assistant</p></div><button type="button" class="iconbtn" aria-label="Close chat" data-close>${ic('close')}</button></header>
  <div class="chat__log" role="log" aria-live="polite" aria-relevant="additions"></div>
  <div class="chat__quick" role="group" aria-label="Suggested questions"></div>
  <form class="chat__form"><label class="sr" for="chat-in">Your question</label><input id="chat-in" autocomplete="off" maxlength="200" placeholder="Stations, bulk fuel, jobs…"><button type="submit" class="iconbtn iconbtn--gold" aria-label="Send">${ic('arrow')}</button></form>
</dialog>
<dialog class="modal" id="modal" aria-labelledby="modal-title"><div class="modal__box"><button type="button" class="iconbtn modal__x" aria-label="Close" data-close>${ic('close')}</button><div class="modal__body"></div></div></dialog>
<dialog class="lightbox" id="lightbox" aria-label="Photo"><button type="button" class="iconbtn lightbox__x" aria-label="Close photo" data-close>${ic('close')}</button><img alt="" width="1600" height="1067"></dialog>`;

const clampDesc = d => { if (d.length <= 158) return d; const cut = d.slice(0, 155); return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,:;]$/, '') + '…'; };
const ISO = { Zambia: 'ZM', Mozambique: 'MZ', DRC: 'CD', Rwanda: 'RW', Malawi: 'MW', Zimbabwe: 'ZW' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const isoDate = d => { const m = /^(\d{1,2}) (\w+) (\d{4})$/.exec(d || ''); return m && MONTHS.includes(m[2]) ? `${m[3]}-${String(MONTHS.indexOf(m[2]) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; };
const ORG_ID = `${SITE.url}/#organization`;
const jsonld = (p) => {
  const ctx = { '@context': 'https://schema.org' };
  const org = { ...ctx, '@type': 'Organization', '@id': ORG_ID, name: 'Karan Group', alternateName: 'Karan', url: `${SITE.url}/`,
    logo: { '@type': 'ImageObject', url: `${SITE.url}/img/logo-600.png`, width: 600, height: 240 }, image: `${SITE.url}/img/og/index.jpg`,
    description: 'Fuel retail and importation, cross-border logistics and edible oil refining across Africa, run from Dubai with back-office support in Ahmedabad.',
    slogan: 'Speed. Skill. Scale.', telephone: SITE.phone, sameAs: [SITE.facebook],
    contactPoint: [{ '@type': 'ContactPoint', telephone: SITE.phone, contactType: 'customer service', areaServed: ['AE', 'ZM', 'MZ', 'CD', 'RW', 'MW', 'ZW', 'TZ', 'GA', 'CI', 'IN'], availableLanguage: ['English', 'French', 'Portuguese'] }],
    address: { '@type': 'PostalAddress', streetAddress: 'DMCC 3006, Mazaya Business Avenue BB II, Jumeirah Lake Towers', addressLocality: 'Dubai', addressCountry: 'AE' },
    areaServed: COUNTRIES.map(c => c.n === 'UAE' ? 'United Arab Emirates' : c.n === 'DRC' ? 'Democratic Republic of the Congo' : c.n === 'Ivory Coast' ? "Côte d'Ivoire" : c.n),
    founder: [['Himanshu Shah', 'Founder & Managing Director'], ['Utsav Agarwal', 'Founder & Executive Director'], ['Hardik Sheth', 'Founder & Executive Director']].map(([n, j]) => ({ '@type': 'Person', name: n, jobTitle: j })),
    subOrganization: OFFICES.filter(o => !/office|centre/i.test(o[1])).map(o => ({ '@type': 'Organization', name: o[1] })) };
  const out = [org];
  if (p.file === 'index.html' || p.file === 'fr.html' || p.file === 'pt.html') out.push({ ...ctx, '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: `${SITE.url}/`, name: 'Karan Group', inLanguage: p.lang || 'en', publisher: { '@id': ORG_ID } });
  if (p.file === 'stations.html') out.push({ ...ctx, '@type': 'ItemList', name: 'Karan Petroleum stations', numberOfItems: STATIONS.length,
    itemListElement: STATIONS.map((st, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'GasStation', name: `Karan Filling Station ${st[1]}`, brand: { '@type': 'Brand', name: 'Karan Petroleum' }, parentOrganization: { '@id': ORG_ID },
      address: { '@type': 'PostalAddress', addressLocality: st[1].split(',').pop().trim(), addressRegion: st[2], addressCountry: ISO[st[0]] }, ...(PHONE[st[0]] ? { telephone: PHONE[st[0]] } : {}) } })) });
  if (p.file === 'news.html') { const arts = NEWS.filter(n => isoDate(n.date)); if (arts.length) out.push({ ...ctx, '@type': 'ItemList', itemListElement: arts.map((n, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'NewsArticle', headline: n.title, description: n.lead, datePublished: isoDate(n.date), image: `${SITE.url}/${n.img}`, author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, mainEntityOfPage: `${SITE.url}/news` } })) }); }
  if (p.file === 'about.html') out.push({ ...ctx, '@type': 'AboutPage', url: `${SITE.url}/about`, name: p.title, about: { '@id': ORG_ID }, mainEntity: { '@id': ORG_ID } });
  if (p.file === 'contact.html') out.push({ ...ctx, '@type': 'ContactPage', url: `${SITE.url}/contact`, name: p.title, about: { '@id': ORG_ID } });
  if (p.crumbs) out.push({ ...ctx, '@type': 'BreadcrumbList', itemListElement: [['Home', ''], ...p.crumbs].map(([n, f], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${SITE.url}/${f.replace(/\.html$/, '').replace(/^index$/, '')}` })) });
  return out.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
};

const ogImg = p => { const f = `img/og/${p.file.replace(/\.html$/, '')}.jpg`; return fs.existsSync(path.join(ROOT, f)) ? f : 'img/og/index.jpg'; };

const layout = p => {
  const url = `${SITE.url}/${p.file === 'index.html' ? '' : p.file.replace(/\.html$/, '')}`;
  const alt = ['index.html', 'fr.html', 'pt.html'].includes(p.file) ? LANGS.map(([c, , , h]) => `<link rel="alternate" hreflang="${c}" href="${SITE.url}/${h === 'index.html' ? '' : h.replace('.html', '')}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE.url}/">` : '';
  return `<!DOCTYPE html>
<html lang="${p.lang || 'en'}"${ARTIFACT ? ' data-env="artifact"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
${ARTIFACT ? `<meta name="claude:search" content="A multi-page corporate website concept for Karan Group, an African energy, logistics and agro group positioned on Speed, Skill and Scale. Visitors browse divisions, an animated Africa network map linking Dubai and Ahmedabad, a station finder, country pages, partner and career forms, leadership, CSR and news. Dark slate with teal and gold, Jost type.">\n` : ''}<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
${alt}
<meta name="robots" content="${p.id === '404' ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Karan Group"><meta property="og:locale" content="${({ fr: 'fr_FR', pt: 'pt_PT' })[p.lang] || 'en_GB'}">${['index.html', 'fr.html', 'pt.html'].includes(p.file) ? ['en_GB', 'fr_FR', 'pt_PT'].filter(l => l !== (({ fr: 'fr_FR', pt: 'pt_PT' })[p.lang] || 'en_GB')).map(l => `<meta property="og:locale:alternate" content="${l}">`).join('') : ''}
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.url}/${ogImg(p)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.title)}"><meta name="twitter:description" content="${esc(p.desc)}"><meta name="twitter:image" content="${SITE.url}/${ogImg(p)}">
<meta name="theme-color" content="#F4F8F8">
<link rel="icon" href="logo.svg" type="image/svg+xml"><link rel="icon" href="img/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png"><link rel="manifest" href="site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&amp;display=swap">
${p.lcp ? `<link rel="preload" as="image" href="${p.lcp}" fetchpriority="high">` : ''}
<link rel="stylesheet" id="css-light" href="css/site.css?v=${VERSION}">
<script src="js/boot.js?v=${VERSION}"></script>
${jsonld(p)}
</head>
<body class="pg-${p.id}">
${header(p.file, p.lang || 'en')}
<main id="main" tabindex="-1">
${p.body}
</main>
${footer()}
<script type="module" src="js/main.js?v=${VERSION}"></script>
</body>
</html>`;
};

/* ---------- hero ---------- */
const hero = ({ media: m, k, h1, lead, ctas = '', crumbs, size = 'full' }) => `<section class="hero hero--${size}" aria-labelledby="h1">
  <div class="hero__media">${m}</div><div class="hero__scrim" aria-hidden="true"></div>
  <div class="wrap hero__body">
    ${crumbs ? `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li>${crumbs.map(([n, f], i) => i === crumbs.length - 1 ? `<li aria-current="page">${n}</li>` : `<li><a href="${f}">${n}</a></li>`).join('')}</ol></nav>` : ''}
    <p class="kicker" data-hero-in>${k}</p>
    <h1 id="h1" class="display" data-hero-title>${h1}</h1>
    ${lead ? `<p class="lead hero__lead" data-hero-in>${lead}</p>` : ''}
    ${ctas ? `<div class="cta-row" data-hero-in>${ctas}</div>` : ''}
  </div>
</section>`;
const heroImg = (src) => img(src, '', { eager: true });

/* ---------- shared sections ---------- */
const mapSection = (h = 'One network, eleven countries.', lead = 'Strategy from Dubai. Support from Ahmedabad. Operations across nine African nations.') => `<section class="sec" aria-labelledby="map-h"><div class="wrap">
${shead('Karan Global', h, lead, '', 'map-h')}
<div class="netmap" data-map>
  <figure class="netmap__fig"><div class="netmap__canvas" data-map-canvas>${img('img/map.webp', 'Map of the African countries where Karan Group operates')}</div><figcaption class="netmap__legend"><span><i class="lg lg--hq"></i>Strategic head office</span><span><i class="lg lg--bo"></i>Back-office support</span><span><i class="lg lg--op"></i>Operating country</span></figcaption><div class="netmap__tip" role="status" aria-live="polite"></div></figure>
  <ul class="netmap__list">
    <li><a class="nl nl--hq" href="country-uae.html"><strong>Dubai</strong><span>Strategic head office</span></a></li>
    <li><a class="nl nl--bo" href="country-india.html"><strong>Ahmedabad</strong><span>Back-office support</span></a></li>
    ${COUNTRIES.slice(0, 9).map(c => `<li><a class="nl" href="${slugFile(c)}" data-c="${c.n}"><strong>${c.n}</strong><span>${countStations(c.n) ? `${countStations(c.n)} station${countStations(c.n) > 1 ? 's' : ''}` : 'Office'}</span></a></li>`).join('')}
  </ul>
</div></div></section>`;
const peopleRail = () => `<div class="rail" data-rail><ul class="rail__track" tabindex="0" aria-label="Success stories">${PEOPLE.map(p => `<li class="person"><figure class="frame" style="--ratio:4/5">${img(p[2], p[0])}</figure><p class="person__role">${p[1]}</p><h3>${p[0]}</h3><p>${p[3]}</p></li>`).join('')}</ul><div class="rail__ctrl"><button type="button" class="iconbtn" data-rail-prev aria-label="Previous story">${ic('arrow', 'flip')}</button><button type="button" class="iconbtn" data-rail-next aria-label="Next story">${ic('arrow')}</button></div></div>`;
const newsCards = list => `<ul class="news">${list.map((n, i) => `<li class="news__item" data-reveal><figure class="frame" style="--ratio:4/3">${img(n.img, n.title)}</figure><p class="news__meta"><span>${n.tag}</span><time>${n.date}</time></p><h3>${n.title}</h3><p>${n.lead}</p><details class="news__more"><summary>Read story ${ic('chev')}</summary><p>${n.body}</p>${n.link ? `<p><a href="${n.link}" target="_blank" rel="noopener">${n.linkText} ↗</a></p>` : ''}</details></li>`).join('')}</ul>`;
const gallery = list => `<ul class="gallery">${list.map(([s, a]) => `<li><button type="button" class="gallery__btn" data-lightbox="${s}" data-alt="${esc(a)}" aria-label="Enlarge photo: ${esc(a)}" data-cursor="View">${img(s, a)}</button></li>`).join('')}</ul>`;
const smapBlock = (id = 'smap-help') => `<div class="smap" data-smap>
  <div class="smap__stage" aria-describedby="${id}"><img src="img/map.webp" alt="" width="1100" height="860" class="smap__fallback"></div>
  <div class="smap__ctrl" role="group" aria-label="Map controls"><button type="button" data-smap-in aria-label="Zoom in">+</button><button type="button" data-smap-out aria-label="Zoom out">−</button><button type="button" data-smap-home aria-label="Show all stations">${ic('globe')}</button></div>
  <div class="smap__legend" aria-hidden="true"><span><i></i>Karan station</span></div>
  <div class="smap__card" role="status" aria-live="polite" hidden></div>
</div>
<p class="smap__note" id="${id}">Drag to move, use + and − to zoom, tap a pin for directions. Pin positions are indicative until the surveyed coordinates are loaded. <a data-gmap-open href="https://www.google.com/maps/search/Karan+Filling+Station" target="_blank" rel="noopener">Open in Google Maps ↗</a></p>`;
const finderMini = () => `<form class="finder" action="stations.html" method="get" data-finder-mini><label class="sr" for="mf-c">Country</label><select id="mf-c" name="country"><option value="">All countries</option>${ST_COUNTRIES.map(c => `<option>${c}</option>`).join('')}</select><label class="sr" for="mf-q">Town or area</label><input id="mf-q" name="q" placeholder="Town or area, e.g. Ndola" maxlength="60"><button class="btn btn--gold" type="submit"><span>Search</span>${ic('search')}</button></form>`;

/* ---------- pages ---------- */
const P = [];
const page = o => P.push(o);

page({ id: 'home', file: 'index.html', title: 'Karan Group · Energy, Logistics & Agro across Africa', desc: 'Karan Group powers Africa with fuel retail and importation, cross-border logistics and edible oil refining in 9 African nations, run from Dubai.', lcp: 'img/v-home-hero.webp',
body: `${hero({ media: vid('home-hero', { lcp: true }), k: 'Energy · Logistics · Agro', h1: 'Powering Africa.<br>Building futures.', lead: 'Fuel, logistics and edible oils across nine African nations, run from Dubai and Ahmedabad.', ctas: btn('stations.html', 'Find a station') + btn('partner.html#bulk', 'Get Bulk Quote', 'line') })}
<section class="sec sec--tight" aria-label="Key figures"><div class="wrap">${kpis([[11, '', 'countries'], [N_STATIONS, '', 'Karan stations'], [300, '+', 'trucks in our fleet'], [1800, '+', 'people'], [300, 'M+', 'annual revenue (USD)', '$']])}</div></section>
<section class="sec sec--flush" aria-labelledby="who-h"><div class="wrap narrow"><p class="kicker" data-reveal>Who we are</p><h2 id="who-h" class="manifesto" data-manifesto>Three colleagues, limited capital, boundless ambition. Today Karan <b>fuels</b>, <b>moves</b> and <b>feeds</b> communities across Africa.</h2></div></section>
<section class="chap" data-chap aria-label="The Karan way: Speed, Skill and Scale">
${[['Speed', 'logistics', ['Rapid decisions.', 'Swift execution.', 'Fuel delivered to your site, when you need it.'], ['6 months', 'from pump attendant to station manager']], ['Skill', 'agro', ['Hard work, powered by smart work.', 'In-house engineers design our stations.', 'Our own moulding for our own bottles.'], ['150 t', 'of edible oil refined every day in Zambia']], ['Scale', 'energy', ['One shared vision.', 'Nine African nations.', 'A network built to grow.'], ['300 → 1,000', 'trucks by 2027']]].map(([w, v, lines, f], i) => `<div class="scene" data-scene="${i}">${vid(v)}<div class="wrap" style="width:100%"><div class="cap"><p class="kicker">The Karan way · 0${i + 1}</p><h2 class="big" aria-label="${w}">${chars(w)}<em class="ch" aria-hidden="true">.</em></h2>${FX[w.toLowerCase()]}${lines.map(l => `<span class="ln"><i>${l}</i></span>`).join('')}<span class="fact"><b>${f[0]}</b>${f[1]}</span></div></div></div>`).join('')}
<div class="ix" aria-hidden="true"><span class="on">Speed</span><span>Skill</span><span>Scale</span></div>
</section>
<section class="sec" id="biz" aria-labelledby="biz-h"><div class="wrap">${shead('Our businesses', 'Four businesses.<br>One integrated chain.', 'From importing fuel to filling tanks to putting cooking oil on shelves, each business strengthens the next.', '', 'biz-h')}
<div class="scards">${[['energy.html', 'Karan Energy', 'International fuel importer with 50+ Karan Petroleum stations and bulk supply for mining, agriculture, transport and manufacturing.', 'energy', ['Retail', 'Bulk sales', 'Importation', 'Storage']], ['logistics.html', 'Karan Logistics', 'A 300+ truck fleet moving fuel across borders, from importation to delivery, growing to 1,000 trucks by 2027.', 'logistics', ['Fuel on Wheels', 'Karan X', '360° supply chain']], ['agro.html', 'Karan Agro', 'Refineries in Lusaka and Beira making Aura, Avo and Eva oils, with 150 tonnes a day of capacity in Zambia.', 'agro', ['Aura Soya Oil', 'Avo Palm Oil', 'Eva Vegetable Oil']], ['fuel-on-wheels.html', 'Fuel on Wheels', 'Diesel delivered straight to your mine, farm, construction site or fleet yard, metered and tracked.', 'img/tanker-sunset.webp', ['Site delivery', 'Metered and tracked', 'Scheduled top-ups']]].map((b, i) => `<a class="scard" href="${b[0]}" data-cursor="Explore">${b[3].startsWith('img/') ? img(b[3], '') : vid(b[3])}<div class="in"><p class="no">0${i + 1} / 04</p><h3 class="h-l">${b[1]}</h3><p class="lead">${b[2]}</p><ul class="chips">${b[4].map(x => `<li>${x}</li>`).join('')}</ul><span class="btn btn--gold"><span>Explore</span>${ic('arrow')}</span></div></a>`).join('')}<ol class="sprog" aria-hidden="true">${['Energy', 'Logistics', 'Agro', 'Fuel on Wheels'].map((n, i) => `<li${i ? '' : ' class="on"'}><span>0${i + 1}</span>${n}<i></i></li>`).join('')}</ol></div></div></section>
<section class="sec" aria-labelledby="find-h"><div class="wrap">${shead('Find a station', `${N_STATIONS} stations. Find yours.`, 'Zambia, Mozambique, DRC, Rwanda, Malawi and Zimbabwe.', '', 'find-h')}${finderMini()}${smapBlock('smap-help-home')}</div></section>
${mapSection()}
<section class="sec" aria-labelledby="partner-h"><div class="wrap">${shead('Grow with Karan', 'Five ways to grow with Karan.', 'Every enquiry goes to a named team.', btn('partner.html', 'All partner routes', 'dark'), 'partner-h')}
<div class="cards cards--5">${Object.entries(PARTNER).map(([k, p]) => card({ icon: p.icon, title: p.title, text: p.lead, href: `partner.html#${k}`, more: 'Apply' })).join('')}</div></div></section>
<section class="sec" aria-labelledby="why-h"><div class="wrap">${shead('Why Karan', 'Built to be trusted.', '', '', 'why-h')}
<div class="cards">${[['truck', 'Our own fleet', '300+ trucks we own and run.'], ['pump', 'Our own stations', 'Designed and built by our engineers.'], ['shield', 'Risk managed', 'Hedging, tracking and compliance.'], ['heart', 'Committed locally', 'A share of revenue funds CSR.']].map(([i, t, x]) => card({ icon: i, title: t, text: x })).join('')}</div>
<p class="note" data-reveal>Certifications and policies (HSE, quality, code of conduct) will be listed here.</p></div></section>
<section class="sec" aria-labelledby="films-h"><div class="wrap">${shead('Films', 'See Karan in motion.', '', btn(SITE.youtube.journey, 'YouTube', 'dark', ' target="_blank" rel="noopener"'), 'films-h')}
${film({ name: 'journey-b', title: 'The Karan Group Journey', sub: 'Powering Africa. Building futures. · 2:27', href: SITE.youtube.journey })}
<div class="films">${film({ name: 'batoka-aerial', title: 'Batoka station launch', sub: 'Zambia · 1:54', href: SITE.youtube.batoka })}${film({ name: 'sinda', title: 'Grand opening in Sinda', sub: 'Zambia · 1:49', href: SITE.youtube.sinda })}</div></div></section>
<section class="sec" aria-labelledby="lead-h"><div class="wrap">${split({ src: 'img/founders.webp', alt: 'Founders Hardik Sheth, Himanshu Shah and Utsav Agarwal', k: 'Leadership', h: 'The power of three.', text: 'Himanshu Shah, Utsav Agarwal and Hardik Sheth built Karan from the ground up.', ratio: '16/10' })}<p class="center" data-reveal>${btn('about.html#founders', 'Meet our founders', 'line')}</p></div></section>
<section class="sec" aria-labelledby="news-h"><div class="wrap">${shead('News', 'Growing, station by station.', '', btn('news.html', 'All news', 'line'), 'news-h')}${newsCards(NEWS.slice(0, 3))}</div></section>
<section class="sec sec--flush" aria-labelledby="careers-h"><div class="wrap">${shead('Careers', 'Talent grows here.', 'Join us, or share your CV when there is no vacancy.', `${btn('careers.html', 'Open jobs')}`, 'careers-h')}</div>${peopleRail()}</section>
<section class="logos" aria-label="Group companies"><div class="logos__track" data-marquee>${[1, 2].map(k => ['Karan Petroleum', 'Karan Investments', 'Karan Agro Industries', 'Liberty Oil SA', 'ARV Energy', 'Karan Investimentos'].map(n => `<span${k === 2 ? ' aria-hidden="true"' : ''}>${n}</span>`).join('')).join('')}</div></section>
${cta()}` });

page({ id: 'about', file: 'about.html', title: 'About Karan Group · Founders, leadership and values', desc: 'Founded by Himanshu Shah, Utsav Agarwal and Hardik Sheth, Karan Group operates in 11 countries with 1,800+ people, guided by Speed, Skill and Scale.', lcp: 'img/v-about.webp', crumbs: [['About', 'about.html']],
body: `${hero({ media: vid('about', { lcp: true }), k: 'Who we are', h1: 'Built from the ground up.', lead: 'A diversified group in fuel, logistics, supply chain and edible oils.', crumbs: [['About', 'about.html']], size: 'sub' })}
<section class="sec sec--tight" aria-label="Key figures"><div class="wrap">${kpis([[N_STATIONS, '', 'fuel stations'], [1800, '+', 'employees'], [300, 'M+', 'annual revenue (USD)', '$'], [9, '', 'African nations']])}</div></section>
<section class="sec" id="founders" aria-labelledby="f-h"><div class="wrap">${shead('Founders', 'The power of three.', '', '', 'f-h')}
<ul class="founders">${[['f-himanshu', 'Himanshu Shah', 'Founder & Managing Director', 'Built 45 fuel stations, 1,800+ jobs and $300M+ in annual revenue, and scaled edible oil manufacturing.', 'Known for perseverance, bold decisions and growth that benefits communities across more than ten African countries.'], ['f-utsav', 'Utsav Agarwal', 'Founder & Executive Director', 'IIM and NIT alumnus, CFA, dual MBA (UCL, Belgium); 14 years in energy and supply chain.', 'Oversees new projects and the energy function, and opens new markets and partnerships.'], ['f-hardik', 'Hardik Sheth', 'Founder & Executive Director', 'Over 17 years in energy and logistics; a people-centric leader.', 'Drives execution across the group and leads its CSR and philanthropy.']].map(f => `<li class="founder" data-reveal><figure class="frame" style="--ratio:3/4">${img(`img/${f[0]}.webp`, f[1])}</figure><p class="founder__role">${f[2]}</p><h3>${f[1]}</h3><p>${f[3]}</p><details class="more"><summary>More ${ic('chev')}</summary><p>${f[4]}</p></details></li>`).join('')}</ul>
<figure class="frame wide" style="--ratio:21/9" data-frame>${img('img/founders.webp', 'The three founders of Karan Group together')}</figure></div></section>
${sss('Speed. Skill. Scale.', '<b>Efficiency first.</b> Fast decisions, swift execution, responsive service.', '<b>Smart work.</b> Technology, innovation and safety.', '<b>Built to grow.</b> Nine African nations, 1,000 trucks by 2027.')}
<section class="sec" aria-labelledby="tl-h"><div class="wrap narrow">${shead('Our journey', 'Milestones.', '', '', 'tl-h')}
<ol class="timeline" data-timeline>${[['2020', 'The start', 'Three colleagues found Karan. Logistics begins in Zambia with 10 trucks.'], ['2021', 'New markets', 'Teams in the DRC and Mozambique.'], ['2022', 'Growing our own', 'Rwanda expands; attendants become station managers.'], ['2023', 'Leaders from within', 'Mozambique appoints a home-grown Managing Director.'], ['2024', 'Scale', 'Zambia fleet reaches 109 trucks; continent-wide logistics.'], ['2026', 'Still expanding', 'Mufulira, Batoka and Sinda open; 6th Annual Event.'], ['2027', 'Next', 'A fleet of 1,000 trucks.']].map(t => `<li data-reveal><span class="timeline__yr">${t[0]}</span><div><h3>${t[1]}</h3><p>${t[2]}</p></div></li>`).join('')}</ol>
<p class="note">Dates from company stories on karan.ae; to be confirmed by the MD Office.</p></div></section>
<section class="sec" aria-labelledby="lt-h"><div class="wrap">${shead('Leadership team', 'Leaders across Africa.', '', '', 'lt-h')}
<ul class="team">${[['Sanil Asrani', 'Cluster CEO, Growth', 'img/p-sanil.webp'], ['Nisarg Shah', 'Africa Logistics Head', 'img/p-nisarg.webp'], ['Mehul Sheth', 'MD, Mozambique', 'img/p-mehul.webp'], ['Shaswat Karki', 'CEO, Rwanda', 'img/p-shaswat.webp']].map(p => `<li data-reveal><figure class="frame" style="--ratio:1">${img(p[2], p[0])}</figure><h3>${p[0]}</h3><p>${p[1]}</p></li>`).join('')}<li data-reveal class="team__text"><h3>Tarang Modhia</h3><p>CEO, Ivory Coast</p></li></ul></div></section>
<section class="sec" aria-labelledby="val-h"><div class="wrap">${shead('Values', 'What we stand for.', '', '', 'val-h')}
${acc([['Integrity', '<p>Trust through transparency, from fuel importation to edible oils.</p>'], ['Passion', '<p>Dedication to Africa’s growth drives every expansion.</p>'], ['Agility', '<p>We adapt quickly and tailor services to each region.</p>'], ['Customer & partner centricity', '<p>Relationships that work for both sides.</p>'], ['A greater practice', '<p>Higher standards through technology and sustainable practice.</p>']])}</div></section>
<section class="sec" aria-labelledby="co-h"><div class="wrap">${shead('Group companies', 'One group, many names.', '', '', 'co-h')}<div class="offices">${OFFICES.filter(o => !/office|centre/i.test(o[1])).map(officeCard).join('')}</div></div></section>
${cta()}` });

const bizPage = (o) => page({ ...o, body: `${hero({ media: o.heroMedia, k: o.k, h1: o.h1, lead: o.lead, ctas: o.ctas, crumbs: [['Businesses', 'index.html#biz-h'], [o.name, o.file]] })}
<section class="sec sec--tight" aria-label="Key figures"><div class="wrap">${kpis(o.kpis)}</div></section>
${sss(`${o.name}, the Karan way.`, ...o.sss)}
${o.sections}
${cta(o.ctaH, o.ctaL, o.ctaHref)}`, crumbs: [['Businesses', 'index.html'], [o.name, o.file]] });

bizPage({ id: 'energy', file: 'energy.html', name: 'Karan Energy', title: 'Karan Energy · Fuel stations, bulk supply and importation', desc: `Karan Energy imports refined fuel for nine African countries, runs 56 Karan Petroleum stations and supplies bulk diesel to mining and transport.`, lcp: 'img/v-energy.webp',
  heroMedia: vid('energy', { lcp: true }), k: '01 · Karan Energy', h1: 'Energy that keeps Africa moving.', lead: 'Retail, bulk and importation across the continent.', ctas: btn('partner.html#bulk', 'Get a bulk quote') + btn('stations.html', 'Find a station', 'line'),
  kpis: [[N_STATIONS, '', 'stations'], [9, '', 'countries served by imports'], [4, '', 'bulk sectors']],
  sss: ['Same-day bulk quotes; delivery or depot pickup.', 'Stations designed by our own engineers.', `${N_STATIONS} stations in six countries.`],
  sections: `<section class="sec" aria-labelledby="ops-h"><div class="wrap">${shead('Operations', 'Three ways we deliver energy.', '', '', 'ops-h')}
<div class="stack">${split({ src: 'video:batoka-serve', k: 'Retail', h: 'Stations we design, build and own.', text: 'Modern facilities, digital payments and trained teams.', list: ['Urban and rural sites', 'Six countries'] })}
${split({ src: 'img/tanks.webp', alt: 'Karan storage tanks', k: 'Bulk sales', h: 'Large volumes, delivered to site.', text: 'For mining, agriculture, transport and manufacturing.', list: ['Direct delivery or depot pickup', 'Modular skid tanks and on-site storage'], rev: true })}
${split({ src: 'img/hero-ship.webp', alt: 'Fuel tanker vessel', k: 'Importation', h: 'Refined products, imported at scale.', text: 'Serving Zambia, Mozambique, DRC, Tanzania, Rwanda, Malawi, Ivory Coast, Gabon and Zimbabwe.' })}</div></div></section>
<section class="sec" aria-labelledby="open-h"><div class="wrap">${shead('Openings', 'Every opening is a community event.', '', '', 'open-h')}${film({ name: 'batoka-crowd', title: 'Batoka station launch', sub: 'Zambia · 1:54', href: SITE.youtube.batoka })}<div class="films">${film({ name: 'sinda', title: 'Grand opening in Sinda', sub: 'Zambia · 1:49', href: SITE.youtube.sinda })}<figure class="film" data-reveal><div class="film__media">${img('img/muf-3.webp', 'Mufulira station on opening day')}</div><figcaption><strong>Mufulira</strong><span>Opened March 2026</span></figcaption></figure></div></div></section>
<section class="sec" aria-labelledby="gal-h"><div class="wrap">${shead('Forecourt', 'Our stations.', '', btn('stations.html', 'Find a station', 'line'), 'gal-h')}${gallery([['img/station-night.webp', 'Station at night'], ['img/station-render.webp', 'Station design'], ['img/attendant.webp', 'Forecourt attendant'], ['img/muf-2.webp', 'Mufulira team'], ['img/station-day.webp', 'Karan Petroleum station'], ['img/opening-a.webp', 'Station opening']])}</div></section>`,
  ctaH: 'Fuel your operations.', ctaL: 'Get a bulk quote', ctaHref: 'partner.html#bulk' });

bizPage({ id: 'logistics', file: 'logistics.html', name: 'Karan Logistics', title: 'Karan Logistics · Cross-border fuel transport and supply chain', desc: 'Karan Logistics moves fuel across African borders with its own fleet of 300+ tankers, side tippers and flat decks, growing to 1,000 trucks by 2027.', lcp: 'img/v-logistics.webp',
  heroMedia: vid('logistics', { lcp: true }), k: '02 · Karan Logistics', h1: 'Across borders. On time.', lead: 'Our own fleet, from importation to delivery.', ctas: btn('contact.html', 'Request logistics'),
  kpis: [[300, '+', 'trucks today'], [1000, '', 'trucks by 2027'], [3, '', 'truck types']],
  sss: ['Karan X brings fuel to your site.', 'Clearing, warehousing and transport in-house.', '10 trucks in 2020; 1,000 by 2027.'],
  sections: `<section class="sec" aria-labelledby="fleet-h"><div class="wrap">${shead('Fleet', 'Tankers, side tippers and flat decks.', '', '', 'fleet-h')}
<div class="growth" data-reveal><div class="growth__row"><span>Today</span><div class="growth__bar"><i style="--w:30%"></i></div><strong>300+</strong></div><div class="growth__row"><span>2027</span><div class="growth__bar growth__bar--goal"><i style="--w:100%"></i></div><strong>1,000</strong></div></div>
<figure class="frame wide" style="--ratio:21/9" data-frame>${img('img/fleet-row.webp', 'Karan tanker fleet')}</figure></div></section>
<section class="sec" aria-labelledby="svc-h"><div class="wrap">${shead('Services', 'Three ways we move fuel.', '', '', 'svc-h')}<div class="cards">${[['truck', 'Fuel on Wheels', 'Mobile Fuel@Doorsteps delivers to your location in Zambia.'], ['route', '360° supply chain', 'The right truck for every job.'], ['globe', 'Integrated supply chain', 'Planning, clearing, warehousing and transport.']].map(([i, t, x]) => card({ icon: i, title: t, text: x })).join('')}</div></div></section>
<section class="sec" aria-labelledby="kx-h"><div class="wrap">${split({ src: 'img/attendant2.webp', alt: 'Karan attendant refuelling', k: 'Karan X · Zambia', h: 'Stop chasing fuel.', text: 'Quality-checked fuel, delivered to your site. Call +260 573 211 571.', ratio: '1' })}</div></section>
<section class="sec" aria-labelledby="chain-h"><div class="wrap narrow">${shead('The chain', 'Port to pump in five steps.', '', '', 'chain-h')}<ol class="steps" data-reveal>${['Plan the supply', 'Clear the border', 'Store safely', 'Move on our trucks', 'Deliver to site'].map(s => `<li>${s}</li>`).join('')}</ol></div></section>
<section class="sec" aria-labelledby="st-h"><div class="wrap">${split({ src: 'img/p-anita.webp', alt: 'Anita Tembo', k: 'Success story', h: 'From 10 trucks to 109.', text: 'Anita Tembo grew the Zambia fleet she manages from 10 trucks to 109 in four years.', rev: true })}</div></section>`,
  ctaH: 'Move fuel with us.', ctaL: 'Request a logistics plan', ctaHref: 'contact.html' });

bizPage({ id: 'agro', file: 'agro.html', name: 'Karan Agro', title: 'Karan Agro · Aura, Avo and Eva edible oils', desc: 'Karan Agro refines edible oils in Lusaka and Beira, with 150 tonnes a day of capacity in Zambia, making Aura Soya Oil, Avo Palm Oil and Eva Vegetable Oil.', lcp: 'img/v-agro.webp',
  heroMedia: vid('agro', { lcp: true }), k: '03 · Karan Agro', h1: 'Quality oil for every kitchen.', lead: 'Two refineries. Three trusted brands.', ctas: btn('partner.html#aura', 'Become a distributor'),
  kpis: [[150, ' t', 'daily capacity, Zambia'], [30, ' acres', 'Lusaka site'], [10, ' acres', 'Beira site'], [3, '', 'brands']],
  sss: ['In-house bottles mean faster supply.', 'Lab-led quality control.', 'Two countries; a soap factory planned.'],
  sections: `<section class="sec" aria-labelledby="brand-h"><div class="wrap">${shead('Brands', 'Aura. Avo. Eva.', '', '', 'brand-h')}
<ul class="brands">${[['Aura Soya Oil', 'Bottles and family buckets.', 'img/aura.webp'], ['Avo Palm Oil', 'For everyday cooking.', 'img/warehouse.webp'], ['Eva Vegetable Oil', 'For homes and food businesses.', 'img/refinery-a.webp']].map(b => `<li class="brand" data-reveal><figure class="frame" style="--ratio:4/3">${img(b[2], b[0])}</figure><h3>${b[0]}</h3><p>${b[1]}</p><a href="partner.html#aura">Stock or distribute ${ic('arrow')}</a></li>`).join('')}</ul></div></section>
<section class="sec" aria-labelledby="plants-h"><div class="wrap">${shead('Refineries', 'Two plants, one standard.', '', '', 'plants-h')}
${acc([['Beira, Mozambique', `<p>The first central refinery in central Mozambique: soya, groundnut, sunflower and palm oils.</p>`], ['Lusaka, Zambia', `<p>150 tonnes a day, with in-house injection and blow moulding for our own bottles.</p>`], ['What’s next', `<p>New products, and a soap factory that uses refining by-products.</p>`]])}</div></section>
<section class="sec" aria-labelledby="ref-h"><div class="wrap">${shead('Inside', 'Precision at every stage.', '', '', 'ref-h')}${gallery([['img/refinery-a.webp', 'Filter press'], ['img/refinery-b.webp', 'Control panel'], ['img/refinery-d.webp', 'Processing equipment'], ['img/aura.webp', 'Aura soya oil'], ['img/warehouse.webp', 'Warehouse'], ['img/beira.webp', 'Beira refinery']])}</div></section>`,
  ctaH: 'Stock Karan oils.', ctaL: 'Become a distributor', ctaHref: 'partner.html#aura' });

bizPage({ id: 'fuel-on-wheels', file: 'fuel-on-wheels.html', name: 'Fuel on Wheels', title: 'Fuel on Wheels · Diesel delivered to your site', desc: 'Fuel on Wheels by Karan delivers diesel straight to your mine, farm, construction site or fleet yard, metered and tracked, so your machines never stop.', lcp: 'img/tanker-sunset.webp',
  heroMedia: heroImg('img/tanker-sunset.webp'), k: '04 · Fuel on Wheels', h1: 'Fuel, delivered to your site.', lead: 'Diesel brought straight to your machines. No trips to the depot.', ctas: btn('partner.html#bulk', 'Order fuel on site'),
  kpis: [[5, '', 'countries served'], [300, '+', 'trucks in the Karan fleet'], [0, '', 'trips to the depot']],
  sss: ['Order, and we come to you.', 'Every litre metered and tracked.', 'Mines, farms, sites and fleets.'],
  sections: `<section class="sec" aria-labelledby="do-h"><div class="wrap">${shead('What we do', 'Fuel without the trip.', '', '', 'do-h')}<div class="cards">${[['drop', 'Direct site delivery', 'Diesel brought to your site by Karan tankers.'], ['route', 'Scheduled top-ups', 'Regular deliveries so work never stops.'], ['shield', 'Metered and tracked', 'Every litre measured, every truck tracked.'], ['grow', 'Built for big users', 'Mines, farms, construction and fleets.']].map(([i, t, x]) => card({ icon: i, title: t, text: x })).join('')}</div></div></section>
<section class="sec" aria-labelledby="net-h"><div class="wrap">${shead('How it works', 'From our tanker to your machines.', '', '', 'net-h')}<div class="flow" data-reveal><div><p class="kicker">Who we fuel</p><ul class="chips chips--dark"><li>Mines</li><li>Farms</li><li>Construction sites</li><li>Transport fleets</li><li>Generators</li></ul></div><svg class="flow__arrow" viewBox="0 0 120 24" aria-hidden="true"><path d="M2 12h110M100 3l12 9-12 9"/></svg><div><p class="kicker">Where we deliver</p><ul class="chips chips--dark"><li>Zambia</li><li>DRC</li><li>Zimbabwe</li><li>Rwanda</li><li>Malawi</li></ul></div></div></div></section>
${mapSection('Where we deliver.', 'Straight to your site, even in remote areas.')}`,
  ctaH: 'Keep your site running.', ctaL: 'Order fuel on site', ctaHref: 'partner.html#bulk' });

page({ id: 'stations', file: 'stations.html', title: `Find a Karan station · ${N_STATIONS} stations in 6 countries`, desc: `Search ${N_STATIONS} Karan Petroleum stations in Zambia, Mozambique, DRC, Rwanda, Malawi and Zimbabwe, with directions and phone numbers.`, lcp: 'img/station-night.webp', crumbs: [['Find a station', 'stations.html']],
body: `${hero({ media: heroImg('img/station-night.webp'), k: 'Karan Petroleum', h1: 'Find your nearest Karan.', lead: `${N_STATIONS} stations in six countries.`, crumbs: [['Find a station', 'stations.html']], size: 'sub' })}
<section class="sec" aria-labelledby="sf-h"><div class="wrap"><h2 id="sf-h" class="sr">Station search</h2>
<form class="finder finder--big" data-finder role="search"><label class="sr" for="sf-c">Country</label><select id="sf-c" name="country"><option value="">All countries</option>${ST_COUNTRIES.map(c => `<option>${c}</option>`).join('')}</select><label class="sr" for="sf-q">Town or area</label><input id="sf-q" name="q" placeholder="Search town or area" maxlength="60" autocomplete="off"><button class="btn btn--gold" type="submit"><span>Search</span>${ic('search')}</button></form>
${smapBlock()}
<div class="finder__layout"><aside class="finder__side"><h3 class="kicker">By country</h3><ul class="bars">${ST_COUNTRIES.map(c => `<li><button type="button" class="bar" data-country="${c}" aria-pressed="false"><span>${c}</span><span class="bar__track"><i style="--w:${(countStations(c) / 20 * 100).toFixed(0)}%"></i></span><strong>${countStations(c)}</strong></button></li>`).join('')}</ul><p class="finder__count" role="status" aria-live="polite">Showing ${N_STATIONS} of ${N_STATIONS} stations</p><p class="note">Phone numbers show the country line until station numbers are confirmed.</p></aside>
<ul class="stations" data-station-list>${STATIONS.map(stationCard).join('')}</ul></div></div></section>
${cta('Run a Karan station.', 'Become a dealer', 'partner.html#dealer')}` });

page({ id: 'global', file: 'global.html', title: 'Karan Global · Offices and countries', desc: 'Karan Group operates in 11 countries: a strategic head office in Dubai, back-office support in Ahmedabad and operations across nine African nations.', lcp: 'img/hero-ship.webp', crumbs: [['Karan Global', 'global.html']],
body: `${hero({ media: heroImg('img/hero-ship.webp'), k: 'Our footprint', h1: 'One group. Eleven countries.', lead: 'Dubai leads. Ahmedabad supports. Africa delivers.', crumbs: [['Karan Global', 'global.html']], size: 'sub' })}
${mapSection()}
<section class="sec" aria-labelledby="cp-h"><div class="wrap">${shead('Countries', 'Explore by country.', '', '', 'cp-h')}<ul class="cards">${COUNTRIES.map(c => `<li class="card" data-reveal data-tilt><p class="card__top"><img src="img/flag-${c.flag}.webp" alt="" width="120" height="72" loading="lazy"><span>${countStations(c.n) ? `${countStations(c.n)} station${countStations(c.n) > 1 ? 's' : ''}` : c.n === 'UAE' ? 'Head office' : c.n === 'India' ? 'Back office' : 'Office'}</span></p><h3><a class="card__link" href="${slugFile(c)}">${c.n === 'UAE' ? 'UAE · Dubai' : c.n === 'India' ? 'India · Ahmedabad' : c.n}</a></h3><p>${c.role}</p></li>`).join('')}</ul></div></section>
<section class="sec" aria-labelledby="od-h"><div class="wrap">${shead('Directory', 'Find an office.', '', '', 'od-h')}<div class="filters" role="group" aria-label="Filter offices by country" data-filter="offices"><button type="button" aria-pressed="true" data-val="">All</button>${[...new Set(OFFICES.map(o => o[0]))].map(c => `<button type="button" aria-pressed="false" data-val="${c}">${c}</button>`).join('')}</div><p class="sr" role="status" aria-live="polite" data-filter-status></p><div class="offices" data-filter-list>${OFFICES.map(o => officeCard(o).replace('<article class="office"', `<article class="office" data-key="${o[0]}"`)).join('')}</div></div></section>
${cta()}` });

COUNTRIES.forEach(c => {
  const sts = STATIONS.filter(s => s[0] === c.n), offs = OFFICES.filter(o => o[0] === c.n);
  const label = c.n === 'UAE' ? 'Dubai, UAE' : c.n === 'India' ? 'Ahmedabad, India' : c.n;
  page({ id: 'country', file: slugFile(c), title: sts.length ? `Karan Petroleum stations in ${label} · Karan Group` : `Karan Group in ${label} · ${c.biz[0]}`, desc: clampDesc(`${c.role} ${sts.length ? `${sts.length} Karan Petroleum station${sts.length > 1 ? 's' : ''} in ${[...new Set(sts.map(x => x[2]))].slice(0, 3).join(', ')}. ` : ''}Offices, contacts and businesses of Karan Group in ${label}: ${c.biz.join(', ').toLowerCase()}.`), lcp: c.img, crumbs: [['Karan Global', 'global.html'], [c.n, slugFile(c)]],
  body: `${hero({ media: heroImg(c.img), k: c.n === 'UAE' ? 'Strategic head office' : c.n === 'India' ? 'Back-office support' : 'Country', h1: c.n === 'UAE' || c.n === 'India' ? label : `Karan in ${c.n}.`, lead: c.role, crumbs: [['Karan Global', 'global.html'], [c.n, slugFile(c)]], size: 'sub', ctas: btn('contact.html', `Contact the ${c.n === 'UAE' ? 'Dubai' : c.n === 'India' ? 'Ahmedabad' : c.n} team`) })}
<section class="sec sec--tight" aria-label="Overview"><div class="wrap"><div class="country-top"><img src="img/flag-${c.flag}.webp" alt="Flag of ${c.n}" width="120" height="72"><ul class="chips chips--dark">${c.biz.map(b => `<li>${b}</li>`).join('')}</ul></div>${kpis([[sts.length || offs.length, '', sts.length ? 'Karan stations' : `office${offs.length > 1 ? 's' : ''}`]])}<p class="note">Languages: ${c.lang}</p></div></section>
<section class="sec" aria-labelledby="cd-h"><div class="wrap narrow"><h2 id="cd-h" class="sr">Details</h2>${acc([...(sts.length ? [[`Stations (${sts.length})`, `<ul class="stations stations--compact">${sts.map(stationCard).join('')}</ul><p><a href="stations.html?country=${encodeURIComponent(c.n)}">Open the station finder</a></p>`]] : []), [`Office${offs.length > 1 ? 's' : ''}`, `<div class="offices">${offs.map(officeCard).join('')}</div>`], ['Businesses', `<ul class="ticks">${c.biz.map(b => `<li>${b}</li>`).join('')}</ul>`]])}</div></section>
${cta()}` });
});

page({ id: 'partner', file: 'partner.html', title: 'Partner with Karan · Dealers, landowners, bulk buyers, suppliers', desc: 'Become a Karan dealer, host a station on your land, buy bulk fuel, register as a supplier or distribute Aura oils. Every enquiry goes to a named team.', lcp: 'img/opening-a.webp', crumbs: [['Grow with Karan', 'partner.html']],
body: `${hero({ media: heroImg('img/opening-a.webp'), k: 'Grow with Karan', h1: 'Partner with Karan.', lead: 'Five routes. Each goes to a named team.', crumbs: [['Grow with Karan', 'partner.html']], size: 'sub' })}
<section class="sec" aria-labelledby="pt-h"><div class="wrap"><h2 id="pt-h" class="sr">Partner routes</h2>
<div class="tabs" data-tabs><div class="tabs__list" role="tablist" aria-label="Partner routes">${Object.entries(PARTNER).map(([k, p], i) => `<button type="button" role="tab" id="tab-${k}" aria-controls="${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${ic(p.icon)}<span>${p.title}</span></button>`).join('')}</div>
${Object.entries(PARTNER).map(([k, p]) => `<section class="tabs__panel" role="tabpanel" id="${k}" aria-labelledby="tab-${k}" tabindex="0"><div class="split split--form"><div class="split__text"><h3 class="h-m">${p.title}</h3><p class="lead">${p.lead}</p><ol class="steps steps--sm">${p.steps.map(s => `<li>${s}</li>`).join('')}</ol><p class="note">Goes to: ${p.team} · Reply target: ${p.sla}</p></div>${form(k, [...p.fields, ['Message', 'textarea', 0]], 'Submit application')}</div></section>`).join('')}</div></div></section>
${cta('Let’s build together.', 'Talk to the MD Office')}` });

page({ id: 'careers', file: 'careers.html', title: 'Careers at Karan Group · Open jobs and talent pool', desc: 'Open jobs at Karan Group in Zambia, Malawi, Gabon, Dubai and Ahmedabad. Apply with your CV, or join our talent pool when there is no vacancy.', lcp: 'img/attendant2.webp', crumbs: [['Careers', 'careers.html']],
body: `${hero({ media: heroImg('img/attendant2.webp'), k: 'Life at Karan', h1: 'Grow at Karan speed.', lead: 'Talent is recognised and promoted from within.', ctas: btn('#jobs', 'See open jobs') + btn('#cv', 'Share your CV', 'line'), crumbs: [['Careers', 'careers.html']] })}
${sss('Careers, the Karan way.', 'Attendant to station manager in six months.', 'Learn while you work; we back your growth.', 'Roles across 11 countries.')}
<section class="sec sec--flush" aria-labelledby="ss-h"><div class="wrap">${shead('Success stories', 'They started here.', '', '', 'ss-h')}</div>${peopleRail()}</section>
<section class="sec" id="jobs" aria-labelledby="jobs-h"><div class="wrap">${shead('Open jobs', 'Find your place.', '', '', 'jobs-h')}
<div class="filters" role="group" aria-label="Filter jobs by location" data-filter="jobs"><button type="button" aria-pressed="true" data-val="">All</button>${[...new Set(JOBS.map(j => j[1]))].map(l => `<button type="button" aria-pressed="false" data-val="${l}">${l}</button>`).join('')}</div><p class="sr" role="status" aria-live="polite" data-filter-status></p>
<ul class="jobs" data-filter-list>${JOBS.map(j => `<li class="job" data-key="${j[1]}"><h3>${j[0]}</h3><p>${j[1]}</p><p>${j[2]} · Full time</p><button type="button" class="btn btn--dark btn--sm" data-apply="${esc(j[0])} · ${esc(j[1])}"><span>Apply</span></button></li>`).join('')}</ul></div></section>
<section class="sec" id="cv" aria-labelledby="cv-h"><div class="wrap"><div class="split split--form"><div class="split__text"><p class="kicker">Talent pool</p><h2 id="cv-h" class="h-l">No vacancy? Share your CV.</h2><p class="lead">We’ll contact you when the right role opens, including graduate and intern intakes.</p></div>
${form('cv', [['Full name', 'text', 1, 'name'], ['Email', 'email', 1, 'email'], ['Country', 'country', 1], ['Function', ['Retail', 'Logistics & supply chain', 'Agro & manufacturing', 'Sales & marketing', 'Accounts & finance', 'Construction', 'Graduate / intern'], 1], ['CV (PDF or Word, max 5 MB)', 'file:.pdf,.doc,.docx:5', 1]], 'Submit my CV', 'By submitting you agree that Karan may keep your CV for future roles for up to 12 months.')}</div></div></section>
<template id="apply-tpl"><h2 id="modal-title" class="h-m">Apply</h2><p class="modal__role"></p>${form('apply', [['Full name', 'text', 1, 'name'], ['Email', 'email', 1, 'email'], ['Phone', 'tel', 1, 'tel'], ['CV (PDF or Word, max 5 MB)', 'file:.pdf,.doc,.docx:5', 1], ['Why Karan?', 'textarea', 0]], 'Send application')}</template>
${cta('Build your future.', 'Talk to HR')}` });

page({ id: 'csr', file: 'csr.html', title: 'CSR at Karan Group · Education and child welfare', desc: 'Karan Group invests a share of annual revenue in education and child welfare: Study With Smile, school meals, a new school in Dondo and community visits.', lcp: 'img/csr-kids.webp', crumbs: [['CSR', 'csr.html']],
body: `${hero({ media: heroImg('img/csr-kids.webp'), k: 'Sustainability & CSR', h1: 'Empowering the next generation.', lead: 'Education and child welfare, in every country we serve.', crumbs: [['CSR', 'csr.html']], size: 'sub' })}
<section class="sec sec--flush" aria-labelledby="csr-m"><div class="wrap narrow"><h2 id="csr-m" class="manifesto" data-manifesto>Investing in young minds creates <b>lasting change.</b> A share of our annual revenue funds it.</h2></div></section>
<section class="sec" aria-labelledby="prog-h"><div class="wrap">${shead('Programmes', 'Where we give.', '', '', 'prog-h')}
<div class="stack">${split({ src: 'img/school-01.webp', alt: 'Students at a supported school', k: 'Study With Smile', h: 'Learning, with a full stomach.', text: 'School meals and learning essentials for underprivileged children.' })}
${split({ src: 'img/csr-school.webp', alt: 'New school building in Dondo', k: 'Dondo, Mozambique', h: 'A new school.', text: 'Classrooms and sanitary facilities for the community.', rev: true })}
${split({ src: 'img/csr-kids2.webp', alt: 'Children at Chikuku Orphanage', k: 'Kasama, Zambia', h: 'Chikuku Orphanage.', text: 'Learning essentials, comfort and mealie meal for the children.' })}</div></div></section>
<section class="sec" aria-labelledby="cg-h"><div class="wrap">${shead('Gallery', 'Moments that matter.', '', '', 'cg-h')}${gallery([['img/csr-meal.webp', 'Meal programme'], ['img/csr-kids.webp', 'Students celebrating'], ['img/csr-school.webp', 'School building'], ['img/csr-meal2.webp', 'Volunteers with students'], ['img/school-05.webp', 'Classroom'], ['img/csr-j.webp', 'Lunch with the children'], ['img/csr-k.webp', 'Food donation'], ['img/school-01.webp', 'School community'], ['img/csr-kids2.webp', 'Children with gifts']])}</div></section>
${cta('Grow together.', 'Partner on CSR')}` });

page({ id: 'news', file: 'news.html', title: 'News & media · Station openings and stories · Karan Group', desc: 'Station openings in Mufulira, Batoka and Sinda, our 6th Annual Event, Karan X fuel delivery and community stories from Karan Group.', lcp: 'img/muf-1.webp', crumbs: [['News', 'news.html']],
body: `${hero({ media: heroImg('img/muf-1.webp'), k: 'News & media', h1: 'Expanding our footprint.', lead: 'A new station in Mufulira, Zambia.', crumbs: [['News', 'news.html']], size: 'sub' })}
<section class="sec" aria-labelledby="all-h"><div class="wrap">${shead('Latest', 'From across the group.', '', '', 'all-h')}${newsCards(NEWS)}</div></section>
<section class="sec" aria-labelledby="nf-h"><div class="wrap">${shead('Films', 'Watch.', '', '', 'nf-h')}<div class="films">${film({ name: 'journey-b', title: 'The Karan Group Journey', sub: '2:27', href: SITE.youtube.journey })}${film({ name: 'batoka-crowd', title: 'Batoka station launch', sub: '1:54', href: SITE.youtube.batoka })}</div></div></section>
<section class="sec" aria-labelledby="mk-h"><div class="wrap narrow"><div class="panel" data-reveal><div><h2 id="mk-h" class="h-m">Media kit</h2><p>Logos, company profile and fact sheet, from the MD Office.</p></div>${btn('contact.html', 'Request media kit')}</div></div></section>
${cta()}` });

page({ id: 'contact', file: 'contact.html', title: 'Contact Karan Group · Dubai head office and Africa offices', desc: 'Contact Karan Group: head office in Dubai, offices across Africa and India. Bulk fuel, retail, logistics, Aura oils, suppliers, careers and media enquiries.', lcp: 'img/station-dusk.webp', crumbs: [['Contact', 'contact.html']],
body: `${hero({ media: heroImg('img/station-dusk.webp'), k: 'Get in touch', h1: 'Let’s talk.', lead: 'Your enquiry goes straight to the right team.', crumbs: [['Contact', 'contact.html']], size: 'sub' })}
<section class="sec" aria-labelledby="ct-h"><div class="wrap"><div class="split split--form"><div class="split__text"><h2 id="ct-h" class="h-m">Strategic head office, Dubai</h2><address class="lead">${SITE.hq}</address><p><a class="bigtel" href="tel:${tel(SITE.phone)}">${SITE.phone}</a></p><dl class="facts"><div><dt>Zambia office</dt><dd>P.O. Box 34360, Plot 20429C, Mass Media, Lusaka</dd></div><div><dt>Karan X fuel delivery</dt><dd><a href="tel:+260573211571">+260 573 211 571</a></dd></div><div id="speak-up"><dt>Speak-Up line</dt><dd>A confidential channel for conduct concerns. Details to be published.</dd></div></dl></div>
${form('contact', [['Full name', 'text', 1, 'name'], ['Email', 'email', 1, 'email'], ['Phone', 'tel', 0, 'tel'], ['Country', 'country', 1], ['Enquiry type', ['Bulk fuel', 'Retail & stations', 'Logistics', 'Agro & Aura', 'Supplier', 'Careers', 'Media', 'Complaint'], 1], ['Message', 'textarea', 1]], 'Send enquiry')}</div></div></section>
<section class="sec" aria-labelledby="off-h"><div class="wrap">${shead('Offices', 'Across 11 countries.', '', '', 'off-h')}<div class="offices">${OFFICES.map(officeCard).join('')}</div></div></section>
<section class="sec sec--tight" aria-labelledby="legal-h"><div class="wrap narrow"><h2 id="legal-h" class="sr">Legal</h2>${acc([['Privacy', '<p id="privacy">We use the details you send only to answer your enquiry or application. CVs are kept for up to 12 months.</p>'], ['Disclaimer', '<p id="disclaimer">This website is a design concept. Figures come from Karan Group sources and may change.</p>']])}</div></section>` });

/* French and Portuguese homepages */
const intl = (lang, t) => page({ id: 'home', file: `${lang}.html`, lang, title: t.title, desc: t.desc, lcp: 'img/v-home-hero.webp',
body: `${hero({ media: vid('home-hero', { lcp: true }), k: t.k, h1: t.h1, lead: t.lead, ctas: btn('stations.html', t.find) + btn('partner.html#bulk', t.partner, 'line') })}
<section class="sec sec--tight" aria-label="${t.kpiLabel}"><div class="wrap">${kpis([[11, '', t.k1], [N_STATIONS, '', t.k2], [300, '+', t.k3], [1800, '+', t.k4]])}</div></section>
<section class="sec" aria-labelledby="biz-h"><div class="wrap">${shead(t.bizK, t.bizH, '', '', 'biz-h')}<ul class="bizgrid">${[['energy.html', 'Karan Energy', t.b1, 'img/station-night.webp'], ['logistics.html', 'Karan Logistics', t.b2, 'img/tanker-bridge.webp'], ['agro.html', 'Karan Agro', t.b3, 'img/aura.webp'], ['fuel-on-wheels.html', 'Fuel on Wheels', t.b4, 'img/tanker-sunset.webp']].map((b, i) => `<li class="biz" data-reveal><a href="${b[0]}"><figure class="frame" style="--ratio:4/5">${img(b[3], '')}</figure><p class="biz__no">0${i + 1}</p><h3>${b[1]}</h3><p>${b[2]}</p></a></li>`).join('')}</ul></div></section>
${sss(t.sssH, t.s1, t.s2, t.s3).replace('The Karan way', t.way)}
${mapSection(t.mapH, t.mapL).replace('Karan Global', 'Karan Global')}
<section class="sec" aria-labelledby="note-h"><div class="wrap narrow"><div class="panel" data-reveal><div><h2 id="note-h" class="h-m">${t.noteH}</h2><p>${t.note}</p></div>${btn('index.html', 'English', 'dark')}</div></div></section>
${cta(t.ctaH, t.ctaL)}` });
intl('fr', { title: 'Karan Group · Énergie, logistique et agro en Afrique', desc: 'Karan Group alimente l’Afrique : carburant, logistique transfrontalière et huiles alimentaires dans 9 pays africains, depuis Dubaï.', k: 'Énergie · Logistique · Agro', h1: 'Propulser l’Afrique.<br>Bâtir l’avenir.', lead: 'Carburant, logistique et huiles alimentaires dans neuf pays africains, depuis Dubaï et Ahmedabad.', find: 'Trouver une station', partner: 'Demander un devis en gros', kpiLabel: 'Chiffres clés', k1: 'pays', k2: 'stations Karan', k3: 'camions', k4: 'collaborateurs', bizK: 'Nos activités', bizH: 'Quatre activités. Une chaîne.', b1: 'Importation, 50+ stations et vente en gros.', b2: 'Notre propre flotte de 300+ camions.', b3: 'Raffineries à Lusaka et Beira.', b4: 'Carburant livré directement sur votre site.', way: 'La méthode Karan', sssH: 'Vitesse. Savoir-faire. Échelle.', s1: '<b>L’efficacité d’abord.</b> Décisions rapides, exécution rapide.', s2: '<b>Travailler intelligemment.</b> Technologie et sécurité.', s3: '<b>Conçu pour grandir.</b> 1 000 camions d’ici 2027.', mapH: 'Un réseau, onze pays.', mapL: 'Stratégie à Dubaï, support à Ahmedabad, opérations dans neuf pays africains.', noteH: 'Version française', note: 'Les autres pages sont pour l’instant en anglais.', ctaH: 'Grandissons ensemble.', ctaL: 'Nous contacter' });
intl('pt', { title: 'Karan Group · Energia, logística e agro em África', desc: 'O Karan Group abastece África com combustível, logística transfronteiriça e óleos alimentares em 9 países africanos, a partir do Dubai.', k: 'Energia · Logística · Agro', h1: 'A energizar África.<br>A construir futuros.', lead: 'Combustível, logística e óleos alimentares em nove países africanos, a partir do Dubai e de Ahmedabad.', find: 'Encontrar posto', partner: 'Pedir cotação a granel', kpiLabel: 'Números-chave', k1: 'países', k2: 'postos Karan', k3: 'camiões', k4: 'colaboradores', bizK: 'Os nossos negócios', bizH: 'Quatro negócios. Uma cadeia.', b1: 'Importação, 50+ postos e vendas a granel.', b2: 'A nossa própria frota de 300+ camiões.', b3: 'Refinarias em Lusaka e na Beira.', b4: 'Combustível entregue diretamente no seu local.', way: 'O método Karan', sssH: 'Velocidade. Competência. Escala.', s1: '<b>Eficiência primeiro.</b> Decisões e execução rápidas.', s2: '<b>Trabalho inteligente.</b> Tecnologia e segurança.', s3: '<b>Feito para crescer.</b> 1 000 camiões até 2027.', mapH: 'Uma rede, onze países.', mapL: 'Estratégia no Dubai, apoio em Ahmedabad, operações em nove países africanos.', noteH: 'Versão portuguesa', note: 'As restantes páginas estão, por agora, em inglês.', ctaH: 'Vamos crescer juntos.', ctaL: 'Fale connosco' });

page({ id: '404', file: '404.html', title: 'Page not found · Karan Group', desc: 'This page could not be found.', body: `<section class="sec notfound" aria-labelledby="h1"><div class="wrap narrow"><p class="kicker">404</p><h1 id="h1" class="display">This road doesn’t go anywhere.</h1><p class="lead">The page may have moved.</p><div class="cta-row">${btn('index.html', 'Go home')}${btn('stations.html', 'Find a station', 'line')}</div></div></section>` });

/* ---------- write ---------- */
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
for (const p of P) fs.writeFileSync(path.join(DIST, p.file), layout(p));
const copy = (src, dst = src) => fs.cpSync(path.join(ROOT, src), path.join(DIST, dst), { recursive: true });
['css', 'js', 'img', 'videos', 'logo.svg', 'map.json', 'vercel.json', 'robots.txt'].forEach(f => fs.existsSync(path.join(ROOT, f)) && copy(f));
const TODAY = new Date().toISOString().slice(0, 10);
const loc = f => `${SITE.url}/${f === 'index.html' ? '' : f.replace('.html', '')}`;
const trio = ['index.html', 'fr.html', 'pt.html'];
const urls = P.filter(p => p.id !== '404').map(p => `<url><loc>${loc(p.file)}</loc><lastmod>${TODAY}</lastmod>${trio.includes(p.file) ? [['en', 'index.html'], ['fr', 'fr.html'], ['pt', 'pt.html'], ['x-default', 'index.html']].map(([l, f]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${loc(f)}"/>`).join('') : ''}<changefreq>${p.file === 'news.html' || p.file === 'careers.html' ? 'weekly' : 'monthly'}</changefreq><priority>${p.file === 'index.html' ? '1.0' : p.id === 'country' ? '0.6' : '0.8'}</priority></url>`).join('\n');
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, 'site.webmanifest'), JSON.stringify({ name: 'Karan Group', short_name: 'Karan', start_url: '/', display: 'browser', background_color: '#0F1318', theme_color: '#0F1318', icons: [{ src: '/img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/img/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));
console.log(`Built ${P.length} pages into dist/ ${ARTIFACT ? '(artifact)' : '(production)'}`);
