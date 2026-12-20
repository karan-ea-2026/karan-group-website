/* Karan Group website redesign · pages, data, routing and motion */
{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

/* ---------- media ---------- */
const V = { home: 'videos/home-hero.mp4', journeyB: 'videos/journey-b.mp4', about: 'videos/about.mp4', energy: 'videos/energy.mp4', logistics: 'videos/logistics.mp4', agro: 'videos/agro.mp4', serve: 'videos/batoka-serve.mp4', aerial: 'videos/batoka-aerial.mp4', sinda: 'videos/sinda.mp4', crowd: 'videos/batoka-crowd.mp4' };
const P = n => `img/v-${n}.webp`;
const YT = { journey: 'https://www.youtube.com/watch?v=_6aqwVeXa84', batoka: 'https://www.youtube.com/watch?v=vVMKgLq4tlE', sinda: 'https://www.youtube.com/watch?v=fub3GecyHx8' };
const vid = (src, poster, eager) => `<video src="${src}" poster="${poster}" muted loop playsinline ${RM ? '' : 'autoplay'} preload="${eager ? 'auto' : 'none'}" aria-hidden="true"></video>`;
const img = (src, alt = '', eager) => `<img src="${src}" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;
const media = (src, alt = '') => src.endsWith('.mp4') ? vid(src, P(src.slice(7, -4))) : img(src, alt);
const ARR = `<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const ico = d => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  pump: ico('<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M6 9h6M14 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3"/>'),
  truck: ico('<path d="M3 17V7a1 1 0 0 1 1-1h9v11"/><path d="M13 9h4l4 4v4h-8"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  drop: ico('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
  shield: ico('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  grow: ico('<path d="M3 20h18M6 16l4-5 3 3 5-7"/><path d="M15 7h3v3"/>'),
  route: ico('<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>'),
  heart: ico('<path d="M12 20s-7-4.4-9-8.8C1.6 7.8 3.7 4.5 7 4.5c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.3 0 5.4 3.3 4 6.7C19 15.6 12 20 12 20z"/>'),
  people: ico('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>'),
  bolt: ico('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  globe: ico('<circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M3 12h18"/>'),
  land: ico('<path d="M3 20h18M5 20V10l7-5 7 5v10"/><path d="M10 20v-5h4v5"/>'),
  box: ico('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'),
  store: ico('<path d="M4 10h16l-1.5-5h-13zM5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'),
  doc: ico('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
  pin: ico('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>')
};

/* ---------- data ---------- */
const PHONE = { Zambia: '+260 774 724 209', Mozambique: '+258 874 900 000', DRC: '+243 970 000 736', Rwanda: '+250 786 721 272', Malawi: '+265 774 72 42 09', Zimbabwe: '+263 781 998 127', Tanzania: '+255 694 950 381', Gabon: '+241 065 625 130', 'Ivory Coast': '+225 07 07 14 92 10', UAE: '+971 4420 7888', India: '' };
const ST = [
  ...[['Linda', 'Lusaka'], ['Mumbwa', 'Lusaka'], ['Mungwi', 'Lusaka'], ['Choma', 'Southern'], ['Chongwe', 'Lusaka'], ['Shimabala, Kafue', 'Lusaka'], ['Kitwe', 'Copperbelt'], ['12 Miles', 'Lusaka'], ['70/70', 'Lusaka'], ['Ibex', 'Lusaka'], ['Meanwood', 'Lusaka'], ['Zambezi', 'Lusaka'], ['Mazabuka', 'Southern'], ['Mbereshi', 'Luapula'], ['Mkushi', 'Central'], ['Mpongwe', 'Copperbelt'], ['Ndola', 'Copperbelt'], ['Solwezi', 'North-Western'], ['Mufulira', 'Copperbelt', 1], ['Kasama', 'Northern', 1]].map(s => ['Zambia', ...s]),
  ...[['Ponta Gea, Beira', 'Sofala'], ['Parque EN4, Boane', 'Maputo'], ['Changara Truck Park', 'Tete'], ['Chibuto', 'Gaza'], ['Mafambisse, Dondo', 'Sofala'], ['Gorongosa', 'Sofala'], ['Inchope', 'Sofala'], ['Kumbeza', 'Maputo'], ['Macaneta', 'Maputo'], ['Magawanine', 'Maputo'], ['Mahotas', 'Maputo'], ['Matola Gare', 'Maputo'], ['Maxixe', 'Inhambane'], ['Mossurize', 'Manica'], ['Nampula', 'Nampula'], ['Nhamatanda 1', 'Sofala'], ['Nhamatanda 2', 'Sofala']].map(s => ['Mozambique', ...s]),
  ...[['Kalaka Ngombe, Kolwezi', 'Lualaba'], ['Kolwezi', 'Lualaba'], ['Likasi', 'Haut-Katanga'], ['Av. de la Révolution, Lubumbashi', 'Haut-Katanga'], ['Biayi, Lubumbashi', 'Haut-Katanga'], ['Golf Katumbi, Lubumbashi', 'Haut-Katanga'], ['Golf Maisha, Lubumbashi', 'Haut-Katanga'], ['Mwenge, Lubumbashi', 'Haut-Katanga'], ['N1 Luano, Lubumbashi', 'Haut-Katanga'], ['Route Karavia, Lubumbashi', 'Haut-Katanga']].map(s => ['DRC', ...s]),
  ...[['Kicukiro', 'Kigali'], ['Kimironko', 'Kigali'], ['Masaka', 'Kigali'], ['Rebero', 'Kigali'], ['Rubavu', 'Western'], ['Rusizi', 'Western']].map(s => ['Rwanda', ...s]),
  ['Malawi', 'Area 55, Lumbadzi', 'Central Region'], ['Malawi', 'Mponela', 'Central Region'], ['Zimbabwe', 'Bulawayo', 'Matabeleland']
];
const COUNT = c => ST.filter(s => s[0] === c).length;
const COUNTRIES = [
  { n: 'Zambia', f: 'zambia', img: 'img/station-dusk.webp', role: 'Our largest market: stations, logistics, refinery and head office for Africa.', biz: ['Karan Energy retail & bulk', 'Karan Logistics · Fuel on Wheels · Karan X', 'Karan Agro refinery, Lusaka (30 acres, 150 t/day)', 'Fueling Africa service region'], lang: 'English' },
  { n: 'Mozambique', f: 'mozambique', img: 'img/beira.webp', role: 'Retail network, the Beira edible oil refinery and a Fueling Africa loading point.', biz: ['Karan Energy retail', 'Karan Agro refinery, Beira (10 acres)', 'Fueling Africa loading point', 'CSR: new school in Dondo'], lang: 'Portuguese' },
  { n: 'DRC', f: 'drc', img: 'img/station-night.webp', role: 'Stations across Haut-Katanga and Lualaba, supplying the Copperbelt’s mining economy.', biz: ['Karan Energy retail & bulk', 'Fueling Africa service region', 'Mining-sector supply'], lang: 'French' },
  { n: 'Rwanda', f: 'rwanda', img: 'img/attendant.webp', role: 'Karan Petroleum stations in Kigali and the Western Province.', biz: ['Karan Energy retail', 'Fueling Africa service region'], lang: 'English, French, Kinyarwanda' },
  { n: 'Tanzania', f: 'tanzania', img: 'img/hero-ship.webp', role: 'A coastal gateway: Fueling Africa loading point and fuel importation.', biz: ['Fueling Africa loading point', 'Fuel importation', 'Karan Petroleum Limited, Dar es Salaam'], lang: 'English, Swahili' },
  { n: 'Malawi', f: 'malawi', img: 'img/station-day.webp', role: 'Stations in the Central Region and a growing business development team.', biz: ['Karan Energy retail', 'Fueling Africa service region'], lang: 'English' },
  { n: 'Zimbabwe', f: 'zimbabwe', img: 'img/tanks.webp', role: 'A Fueling Africa loading point and service region, with a station in Bulawayo.', biz: ['Karan Energy retail', 'Fueling Africa loading point & service region'], lang: 'English' },
  { n: 'Gabon', f: 'gabon', img: 'img/tanker-sunset.webp', role: 'Karan Investments Gabon SARL, serving West-Central Africa from Libreville.', biz: ['Fuel importation', 'Logistics'], lang: 'French' },
  { n: 'Ivory Coast', f: 'ivory-coast', img: 'img/rail.webp', role: 'Our West African base in Abidjan.', biz: ['Fuel importation', 'Business development'], lang: 'French' },
  { n: 'UAE', f: 'dubai', img: 'img/team-office.webp', role: 'Strategic head office in Dubai: trading, strategy and group leadership.', biz: ['Group head office', 'Trading & strategy (ARV Energy FZ LLC)'], lang: 'English, Arabic' },
  { n: 'India', f: 'india', img: 'img/team-office.webp', role: 'Back-office support centre in Ahmedabad: accounts and shared services.', biz: ['Accounts & finance support', 'Shared services'], lang: 'English, Gujarati, Hindi' }
];
const OFFICES = [
  ['UAE', 'ARV Energy FZ LLC · Strategic head office', 'DMCC 3006, Mazaya Business Avenue BB II, Jumeirah Lake Towers, Dubai'],
  ['Zambia', 'Karan Petroleum Zambia Ltd', 'Plot 609/Sub 3 off Zambezi Road, Roma, Lusaka'],
  ['Zambia', 'Karan Investments Zambia Limited', 'Plot 609/Sub 3 off Zambezi Road, Roma, Lusaka'],
  ['Zambia', 'Karan Agro Industries Limited', 'Plot 609/Sub 3 off Zambezi Road, Roma, Lusaka'],
  ['Mozambique', 'Karan Investimentos LDA', 'Av. Julius Nyerere No. 4083, Bairro Sommerschield 2, Maputo'],
  ['Mozambique', 'Karan Agro LDA', 'Samora Machel, Dondo, Sofala', '+258 851 818 181'],
  ['DRC', 'ARV Energy SARL', '2099 Avenue Tshangelele, Lubumbashi, Haut-Katanga'],
  ['DRC', 'Karan Investment SARL', 'N° 5069 Avenue Maisha, Quartier Maisha, Lubumbashi, Haut-Katanga'],
  ['Rwanda', 'Karan Petroleum Rwanda Limited', 'Kimironko, Gasabo, Kigali'],
  ['Tanzania', 'Karan Petroleum Limited', '10th Floor, NHC House, Samora Avenue, Dar es Salaam'],
  ['Gabon', 'Karan Investments Gabon SARL', 'Alenakiri, Owendo, Libreville'],
  ['Ivory Coast', 'Abidjan office', 'Route du Lycée Technique, BT.G2.198, Cocody, Abidjan'],
  ['Zimbabwe', 'Harare office', '52 Glamorgan Avenue, Belvedere, Harare'],
  ['Malawi', 'Lilongwe office', 'P.O. Box 1778, Lilongwe'],
  ['India', 'Back-office support centre', 'C-509, West Wing, Stratum @ Venus Grounds, Nehrunagar, Ahmedabad 380015']
];
const JOBS = [['Logistic Manager', 'Gabon', 'Operation'], ['Business Development Manager', 'Malawi', 'Sales & Marketing'], ['Civil Engineer', 'Zambia', 'Construction'], ['Retail Manager', 'Dubai', 'Retail'], ['Logistic Head', 'Zambia', 'Logistics & Supply Chain'], ['Assistant Account Manager', 'Ahmedabad (India)', 'Accounts'], ['Sr. Account Executive', 'Ahmedabad (India)', 'Accounts'], ['Sr. Account Payable Executive', 'Ahmedabad (India)', 'Accounts'], ['Sr. Account Receivable Executive', 'Ahmedabad (India)', 'Accounts'], ['Jr. Account Executive', 'Ahmedabad (India)', 'Accounts']];
const PEOPLE = [
  ['Sanil Asrani', 'Cluster CEO, Growth', 'img/p-sanil.webp', 'Joined in February 2021 as Sales Head for DRC, became CEO of DRC that same year, and Cluster CEO for Growth in 2024.'],
  ['Anita Tembo', 'Fleet management, Zambia', 'img/p-anita.webp', 'Started in 2020 managing 10 trucks. Four years later, the fleet she runs has grown to 109.'],
  ['Mehul Sheth', 'Managing Director, Mozambique', 'img/p-mehul.webp', 'Joined in 2021 as General Manager for Mozambique; Managing Director since 2023.'],
  ['Nisarg Shah', 'Africa Logistics Head', 'img/p-nisarg.webp', 'With Karan since its start in 2020, first as CEO of Logistics in Zambia, now leading logistics across Africa.'],
  ['Uwineza Diane', 'Station Manager, Rwanda', 'img/p-diane.webp', 'A pump attendant in January 2022, station manager six months later.'],
  ['Shaswat Karki', 'CEO, Rwanda', 'img/p-shaswat.webp', 'Joined in 2020 as Finance Controller for Rwanda and now leads the country.'],
  ['Eldorado Muhai', 'HR Manager, Mozambique', 'img/p-eldorado.webp', 'Started as HR Assistant in May 2022, finished a law degree alongside, now HR Manager.'],
  ['Niyomugabo Samuel', 'Station Manager, Rwanda', 'img/p-samuel.webp', 'Pump attendant in January 2022, assistant manager seven months later, now station manager.']
];
const NEWS = [
  ['18 March 2026', 'Expanding our footprint in Zambia', 'Our newest station opens in Mufulira, with modern facilities, digital payments and new local jobs.', 'img/muf-1.webp', '#news'],
  ['Karan Energy · Zambia', 'Batoka fuel station launch', 'The community turned out in force as Karan Petroleum opened in Batoka.', P('batoka-crowd'), YT.batoka],
  ['Karan Energy · Zambia', 'Grand opening in Sinda', 'Ribbon cutting, dancing and the first customers at our Sinda station.', P('sinda'), YT.sinda],
  ['People', 'Six years. One family.', 'Our 6th Annual Event honoured the people behind our milestones; our Best Employee, a Station Manager, drove home in a new car.', 'img/team-forecourt.webp', 'https://www.facebook.com/karangroupafrica/'],
  ['Community · Kasama', 'Chikuku Orphanage visit', 'Learning essentials, comfort and mealie meal shared with the children.', 'img/csr-kids2.webp', 'https://www.facebook.com/karangroupafrica/'],
  ['Karan Logistics · Zambia', 'Karan X: Xpress Fuel Delivery', 'Quality-checked fuel delivered to your site. Stop chasing fuel; start running your business.', 'img/attendant2.webp', '#logistics']
];
const BIZ = [
  ['energy', 'Karan Energy', 'International fuel importer with 50+ Karan Petroleum stations and bulk supply for mining, agriculture, transport and manufacturing.', V.energy, ['Retail', 'Bulk sales', 'Importation', 'Storage']],
  ['logistics', 'Karan Logistics', 'A 300+ truck fleet moving fuel across borders, from importation to delivery, growing to 1,000 trucks by 2027.', V.logistics, ['Fuel on Wheels', 'Karan X', '360° supply chain']],
  ['agro', 'Karan Agro', 'Refineries in Lusaka and Beira making Aura, Avo and Eva oils, with 150 tonnes a day of capacity in Zambia.', V.agro, ['Aura Soya Oil', 'Avo Palm Oil', 'Eva Vegetable Oil']],
  ['fueling-africa', 'Fueling Africa', 'Midstream distribution from strategic loading points, by road and rail, building towards 250 million litres a year.', 'img/tanker-sunset.webp', ['Distribution', 'Logistics management', 'Risk management']]
];

/* ---------- i18n (key interface text) ---------- */
const T = {
  fr: { find: 'Trouver une station', about: 'À propos', biz: 'Nos activités', global: 'Karan Global', careers: 'Carrières', csr: 'RSE', news: 'Actualités', partner: 'Devenir partenaire', h1: 'Propulser l’Afrique.<br>Bâtir l’avenir.', lead: 'Un conglomérat diversifié dans les carburants, la logistique, la chaîne d’approvisionnement et les huiles alimentaires, présent dans 9 pays africains, à Dubaï et en Inde.' },
  pt: { find: 'Encontrar posto', about: 'Sobre nós', biz: 'Os nossos negócios', global: 'Karan Global', careers: 'Carreiras', csr: 'RSC', news: 'Notícias', partner: 'Seja parceiro', h1: 'A energizar África.<br>A construir futuros.', lead: 'Um conglomerado diversificado em combustíveis, logística, cadeia de abastecimento e óleos alimentares, presente em 9 países africanos, no Dubai e na Índia.' }
};
let LANG = store.get('kg-lang') || 'en';
const applyLang = () => {
  $$('[data-i]').forEach(el => {
    const k = el.dataset.i;
    if (!el.dataset.en) el.dataset.en = el.innerHTML;
    el.innerHTML = LANG !== 'en' && T[LANG][k] ? T[LANG][k] : el.dataset.en;
  });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === LANG));
  document.documentElement.lang = LANG;
};

/* ---------- building blocks ---------- */
const hero = ({ media: m, kicker, title, caps = [], lead, crumb, ctas = '', cls = '', i18n }) => `
<section class="hero ${cls}" data-hero>
  <div class="media">${m}</div><div class="shade"></div><div class="lb t" aria-hidden="true"></div><div class="lb b" aria-hidden="true"></div>
  <div class="w">
    ${crumb ? `<p class="crumb" data-up><a href="#home">Home</a> / ${crumb}</p>` : ''}
    ${kicker ? `<p class="k" data-up>${kicker}</p>` : ''}
    <h1 class="h-xl" data-split ${i18n ? 'data-i="h1"' : ''}>${title}</h1>
    <div class="row">${caps.length ? `<p class="caps">${caps.map(c => `<span><i>${c}</i></span>`).join('')}</p>` : lead ? `<p class="lead" data-up ${i18n ? 'data-i="lead"' : ''}>${lead}</p>` : '<span></span>'}${ctas ? `<div style="display:flex;gap:12px;flex-wrap:wrap" data-up>${ctas}</div>` : ''}</div>
  </div>
  <div class="hint" aria-hidden="true"><i></i>Scroll</div>
</section>`;
const head = (k, h, p = '', right = '') => `<div class="head"><div><p class="k" data-up>${k}</p><h2 class="h-l" data-split>${h}</h2>${p ? `<p class="lead" data-up>${p}</p>` : ''}</div>${right}</div>`;
const stats = list => `<div class="stats">${list.map(([n, suf, t, pre = '']) => `<div class="stat" data-up><div class="n">${pre}<span data-count="${n}">${n.toLocaleString()}</span><small>${suf}</small></div><p>${t}</p></div>`).join('')}</div>`;
const marquee = (words, light) => `<div class="mq" aria-hidden="true"><div class="t">${[...words, ...words, ...words].map(w => `<span>${w}</span><i>✦</i>`).join('')}</div></div>`;
const film = (src, poster, title, sub, href) => `<a class="film" href="${href}" data-cur="Watch" aria-label="Watch ${esc(title)}">${src ? vid(src, poster) : img(poster)}<div class="ov"><div><h3>${title}</h3><p>${sub}</p></div><span class="play" aria-hidden="true"></span></div></a>`;
const split = (src, k, h, body, list, rev, ratio = '4/5') => `<div class="split ${rev ? 'rev' : ''}"><div class="rimg" data-reveal style="aspect-ratio:${ratio}">${media(src)}</div><div class="txt"><p class="k" data-up>${k}</p><h3 class="h-m" data-split>${h}</h3><p class="lead" data-up>${body}</p>${list ? `<ul class="ticks" data-up>${list.map((l, i) => `<li><b>0${i + 1}</b>${l}</li>`).join('')}</ul>` : ''}</div></div>`;
const cta = (h = 'Let’s grow <em>better,</em><br>together.', btn = 'Start a conversation', href = '#contact') => `<section class="bigcta"><div class="ring" aria-hidden="true"></div><div class="w"><p class="k" style="color:#fff">Speed · Skill · Scale</p><h2 data-split>${h}</h2><a class="btn b-gold" href="${href}" data-mag>${btn} ${ARR}</a></div></section>`;
const newsCards = items => `<div class="news">${items.map(n => `<a class="nc" href="${n[4]}" data-up><div class="rimg" data-reveal>${img(n[3], n[1])}</div><time>${n[0]}</time><h3>${n[1]}</h3><p>${n[2]}</p></a>`).join('')}</div>`;
const peopleScroller = () => `<div class="hs" data-hs><div class="trk">${PEOPLE.map(p => `<article class="it"><div class="rimg">${img(p[2], p[0])}</div><p class="role">${p[1]}</p><h3>${p[0]}</h3><p>${p[3]}</p></article>`).join('')}</div></div>`;
const gallery = list => `<div class="gal">${list.map(([s, a]) => `<button data-lb="${s}" aria-label="Open photo: ${esc(a)}" data-cur="View">${img(s, a)}</button>`).join('')}</div>`;
const chars = w => [...w].map(c => `<span class="ch">${c}</span>`).join('');
const FX = {
  speed: `<svg class="fx" viewBox="0 0 300 200" aria-hidden="true">${[20, 46, 72, 98, 124, 150, 176].map((y, i) => `<line class="sl" x1="0" y1="${y}" x2="${120 + (i % 3) * 50}" y2="${y}" style="animation-delay:${(i * .23).toFixed(2)}s;animation-duration:${(0.9 + (i % 3) * .3).toFixed(1)}s"/>`).join('')}<g class="chev"><path d="M190 70l40 30-40 30"/><path d="M225 70l40 30-40 30"/></g></svg>`,
  skill: `<svg class="fx" viewBox="0 0 300 200" aria-hidden="true"><g class="gear g1"><circle cx="0" cy="0" r="46"/><circle cx="0" cy="0" r="16"/>${[...Array(10)].map((_, i) => `<rect x="-8" y="-62" width="16" height="20" rx="3" transform="rotate(${i * 36})"/>`).join('')}</g><g class="gear g2"><circle cx="0" cy="0" r="28"/><circle cx="0" cy="0" r="9"/>${[...Array(8)].map((_, i) => `<rect x="-6" y="-41" width="12" height="15" rx="2" transform="rotate(${i * 45})"/>`).join('')}</g><circle class="aim" cx="236" cy="150" r="22"/><path class="aim" d="M236 118v18M236 164v18M204 150h18M250 150h18"/></svg>`,
  scale: `<svg class="fx" viewBox="0 0 300 200" aria-hidden="true">${[30, 55, 85, 120, 160].map((h, i) => `<rect class="br" x="${40 + i * 48}" y="${190 - h}" width="30" height="${h}" rx="4" style="animation-delay:${i * .18}s"/>`).join('')}<path class="trend" d="M55 150 L103 128 L151 100 L199 66 L247 26"/><circle class="tip2" cx="247" cy="26" r="7"/></svg>`
};
const sss = (title, a, b, c) => `<section class="sec" style="padding-block:clamp(70px,8vw,120px)"><div class="w">${head('The Karan way', title)}<div class="sss" data-sss>${[['speed', 'Speed', a], ['skill', 'Skill', b], ['scale', 'Scale', c]].map(([k, w, t], i) => `<div class="s-${k}">${FX[k]}<span class="no">0${i + 1}</span><span class="w1">${chars(w)}<span class="ch dot">.</span></span><p>${t}</p></div>`).join('')}</div></div></section>`;
const officesHTML = list => list.map(o => `<article class="off"><p class="cty"><span>${esc(o[0])}</span>${I.globe}</p><h3>${esc(o[1])}</h3><p>${esc(o[2])}</p>${(o[3] || PHONE[o[0]]) ? `<a href="tel:${(o[3] || PHONE[o[0]]).replace(/\s/g, '')}">${esc(o[3] || PHONE[o[0]])}</a>` : ''}</article>`).join('');
const stationCard = s => `<article class="st"><p class="c"><span>${esc(s[0])} · ${esc(s[2])}</span>${s[3] ? '<span class="new">New</span>' : ''}</p><h3>Karan Filling Station · ${esc(s[1])}</h3><p>${esc(PHONE[s[0]] || '')}</p><p class="acts"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Karan Filling Station ' + s[1] + ' ' + (s[0] === 'DRC' ? 'DR Congo' : s[0]))}">Directions ↗</a><a href="tel:${(PHONE[s[0]] || '').replace(/\s/g, '')}">Call</a></p></article>`;

/* chapters: Speed / Skill / Scale as cinematic scenes */
const chapters = () => `<section class="chap" data-chap aria-label="The Karan way: Speed, Skill, Scale">
${[
  ['Speed', V.logistics, 'logistics', ['Rapid decisions.', 'Swift execution.', 'Fuel delivered to your site, when you need it.'], ['6 months', 'from pump attendant to station manager']],
  ['Skill', V.agro, 'agro', ['Hard work, powered by smart work.', 'In-house engineers design our stations.', 'Our own moulding for our own bottles.'], ['150 t', 'of edible oil refined every day in Zambia']],
  ['Scale', V.energy, 'energy', ['One shared vision.', 'Nine African nations.', 'A network built to grow.'], ['300 → 1,000', 'trucks by 2027']]
].map(([w, v, p, lines, f], i) => `<div class="scene" data-scene="${i}">${vid(v, P(p))}<div class="w" style="width:100%"><div class="cap"><p class="k">The Karan way · 0${i + 1}</p><h2 class="big">${chars(w)}<em class="ch">.</em></h2>${FX[w.toLowerCase()]}${lines.map(l => `<span class="ln"><i>${l}</i></span>`).join('')}<span class="fact"><b>${f[0]}</b>${f[1]}</span></div></div></div>`).join('')}
<div class="ix" aria-hidden="true"><span class="on">Speed</span><span>Skill</span><span>Scale</span></div>
</section>`;

/* map */
const mapBlock = () => `<div class="kmap" data-map><div style="position:relative"><svg viewBox="0 0 1100 860" role="img" aria-label="Map of Karan Group: nine African countries linked to the Dubai strategic head office and the Ahmedabad back-office"><g class="base"></g><g class="hcs"></g><g class="arcs"></g><g class="dots"></g><g class="pins"></g></svg><div class="tip" role="status"></div></div>
<div class="side"><a class="hq" href="#country-uae"><b>Dubai</b><span>Strategic head office</span></a><a class="bo" href="#country-india"><b>Ahmedabad</b><span>Back-office support</span></a>${COUNTRIES.slice(0, 9).map(c => `<a href="#country-${slug(c.n)}" data-c="${c.n}"><b>${c.n}</b><span>${COUNT(c.n) ? COUNT(c.n) + (COUNT(c.n) > 1 ? ' stations' : ' station') : 'Office'}</span></a>`).join('')}</div></div>`;
let MAP = null;
const loadMap = () => MAP || (MAP = fetch('map.json').then(r => r.json()).catch(() => null));
const HUB = { Zambia: 'Lusaka', Mozambique: 'Maputo', DRC: 'Lubumbashi', Rwanda: 'Kigali', Tanzania: 'Dar es Salaam', Gabon: 'Libreville', Malawi: 'Lilongwe', Zimbabwe: 'Harare', 'Ivory Coast': 'Abidjan' };
const arcD = (a, b, bend = .22) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1]; return `M${a[0]} ${a[1]} Q${mx - dy * bend} ${my + dx * bend} ${b[0]} ${b[1]}`; };
let mapRAF = 0;
const mountMap = async root => {
  const el = $('[data-map]', root); if (!el) return;
  const d = await loadMap(); if (!d || !el.isConnected) return;
  const svg = $('svg', el), ns = 'http://www.w3.org/2000/svg';
  $('.base', svg).innerHTML = d.base.map(p => `<path d="${p}"/>`).join('');
  $('.hcs', svg).innerHTML = Object.entries(d.hi).map(([n, v]) => `<path class="hc ${n === 'UAE' ? 'dub' : n === 'India' ? 'ind' : ''}" data-c="${n}" d="${v.d}"><title>${n}</title></path>`).join('');
  const dub = d.pts.Dubai, ahm = d.pts.Ahmedabad;
  const arcs = Object.values(HUB).map(h => arcD(dub, d.pts[h], .18));
  $('.arcs', svg).innerHTML = `<defs><linearGradient id="ag" x1="0" x2="1"><stop offset="0" stop-color="#F9BA19"/><stop offset="1" stop-color="#3FB4B8"/></linearGradient><filter id="gl"><feGaussianBlur stdDeviation="3"/></filter></defs>` + arcs.map(a => `<path class="arc" d="${a}"/>`).join('') + `<path class="arc2" d="${arcD(dub, ahm, -.25)}"/>`;
  const pin = (k, cls, r) => `<circle class="ring ${cls}" cx="${d.pts[k][0]}" cy="${d.pts[k][1]}" r="${r}" style="animation-delay:${Math.random() * 2}s"/><circle class="hub" cx="${d.pts[k][0]}" cy="${d.pts[k][1]}" r="${r}"/>`;
  $('.pins', svg).innerHTML = Object.entries(HUB).map(([n, h]) => pin(h, 't', 4.5) + `<text class="lab3" x="${d.pts[h][0] - 10}" y="${d.pts[h][1] + 5}" text-anchor="end">${n}</text>`).join('') + pin('Dubai', '', 7) + pin('Ahmedabad', 't', 6) +
    `<text class="lab" x="${dub[0] - 16}" y="${dub[1] - 34}" text-anchor="end">Dubai</text><text class="lab2" x="${dub[0] - 16}" y="${dub[1] - 12}" text-anchor="end">Strategic head office</text>` +
    `<text class="lab" x="${ahm[0]}" y="${ahm[1] + 38}" text-anchor="middle">Ahmedabad</text><text class="lab2" x="${ahm[0]}" y="${ahm[1] + 60}" text-anchor="middle">Back-office support</text>`;
  /* travelling lights */
  const paths = $$('.arc,.arc2', svg), dots = $('.dots', svg);
  const lights = paths.flatMap((p, i) => [0, .5].map(o => { const c = document.createElementNS(ns, 'circle'); c.setAttribute('r', p.classList.contains('arc2') ? 4 : 3); c.setAttribute('fill', i % 2 ? '#F9BA19' : '#7FE3E6'); c.setAttribute('filter', 'url(#gl)'); dots.append(c); const c2 = c.cloneNode(); c2.removeAttribute('filter'); c2.setAttribute('r', 1.8); c2.setAttribute('fill', '#fff'); dots.append(c2); return { p, c, c2, L: p.getTotalLength(), o: o + i * .07, sp: .00012 + (i % 3) * .00003 }; }));
  cancelAnimationFrame(mapRAF);
  const tick = t => { if (!svg.isConnected) return; lights.forEach(l => { const u = ((t * l.sp) + l.o) % 1, pt = l.p.getPointAtLength(u * l.L); l.c.setAttribute('cx', pt.x); l.c.setAttribute('cy', pt.y); l.c2.setAttribute('cx', pt.x); l.c2.setAttribute('cy', pt.y); }); mapRAF = requestAnimationFrame(tick); };
  if (!RM) mapRAF = requestAnimationFrame(tick); else tick(0);
  /* hover + click */
  const tip = $('.tip', el), info = n => { const c = COUNTRIES.find(x => x.n === n); return c ? `<b>${n}</b>${COUNT(n) ? COUNT(n) + ' Karan stations · ' : ''}${c.biz[0]}` : n; };
  const hl = (n, on) => { $$(`[data-c="${CSS.escape(n)}"]`, el).forEach(x => x.classList.toggle('hl', on)); };
  $$('.hc', svg).forEach(p => {
    p.addEventListener('pointerenter', e => { hl(p.dataset.c, true); tip.innerHTML = info(p.dataset.c); tip.style.opacity = 1; });
    p.addEventListener('pointermove', e => { const r = el.firstElementChild.getBoundingClientRect(); tip.style.left = (e.clientX - r.left + 16) + 'px'; tip.style.top = (e.clientY - r.top + 16) + 'px'; });
    p.addEventListener('pointerleave', () => { hl(p.dataset.c, false); tip.style.opacity = 0; });
    p.addEventListener('click', () => { location.hash = 'country-' + slug(p.dataset.c); });
  });
  $$('.side a[data-c]', el).forEach(a => { a.addEventListener('pointerenter', () => hl(a.dataset.c, true)); a.addEventListener('pointerleave', () => hl(a.dataset.c, false)); });
  /* entrance */
  if (MOTION) {
    const arcEls = $$('.arc,.arc2', svg);
    arcEls.forEach(a => { const L = a.getTotalLength(); a.style.strokeDasharray = L; a.style.strokeDashoffset = L; });
    const tl = G.timeline({ scrollTrigger: { trigger: el, start: 'top 75%' } });
    tl.from($$('.base path', svg), { opacity: 0, duration: 1.2, stagger: .004 })
      .to($$('.hc:not(.dub):not(.ind)', svg), { fillOpacity: .75, duration: .5, stagger: .12, ease: 'power2.out' }, '-=.8')
      .to($$('.hc.dub,.hc.ind', svg), { fill: '#2C4250', duration: .6 }, '<')
      .to(arcEls, { strokeDashoffset: 0, duration: 1.4, stagger: .08, ease: 'power2.inOut' }, '-=1')
      .from($$('.hub,.lab,.lab2,.lab3', svg), { opacity: 0, scale: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: .5, stagger: .03 }, '-=1')
      .from($$('.side a', el), { x: 30, opacity: 0, duration: .6, stagger: .04 }, '<')
      .to($$('.hc:not(.dub):not(.ind)', svg), { fillOpacity: .3, duration: 1 });
  } else $$('.hc:not(.dub):not(.ind)', svg).forEach(p => p.style.fillOpacity = .45);
};

/* ---------- pages ---------- */
const countryOpts = () => `<option value="All">All countries</option>${[...new Set(ST.map(s => s[0]))].map(c => `<option>${c}</option>`).join('')}`;
const PARTNER = {
  dealer: ['Become a dealer or franchisee', I.store, 'Run a Karan Petroleum station with our brand, supply, systems and training behind you. Company-owned company-operated (COCO) and dealer-owned dealer-operated (DODO) models.', ['Apply online', 'Meet our retail team', 'Site and business review', 'Agreement and launch'], ['Full name', 'Company (if any)', 'Country', 'City or area', 'Do you own a site?|Yes, I own a site;No, I need a site;I run a station today', 'Investment available (USD)']],
  land: ['Host a station on your land', I.land, 'Own a plot on a busy road? Lease or partner with Karan to build a modern station. We look for good road frontage and visibility.', ['Submit your site', 'Site visit by our projects team', 'Commercial offer', 'Design, build, open'], ['Full name', 'Phone', 'Country', 'Location or nearest town', 'Plot size (m²)', 'Road frontage (m)']],
  bulk: ['Bulk & fleet customers', I.truck, 'Reliable diesel and petrol supply for mining, transport, construction and agriculture, by direct delivery or depot pickup, with modular skid tanks and on-site storage.', ['Tell us your needs', 'Same-day quote', 'Supply agreement', 'Delivery to site'], ['Company', 'Contact person', 'Country', 'Product|Diesel;Petrol;Both', 'Monthly volume (litres)', 'Delivery location']],
  supplier: ['Supplier & vendor registration', I.doc, 'Sell to Karan through our central procurement desk. Register once for opportunities across the group.', ['Register', 'Upload documents', 'Evaluation', 'Approved vendor list'], ['Company', 'Contact person', 'Country', 'Category|Petroleum products;Equipment & spares;Construction;Logistics services;IT & services;Other', 'Email', 'Company profile (file)|file']],
  aura: ['Aura distributor', I.box, 'Grow with Aura Soya Oil, Avo Palm Oil and Eva Vegetable Oil. We are opening new territories for distributors and wholesalers.', ['Apply', 'Territory review', 'Trial order', 'Distributor agreement'], ['Business name', 'Contact person', 'Country', 'Territory you cover', 'Expected monthly volume (cartons)', 'Warehouse available?|Yes;No']]
};
const fieldHTML = (f, i) => { const [lab, opt] = f.split('|'); const id = 'pf-' + i; if (opt === 'file') return `<label class="full">${lab}<input id="${id}" type="file"></label>`; if (opt) return `<label>${lab}<select id="${id}">${opt.split(';').map(o => `<option>${o}</option>`).join('')}</select></label>`; if (lab === 'Country') return `<label>${lab}<select id="${id}">${COUNTRIES.map(c => `<option>${c.n}</option>`).join('')}</select></label>`; return `<label>${lab}<input id="${id}" ${/Email/.test(lab) ? 'type="email"' : /Phone/.test(lab) ? 'type="tel"' : ''}></label>`; };
const partnerPanel = k => { const p = PARTNER[k]; return `<div class="split" style="align-items:start"><div class="txt"><div class="ic" style="width:64px;height:64px;border-radius:20px;background:rgba(249,186,25,.15);display:grid;place-items:center;color:var(--gold)">${p[1]}</div><h3 class="h-m">${p[0]}</h3><p class="lead">${p[2]}</p><div class="steps" style="margin-top:10px">${p[3].map(s => `<div><b>${s}</b></div>`).join('')}</div></div><form class="form" data-form="${k}">${p[4].map(fieldHTML).join('')}<label class="full">Anything else?<textarea id="pf-msg" rows="3"></textarea></label><div class="full" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><button class="btn b-gold" type="submit" data-mag>Submit application ${ARR}</button><p class="msg" role="status"></p></div></form></div>`; };

const PAGES = {
home: () => `
${hero({ media: vid(V.home, P('home-hero'), true), kicker: 'Energy · Logistics · Agro', title: 'Powering Africa.<br>Building futures.', lead: 'A diversified conglomerate in fuel, logistics, supply chain and edible oils, operating across 9 African nations, with offices in Dubai and India.', i18n: true, ctas: `<a class="btn b-gold" href="#stations" data-mag data-i="find">Find a station</a><a class="btn b-line" href="#partner" data-i="partner">Partner with us</a>`, cls: 'home-hero' })}
<section class="sec" style="padding-bottom:clamp(60px,7vw,100px)"><div class="w">${stats([[11, '', 'countries, from Abidjan to Ahmedabad'], [ST.length, '', 'Karan stations across 6 countries'], [300, '+', 'trucks in our own fleet'], [1800, '+', 'people across the group'], [300, 'M+', 'annual revenue in US dollars', '$']])}</div></section>
<section class="sec" style="padding-top:0"><div class="w"><p class="k" data-up>Who we are</p><p class="mani" data-mani style="margin-top:26px">It started with three colleagues, limited capital and boundless ambition. Today Karan Group <b>fuels</b>, <b>moves</b> and <b>feeds</b> communities across Africa, guided by three words: <b>Speed. Skill. Scale.</b></p></div></section>
${chapters()}
<section class="sec" id="biz"><div class="w">${head('Our businesses', 'Four businesses.<br>One integrated chain.', 'From importing fuel to filling tanks to putting cooking oil on shelves, each business strengthens the next.')}
<div>${BIZ.map((b, i) => `<a class="scard" href="#${b[0]}" data-cur="Explore">${media(b[3], b[1])}<div class="in"><p class="no">0${i + 1} / 04</p><h3 class="h-l">${b[1]}</h3><p class="lead">${b[2]}</p><ul class="chips">${b[4].map(x => `<li>${x}</li>`).join('')}</ul><span class="btn b-gold" style="justify-self:start">Explore ${ARR}</span></div></a>`).join('')}</div></div></section>
<section class="sec tealbg" style="padding-block:clamp(70px,8vw,110px)"><div class="w"><div class="head" style="margin-bottom:34px"><div><p class="k" style="color:#fff">Find a station</p><h2 class="h-l" data-split>${ST.length} stations.<br>Find yours.</h2></div><p class="lead" style="color:#E2F2F2">Across Zambia, Mozambique, DRC, Rwanda, Malawi and Zimbabwe.</p></div>
<form class="finder" id="miniFind" data-up><label><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Country</span><select id="mfC">${countryOpts()}</select></label><label><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Town or area</span><input id="mfQ" placeholder="Town or area, e.g. Ndola"></label><button class="btn b-gold" type="submit">Search ${ARR}</button></form></div></section>
<section class="sec"><div class="w">${head('Karan Global', 'One network.<br>Eleven countries.', 'Strategy and trading from Dubai, back-office support from Ahmedabad, and operations across East, Central, Southern and West Africa. Tap a country to explore.')}${mapBlock()}</div></section>
<section class="sec light"><div class="w">${head('Partner with us', 'Grow with Karan.', 'Five ways to do business with us, each with a named team behind it.', `<a class="btn b-dark" href="#partner" data-mag>All partner routes ${ARR}</a>`)}
<div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))">${Object.entries(PARTNER).map(([k, p]) => `<a class="card" href="#partner" data-tab="${k}" data-tilt><div class="ic">${p[1]}</div><h3>${p[0]}</h3><p>${p[2].split('. ')[0]}.</p><span class="more">Apply →</span></a>`).join('')}</div></div></section>
${marquee(['Speed', 'Skill', 'Scale', 'Integrity', 'Passion', 'Agility'])}
<section class="sec"><div class="w">${head('Why Karan', 'Built to be trusted.', 'Banks, mining houses and motorists choose Karan for the same reasons.')}
<div class="cards">
<article class="card" data-tilt><div class="ic">${I.truck}</div><h3>Our own fleet</h3><p>300+ trucks we own and run. No subcontractors between you and your fuel.</p></article>
<article class="card" data-tilt><div class="ic">${I.pump}</div><h3>Our own stations</h3><p>Designed and built by our in-house team of petroleum-industry engineers.</p></article>
<article class="card" data-tilt><div class="ic">${I.shield}</div><h3>Risk managed</h3><p>Market monitoring, hedging, real-time tracking and a robust compliance framework.</p></article>
<article class="card" data-tilt><div class="ic">${I.heart}</div><h3>Committed locally</h3><p>A share of annual revenue goes to CSR in every country where we operate.</p></article>
</div>
<p class="note" style="margin-top:22px">Certifications and policies (HSE, quality, code of conduct, Speak-Up line) will be listed here.</p></div></section>
<section class="sec" style="padding-top:0"><div class="w">${head('Offers & services', 'More reasons<br>to fill up with Karan.')}
<div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))">
<a class="offer" href="#logistics" data-cur="View">${img('img/attendant2.webp', 'Karan attendant')}<div><span class="tag">Zambia</span><h3>Karan X · Xpress Fuel Delivery</h3><p>Quality-checked fuel delivered to your site. Call +260 573 211 571.</p></div></a>
<a class="offer" href="#agro" data-cur="View">${img('img/aura.webp', 'Aura soya oil')}<div><span class="tag">Karan Agro</span><h3>Aura, Avo &amp; Eva oils</h3><p>Quality cooking oils from our own refineries in Lusaka and Beira.</p></div></a>
<a class="offer" href="#news" data-cur="View">${img('img/station-night.webp', 'Karan station at night')}<div><span class="tag">Coming 2027</span><h3>Fill &amp; Win</h3><p>Fill up at Karan for monthly draws, with a grand draw at our annual event.</p></div></a>
</div><p class="note" style="margin-top:16px">Fill &amp; Win is shown as a sample promotion.</p></div></section>
<section class="sec light"><div class="w">${head('Our films', 'See Karan<br>in motion.', '', `<a class="btn b-dark" href="${YT.journey}" data-mag>Watch on YouTube ${ARR}</a>`)}
<div data-up>${film(V.journeyB, P('journey-b'), 'The Karan Group Journey', 'Powering Africa. Building futures. · 2:27', YT.journey)}</div>
<div class="films">${film(V.aerial, P('batoka-aerial'), 'Batoka fuel station launch', 'Karan Energy · Zambia · 1:54', YT.batoka)}${film(V.sinda, P('sinda'), 'Grand opening in Sinda', 'Karan Energy · Zambia · 1:49', YT.sinda)}</div></div></section>
<section class="sec"><div class="w"><div class="split"><div class="rimg" data-reveal style="aspect-ratio:16/10">${img('img/founders.webp', 'Founders Hardik Sheth, Himanshu Shah and Utsav Agarwal')}</div><div class="txt"><p class="k" data-up>Leadership</p><h2 class="h-l" data-split>The power of three.</h2><p class="lead" data-up>Himanshu Shah, Utsav Agarwal and Hardik Sheth: three colleagues bound by friendship and a yearning for entrepreneurship, who built Karan from the ground up.</p><a class="btn b-line" href="#about" data-mag style="justify-self:start">Meet our founders ${ARR}</a></div></div></div></section>
<section class="sec light"><div class="w">${split('img/csr-kids.webp', 'Sustainability & CSR', 'Our mission goes beyond business.', 'Study With Smile, school meals, a new school with sanitary facilities in Dondo, and community visits like Chikuku Orphanage in Kasama.', ['A share of annual revenue to CSR in every country', 'Nutritious meals for underprivileged children', 'Partnerships with local communities'], false)}<div style="margin-top:28px"><a class="btn b-dark" href="#csr" data-mag>See our impact ${ARR}</a></div></div></section>
<section class="sec"><div class="w">${head('News & updates', 'Growing,<br>station by station.', '', `<a class="btn b-line" href="#news" data-mag>All news ${ARR}</a>`)}${newsCards(NEWS.slice(0, 3))}</div></section>
<section class="sec" style="padding-top:0">${`<div class="w">${head('Careers', 'Talent grows<br>here.', 'From pump attendant to station manager in six months. From 10 trucks to 109. Join us, or share your CV even when there is no vacancy.', `<div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn b-gold" href="#careers" data-mag>Open jobs ${ARR}</a><button class="btn b-line" data-cv>Share your CV</button></div>`)}</div>`}${peopleScroller()}</section>
<div class="mq" aria-label="Group companies" style="border-bottom:0"><div class="logos t">${[...Array(2)].map(() => ['Karan Petroleum', 'Karan Investments', 'Karan Agro Industries', 'Liberty Oil SA', 'ARV Energy', 'Karan Investimentos', 'Karan Logistics'].map(n => `<span>${n}</span>`).join('')).join('')}</div></div>
${cta()}`,

about: () => `
${hero({ media: vid(V.about, P('about'), true), crumb: 'About us', kicker: 'Who we are', title: 'Built from<br>the ground up.', lead: 'A leading diversified conglomerate with a strong presence in Africa’s fuel, logistics, supply chain and edible oil industries.', cls: 'sub-hero' })}
<section class="sec"><div class="w"><p class="mani" data-mani>A shared vision ignited a spark. Three colleagues, bound by friendship and a yearning for entrepreneurship, set out with <b>limited capital</b> and <b>boundless ambition</b>. Today Karan is a dynamic enterprise across <b>11 countries</b>, with more than 1,800 people.</p>
<div style="margin-top:clamp(60px,7vw,100px)">${stats([[ST.length, '', 'fuel stations'], [1800, '+', 'employees'], [300, 'M+', 'annual revenue in US dollars', '$'], [9, '', 'African nations']])}</div></div></section>
<section class="sec light"><div class="w">${head('Our founders', 'The power of three.', 'Three core pillars lead Karan Group, each bringing a different blend of experience and expertise.')}
<div class="fnd">
<article data-up><div class="rimg" data-reveal>${img('img/f-himanshu.webp', 'Himanshu Shah')}</div><p class="role">Founder &amp; Managing Director</p><h3>Mr. Himanshu Shah</h3><p>A visionary who has built businesses across sectors in Zambia and beyond: 45 fuel service stations, more than 1,800 jobs and over $300 million in annual revenue, and he scaled edible oil manufacturing into a formidable player. He is known for perseverance, bold decisions and a focus on growth that benefits communities.</p></article>
<article data-up><div class="rimg" data-reveal>${img('img/f-utsav.webp', 'Utsav Agarwal')}</div><p class="role">Founder &amp; Executive Director</p><h3>Mr. Utsav Agarwal</h3><p>Educated at IIM and NIT, a CFA with a dual MBA from UCL, Belgium, and 14 years in energy and supply chain. He oversees new projects, leads the energy function and travels widely to open new markets and partnerships.</p></article>
<article data-up><div class="rimg" data-reveal>${img('img/f-hardik.webp', 'Hardik Sheth')}</div><p class="role">Founder &amp; Executive Director</p><h3>Mr. Hardik Sheth</h3><p>Over 17 years in energy and logistics. A people-centric leader known for listening and empathy, he drives execution across the group and spearheads its CSR and philanthropic projects.</p></article>
</div>
<div class="rimg" data-reveal style="aspect-ratio:21/9;margin-top:40px">${img('img/founders.webp', 'The three founders of Karan Group together')}</div></div></section>
${sss('Speed. Skill. Scale.', '<b>Efficiency is paramount.</b> Rapid decision-making, swift project execution and responsive customer service.', '<b>Hard work, powered by smart work.</b> Technology, innovation and an unwavering commitment to safety.', '<b>Built to grow.</b> From a single team to 9 African nations, with 1,000 trucks planned by 2027.')}
<section class="sec light"><div class="w">${head('Our journey', 'Milestones.')}
<div class="tl" data-tl><span class="fill"></span>
${[['2020', 'Where it began', 'Three colleagues start Karan. Logistics operations begin in Zambia with a fleet of 10 trucks.'], ['2021', 'Into new markets', 'Teams in the DRC and Mozambique. Our DRC sales head becomes country CEO within the same year.'], ['2022', 'Growing our own', 'Rwanda stations expand; pump attendants become station managers within months.'], ['2023', 'Leaders from within', 'Mozambique gets a Managing Director promoted from our own ranks.'], ['2024', 'Scale', 'The Zambia fleet reaches 109 trucks; logistics now led continent-wide; a new Cluster CEO for Growth.'], ['2026', 'Still expanding', 'New stations in Mufulira, Batoka and Sinda; our 6th Annual Event; Fueling Africa targets 250 million litres a year.'], ['2027', 'Next', 'A fleet of 1,000 trucks.']].map(t => `<article data-up><span class="yr">${t[0]}</span><div><h3>${t[1]}</h3><p>${t[2]}</p></div></article>`).join('')}
</div><p class="note" style="margin-top:20px">Milestones drawn from company stories on karan.ae; dates to be confirmed by the MD Office.</p></div></section>
<section class="sec"><div class="w">${head('Leadership team', 'Leaders across Africa.')}
<div class="cards">${[['Sanil Asrani', 'Cluster CEO, Growth', 'img/p-sanil.webp'], ['Nisarg Shah', 'Africa Logistics Head', 'img/p-nisarg.webp'], ['Mehul Sheth', 'Managing Director, Mozambique', 'img/p-mehul.webp'], ['Shaswat Karki', 'CEO, Rwanda', 'img/p-shaswat.webp']].map(p => `<article class="card" style="padding:0;overflow:hidden" data-up><div class="rimg" style="border-radius:0;aspect-ratio:1">${img(p[2], p[0])}</div><div style="padding:20px;display:grid;gap:4px"><h3>${p[0]}</h3><p>${p[1]}</p></div></article>`).join('')}
<article class="card" data-up><div class="ic">${I.people}</div><h3>Tarang Modhia</h3><p>CEO, Ivory Coast</p></article></div></div></section>
<section class="sec" style="padding-top:0"><div class="w">${split('img/opening-b.webp', 'Driven by a higher purpose', 'Empowering Africa.', 'From the outset Karan has been more than a business. Our founding ethos is a commitment to empowering Africa.', ['Building entrepreneurs: innovation and self-reliance', 'Uplifting Africa: jobs and local talent', 'Sustainable development and social upliftment'], true)}</div></section>
${marquee(['Integrity', 'Passion', 'Agility', 'Partnership'])}
<section class="sec"><div class="w">${head('Our core values', 'What we stand for.')}
<div class="cards">${[[I.shield, 'Integrity', 'Trust through transparency, from fuel importation to edible oil trading.'], [I.heart, 'Passion', 'Dedication to Africa’s growth drives our portfolio and expansion.'], [I.bolt, 'Agility', 'We adapt swiftly and tailor services to each region’s needs.'], [I.people, 'Customer & partner centricity', 'Relationships that benefit both sides, from motorists to large partners.'], [I.grow, 'A greater practice', 'We keep raising standards with technology and sustainable practice.']].map(c => `<article class="card" data-tilt><div class="ic">${c[0]}</div><h3>${c[1]}</h3><p>${c[2]}</p></article>`).join('')}</div></div></section>
<section class="sec light"><div class="w">${head('Group companies', 'One group, many names.')}
<div class="offices">${[['Zambia', 'Karan Petroleum Zambia Ltd', 'Retail & bulk fuel'], ['Zambia', 'Karan Investments Zambia Limited', 'Group investments'], ['Zambia', 'Karan Agro Industries Limited', 'Edible oil refinery, Lusaka'], ['Mozambique', 'Karan Investimentos LDA', 'Fuel retail & trading'], ['Mozambique', 'Karan Agro LDA', 'Edible oil refinery, Beira'], ['DRC', 'ARV Energy SARL', 'Fuel retail & bulk'], ['DRC', 'Karan Investment SARL', 'Fuel retail'], ['Rwanda', 'Karan Petroleum Rwanda Limited', 'Fuel retail'], ['Tanzania', 'Karan Petroleum Limited', 'Importation'], ['Gabon', 'Karan Investments Gabon SARL', 'Importation'], ['UAE', 'ARV Energy FZ LLC', 'Strategic head office'], ['South Africa', 'Liberty Oil SA', 'Group company']].map(o => `<article class="off"><p class="cty"><span>${o[0]}</span></p><h3>${o[1]}</h3><p>${o[2]}</p></article>`).join('')}</div></div></section>
${cta()}`,

energy: () => `
${hero({ media: vid(V.energy, P('energy'), true), crumb: 'Business / Karan Energy', kicker: '01 · Karan Energy', title: 'Energy that keeps<br>Africa moving.', caps: ['An international fuel importer.', 'One of Africa’s leading energy companies.', 'Retail and bulk solutions for every sector.'], ctas: `<a class="btn b-gold" href="#partner" data-tab="bulk" data-mag>Get a bulk quote ${ARR}</a><a class="btn b-line" href="#stations">Find a station</a>` })}
<section class="sec"><div class="w">${stats([[ST.length, '', 'Karan Petroleum stations, urban and rural'], [9, '', 'African countries served by our imports'], [4, '', 'industries served by bulk supply']])}</div></section>
${sss('Karan Energy, the Karan way.', 'Bulk orders quoted the same day and delivered direct to site or ready for depot pickup.', 'Stations designed and built by our in-house team of petroleum-industry engineers.', `${ST.length} stations in 6 countries, with imports serving 9 African nations.`)}
<section class="sec" style="padding-top:0"><div class="w" style="display:grid;gap:clamp(90px,11vw,150px)">
${split(V.serve, 'Retail operations', 'Stations we design, build and own.', 'The Karan Petroleum brand serves motorists in urban and rural areas, with modern facilities, digital payments and trained teams.', ['Urban and rural locations across six countries', 'Modern facilities and digital payments', 'Fast, friendly service'], false)}
${split('img/tanks.webp', 'Bulk sales operations', 'Large volumes, delivered where you work.', 'Large-volume fuel supply for businesses with significant consumption, by direct delivery or depot pickup.', ['Mining', 'Agriculture', 'Transport', 'Manufacturing'], true)}
${split('img/hero-ship.webp', 'Fuel importation', 'Refined products, imported at scale.', 'A leading importer of refined petroleum products for Zambia, Mozambique, DRC, Tanzania, Rwanda, Malawi, Ivory Coast, Gabon and Zimbabwe, with flexible storage to match.', ['Modular skid tanks', 'On-site storage facilities', 'Energy security for businesses'], false)}
</div></section>
<section class="sec light"><div class="w">${head('Station openings', 'Every opening is a<br>community event.')}
${film(V.crowd, P('batoka-crowd'), 'Batoka fuel station launch', 'Watch the full film · 1:54', YT.batoka)}
<div class="films">${film(V.sinda, P('sinda'), 'Grand opening in Sinda', 'Watch the full film · 1:49', YT.sinda)}${film('', 'img/muf-3.webp', 'Mufulira, Zambia', 'Our newest station · March 2026', '#news')}</div></div></section>
<section class="sec" style="padding-bottom:40px"><div class="w">${head('On the forecourt', 'Our stations.', '', `<a class="btn b-line" href="#stations" data-mag>Find a station ${ARR}</a>`)}</div>
<div class="hs" data-hs><div class="trk">${[['img/station-night.webp', 'Night service', 'Open, lit and ready'], ['img/station-render.webp', 'Station design', 'Built by our in-house engineers'], ['img/attendant.webp', 'Service with a smile', 'Trained forecourt teams'], ['img/muf-2.webp', 'Mufulira team', 'Opening day, March 2026'], ['img/station-day.webp', 'Karan Petroleum', 'Modern facilities'], ['img/opening-a.webp', 'Ribbon cutting', 'Every station is a celebration']].map(x => `<article class="it"><div class="rimg">${img(x[0], x[1])}</div><h3>${x[1]}</h3><p>${x[2]}</p></article>`).join('')}</div></div></section>
${cta('Fuel your<br><em>operations.</em>', 'Get a bulk quote', '#partner')}`,

logistics: () => `
${hero({ media: vid(V.logistics, P('logistics'), true), crumb: 'Business / Karan Logistics', kicker: '02 · Karan Logistics', title: 'Across borders.<br>On time.', caps: ['Our own specialised fleet.', 'From importation to delivery.', 'To major cities and remote sites.'], ctas: `<a class="btn b-gold" href="#contact" data-mag>Request logistics ${ARR}</a>` })}
<section class="sec"><div class="w"><div class="split"><div class="txt"><p class="k" data-up>Our fleet</p><h2 class="h-l" data-split>300 trucks today.<br>1,000 by 2027.</h2><p class="lead" data-up>A strategic mix of fuel tankers, side tippers and flat decks, sized for every logistics and transport need.</p></div>
<div style="display:grid;gap:26px" data-up><div><div style="display:flex;justify-content:space-between;margin-bottom:10px"><span class="note">Today</span><b>300+ trucks</b></div><div style="height:22px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden"><div data-bar style="width:30%;height:100%;border-radius:999px;background:var(--gold)"></div></div></div>
<div><div style="display:flex;justify-content:space-between;margin-bottom:10px"><span class="note">2027 target</span><b>1,000 trucks</b></div><div style="height:22px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden"><div data-bar style="width:100%;height:100%;border-radius:999px;background:repeating-linear-gradient(45deg,var(--teal) 0 12px,#2BA3A8 12px 24px)"></div></div></div>
<div style="display:flex;gap:10px;flex-wrap:wrap">${['Fuel tankers', 'Side tippers', 'Flat decks'].map(x => `<span class="chip">${x}</span>`).join('')}</div></div></div></div></section>
${sss('Karan Logistics, the Karan way.', 'Karan X brings quality-checked fuel to your site, so your equipment never waits.', 'Clearing and forwarding, warehousing and transport planned in-house.', 'From 10 trucks in 2020 to 300+ today, and 1,000 by 2027.')}
<section class="sec" style="padding-top:0"><div class="w"><div class="rimg" data-reveal style="aspect-ratio:21/9">${img('img/fleet-row.webp', 'Karan tanker fleet lined up')}</div></div></section>
<section class="sec light"><div class="w">${head('What we do', 'Three ways we<br>move your fuel.')}
<div class="cards">
<article class="card" data-tilt><div class="ic">${I.truck}</div><h3>Fuel on Wheels</h3><p>Mobile Fuel@Doorsteps in Zambia delivers fuel to your location, so vehicles and equipment refuel without visiting a station.</p></article>
<article class="card" data-tilt><div class="ic">${I.route}</div><h3>360° supply chain &amp; logistics</h3><p>300+ tankers, side tippers and flat decks meeting every logistics and transport requirement.</p></article>
<article class="card" data-tilt><div class="ic">${I.globe}</div><h3>Integrated supply chain</h3><p>Planning, clearing and forwarding, and advanced warehousing and transport, end to end.</p></article>
</div></div></section>
<section class="sec tealbg"><div class="w"><div class="split"><div class="txt"><p class="k" style="color:#fff" data-up>Karan X · Xpress Fuel Delivery · Zambia</p><h2 class="h-l" data-split>Stop chasing fuel. Start running your business.</h2><p class="lead" style="color:#E2F2F2" data-up>Quality-checked fuel delivered to your site, every time. Your equipment keeps working, your team stays focused, your operations keep moving.</p><a class="btn b-gold" href="tel:+260573211571" data-mag style="justify-self:start">Call +260 573 211 571</a></div><div class="rimg" data-reveal style="aspect-ratio:1">${img('img/attendant2.webp', 'Karan attendant refuelling')}</div></div></div></section>
<section class="sec"><div class="w">${head('The chain', 'From port to pump,<br>in five moves.')}
<ol class="ticks" style="list-style:none" data-up>${['Supply chain planning', 'Clearing and forwarding at the border', 'Warehousing and storage', 'Cross-border transport on our own trucks', 'Delivery to stations, depots or your doorstep'].map((x, i) => `<li style="font-size:clamp(22px,2.4vw,34px)"><b>0${i + 1}</b>${x}</li>`).join('')}</ol></div></section>
<section class="sec light"><div class="w">${split('img/p-anita.webp', 'Success story', 'From 10 trucks to 109.', 'Anita Tembo joined Karan in Zambia in 2020 managing 10 trucks. In four years, the fleet under her leadership grew to 109.', null, true)}</div></section>
${cta('Move fuel<br><em>with us.</em>', 'Request a logistics plan')}`,

agro: () => `
${hero({ media: vid(V.agro, P('agro'), true), crumb: 'Business / Karan Agro', kicker: '03 · Karan Agro', title: 'Quality oil for<br>every kitchen.', caps: ['One of Africa’s leading edible oil companies.', 'Refineries in Zambia and Mozambique.', 'Aura · Avo · Eva.'], ctas: `<a class="btn b-gold" href="#partner" data-tab="aura" data-mag>Become an Aura distributor ${ARR}</a>` })}
<section class="sec"><div class="w">${stats([[150, 't', 'daily production capacity in Zambia'], [30, ' acres', 'refinery site in Lusaka'], [10, ' acres', 'refinery in Beira, Mozambique'], [3, '', 'consumer brands']])}</div></section>
${sss('Karan Agro, the Karan way.', 'In-house bottles from our own injection and blow moulding mean faster supply to shelves.', 'Cutting-edge refining technology and a lab-led commitment to quality.', 'Two refineries in two countries, with more products and a soap factory planned.')}
${marquee(['Aura', 'Avo', 'Eva'])}
<section class="sec"><div class="w">${head('Product portfolio', 'Three brands.<br>One promise.', 'A diverse range of edible oils, with more products planned as consumer needs evolve.')}
<div class="cards">${[['Aura Soya Oil', 'Our soya oil in bottles and family-size buckets.', 'img/aura.webp'], ['Avo Palm Oil', 'Palm oil for everyday cooking.', 'img/warehouse.webp'], ['Eva Vegetable Oil', 'Versatile vegetable oil for homes and food businesses.', 'img/refinery-a.webp']].map(b => `<article class="card" data-tilt style="padding:0;overflow:hidden"><div class="rimg" style="border-radius:0;aspect-ratio:4/3">${img(b[2], b[0])}</div><div style="padding:24px;display:grid;gap:8px"><h3>${b[0]}</h3><p>${b[1]}</p><a class="more" href="#partner" data-tab="aura">Where to buy · become a distributor →</a></div></article>`).join('')}</div></div></section>
<section class="sec light"><div class="w" style="display:grid;gap:clamp(90px,11vw,150px)">
${split('img/beira.webp', 'Operations in Mozambique', 'The first central refinery in central Mozambique.', 'Our Beira facility produces a variety of oils, bringing healthy competition, more affordable choices and wider availability.', ['Soya oil', 'Groundnut oil', 'Sunflower oil', 'Palm oil'], false)}
${split('img/refinery-b.webp', 'Operations in Zambia', 'Cutting-edge technology in Lusaka.', 'With 150 tonnes a day of capacity and in-house injection and blow moulding for our own bottles, we keep strict quality control and competitive prices.', ['150 tonnes daily capacity', 'In-house plastic packaging', 'A soap factory planned to use by-products'], true)}
</div></section>
<section class="sec"><div class="w">${head('Inside the refinery', 'Precision at<br>every stage.')}${gallery([['img/refinery-a.webp', 'Filter press'], ['img/refinery-b.webp', 'Control panel'], ['img/refinery-d.webp', 'Processing equipment'], ['img/aura.webp', 'Aura soya oil'], ['img/warehouse.webp', 'Finished goods warehouse'], ['img/beira.webp', 'Beira refinery']])}</div></section>
${cta('Stock<br><em>Karan oils.</em>', 'Become a distributor', '#partner')}`,

'fueling-africa': () => `
${hero({ media: img('img/tanker-sunset.webp', '', true), crumb: 'Business / Fueling Africa', kicker: '04 · Fueling Africa', title: 'Energy access<br>for growth.', caps: ['Midstream distribution.', 'Reliable, cost-effective, secure.', 'From strategic loading points across Africa.'], ctas: `<a class="btn b-gold" href="#partner" data-tab="bulk" data-mag>Partner with us ${ARR}</a>` })}
<section class="sec"><div class="w"><p class="k" data-up>Our ambition</p><div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px 32px;margin-top:20px"><span style="font-size:clamp(90px,17vw,280px);font-weight:600;letter-spacing:-.06em;line-height:.8"><span data-count="250">250</span><span style="color:var(--gold)">M</span></span><p class="lead" data-up>litres of fuel a year: the volume we are building towards with new loading points, technology and wider reach.</p></div></div></section>
${sss('Fueling Africa, the Karan way.', 'Real-time tracking and performance monitoring for uninterrupted supply.', 'Market monitoring and hedging strategies keep fuel prices stable.', 'Loading points in three countries today, with Namibia and Botswana next.')}
<section class="sec light"><div class="w">${head('What we do', 'Fuel, without the<br>usual frustrations.', 'Inconsistent suppliers, unreliable transit partners and logistical inefficiencies hold businesses back. We fix that.')}
<div class="cards">${[[I.drop, 'Fuel distribution', 'Secure, flexible supply from key strategic hubs.'], [I.route, 'Logistics management', 'Road and rail movement that optimises cost and efficiency.'], [I.shield, 'Risk management', 'Protection from market volatility, fraud and operational risk.'], [I.grow, 'Scalable operations', 'Infrastructure that expands with your demand.']].map(c => `<article class="card" data-tilt><div class="ic">${c[0]}</div><h3>${c[1]}</h3><p>${c[2]}</p></article>`).join('')}</div></div></section>
<section class="sec"><div class="w">${head('Strategic network', 'Loading points to<br>service regions.')}
<div class="cards"><article class="card"><p class="k">Active loading points</p><h3>Mozambique · Tanzania · Zimbabwe</h3></article><article class="card"><p class="k">Expansion</p><h3>Namibia · Botswana</h3></article><article class="card"><p class="k">Service regions</p><h3>DRC · Zambia · Zimbabwe · Rwanda · Malawi</h3></article></div>
<div style="margin-top:50px">${mapBlock()}</div></div></section>
<section class="sec" style="padding-top:0"><div class="w"><div class="split rev"><div class="rimg" data-reveal style="aspect-ratio:4/5">${img('img/rail.webp', 'Rail freight at sunset')}</div><div class="txt"><p class="k" data-up>Why businesses choose us</p><h2 class="h-l" data-split>Trust, built on supply that arrives.</h2><ul class="ticks" data-up><li><b>01</b>Availability and reliability through strong supplier relationships</li><li><b>02</b>Transparent dealing in a market often plagued by fraud</li><li><b>03</b>Optimised road and rail distribution, even to remote areas</li><li><b>04</b>A robust compliance framework</li></ul></div></div></div></section>
${cta('Secure your<br><em>supply.</em>', 'Become a partner', '#partner')}`,

stations: () => `
${hero({ media: img('img/station-night.webp', '', true), crumb: 'Find a station', kicker: 'Karan Petroleum', title: 'Find your<br>nearest Karan.', lead: `${ST.length} stations across Zambia, Mozambique, DRC, Rwanda, Malawi and Zimbabwe.`, cls: 'sub-hero' })}
<section class="sec"><div class="w">
<form class="finder" id="bigFind" style="margin-bottom:30px"><label><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Country</span><select id="sfC">${countryOpts()}</select></label><label><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Town or area</span><input id="sfQ" placeholder="Search town or area"></label><button class="btn b-gold" type="submit">Search ${ARR}</button></form>
<div class="split" style="align-items:start;grid-template-columns:minmax(0,.7fr) minmax(0,1.6fr)"><div style="display:grid;gap:18px;position:sticky;top:150px"><p class="k">Stations by country</p><div class="bars">${[...new Set(ST.map(s => s[0]))].map(c => `<button class="bar" data-sc="${c}" style="text-align:left"><span>${c}</span><div><i data-w="${COUNT(c) / 20 * 100}" style="width:${COUNT(c) / 20 * 100}%"></i></div><b>${COUNT(c)}</b></button>`).join('')}</div><p class="note" id="stCount" role="status"></p><p class="note">Directions open Google Maps. Station phone numbers show the country line until each station’s number is confirmed.</p></div>
<div class="stl" id="stl"></div></div></div></section>
${cta('Want to run a<br><em>Karan station?</em>', 'Become a dealer', '#partner')}`,

global: () => `
${hero({ media: img('img/hero-ship.webp', '', true), crumb: 'Karan Global', kicker: 'Our footprint', title: 'One group.<br>Eleven countries.', lead: 'Strategic head office in Dubai, back-office support in Ahmedabad, and operations across 9 African nations.', cls: 'sub-hero' })}
<section class="sec"><div class="w">${mapBlock()}</div></section>
<section class="sec light"><div class="w">${head('Country pages', 'Explore by country.')}
<div class="cards">${COUNTRIES.map(c => `<a class="card" href="#country-${slug(c.n)}" data-tilt><div style="display:flex;justify-content:space-between;align-items:center"><img src="img/flag-${c.f}.webp" alt="" style="width:48px;height:29px;border-radius:4px;object-fit:cover"><span class="note">${COUNT(c.n) ? COUNT(c.n) + (COUNT(c.n) > 1 ? ' stations' : ' station') : c.n === 'UAE' ? 'Head office' : c.n === 'India' ? 'Back office' : 'Office'}</span></div><h3>${c.n === 'UAE' ? 'UAE · Dubai' : c.n === 'India' ? 'India · Ahmedabad' : c.n}</h3><p>${c.role}</p><span class="more">Explore →</span></a>`).join('')}</div></div></section>
<section class="sec"><div class="w">${head('Office directory', 'Find us.', '', '<p class="note" id="offCount"></p>')}
<div class="flt" id="offFlt" role="group" aria-label="Filter by country">${['All', ...new Set(OFFICES.map(o => o[0]))].map((x, i) => `<button aria-pressed="${i === 0}" data-c="${x}">${x}</button>`).join('')}</div>
<div class="offices" id="offices"></div></div></section>
${cta()}`,

partner: () => `
${hero({ media: img('img/opening-a.webp', '', true), crumb: 'Partner with us', kicker: 'Grow with Karan', title: 'Partner<br>with Karan.', lead: 'Dealers, landowners, bulk buyers, suppliers and distributors: every enquiry goes straight to a named team.', cls: 'sub-hero' })}
<section class="sec"><div class="w">
<div class="tabs" role="tablist" id="ptabs">${Object.entries(PARTNER).map(([k, p], i) => `<button role="tab" aria-selected="${i === 0}" data-p="${k}">${p[0]}</button>`).join('')}</div>
<div id="ppanel">${partnerPanel('dealer')}</div></div></section>
<section class="sec light"><div class="w">${head('How it works', 'Every enquiry,<br>owned.')}
<div class="cards">${[['Bulk & fleet', 'Bulk Sales team in your country', 'Same day'], ['Dealer or franchise', 'MD Office and Retail Head', '3 working days'], ['Host a station', 'Projects team', '5 working days'], ['Supplier', 'Central procurement desk', '5 working days'], ['Aura distributor', 'Agro Sales', '3 working days']].map(r => `<article class="card"><h3>${r[0]}</h3><p>Goes to: ${r[1]}</p><p class="more">Reply target: ${r[2]}</p></article>`).join('')}</div></div></section>
${cta('Let’s build<br><em>together.</em>', 'Talk to the MD Office')}`,

careers: () => `
${hero({ media: img('img/attendant2.webp', '', true), crumb: 'Careers', kicker: 'Life at Karan', title: 'Grow at<br>Karan speed.', lead: 'Join a dynamic, fast-growing group where talent is recognised and promoted from within.', ctas: `<button class="btn b-gold" data-scroll="#roles" data-mag>See open jobs ${ARR}</button><button class="btn b-line" data-cv>Share your CV</button>` })}
${sss('Careers, the Karan way.', 'Pump attendant to station manager in six months. Sales Head to country CEO in one year.', 'We invest in learning: one of our HR team completed a law degree while working and was promoted.', 'Roles across 11 countries in retail, logistics, agro processing, construction and finance.')}
<section class="sec" style="padding-top:0"><div class="w">${head('Why Karan', 'More than a job.')}
<div class="cards">${[[I.globe, 'A dynamic global leader', 'Opportunities for career growth and professional development.'], [I.heart, 'Something bigger', 'A mission beyond profit: empowering Africa.'], [I.bolt, 'A culture of innovation', 'Collaboration where new ideas are encouraged and rewarded.'], [I.people, 'Wellbeing & balance', 'Competitive pay, comprehensive benefits and flexible arrangements.']].map(c => `<article class="card" data-tilt><div class="ic">${c[0]}</div><h3>${c[1]}</h3><p>${c[2]}</p></article>`).join('')}</div></div></section>
<section class="sec" style="padding-top:0"><div class="w">${head('Success stories', 'They started here.<br>Look at them now.')}</div>${peopleScroller()}</section>
<section class="sec light" id="roles"><div class="w">${head('Open jobs', 'Find your place.', '', '<p class="note" id="jobCount"></p>')}
<div class="flt" id="jobFlt" role="group" aria-label="Filter by location">${['All', ...new Set(JOBS.map(j => j[1]))].map((x, i) => `<button aria-pressed="${i === 0}" data-loc="${x}">${x}</button>`).join('')}</div>
<div class="jobs" id="jobs"></div></div></section>
<section class="sec goldbg"><div class="w"><div class="split" style="align-items:start"><div class="txt"><p class="k">Talent pool</p><h2 class="h-l" data-split>No vacancy?<br>Share your CV.</h2><p class="lead">Tell us where you want to work and what you do best. We will contact you when the right role opens, including graduate and internship intakes.</p></div>
<form class="form" data-form="cv" style="color:var(--ink)"><label>Full name<input id="cv-n" autocomplete="name"></label><label>Email<input id="cv-e" type="email" autocomplete="email"></label><label>Country<select id="cv-c">${COUNTRIES.map(c => `<option>${c.n}</option>`).join('')}</select></label><label>Function<select id="cv-f"><option>Retail</option><option>Logistics &amp; supply chain</option><option>Agro &amp; manufacturing</option><option>Sales &amp; marketing</option><option>Accounts &amp; finance</option><option>Construction</option><option>Graduate / intern</option></select></label><label class="full">CV (PDF or Word)<input id="cv-file" type="file" accept=".pdf,.doc,.docx"></label><label class="full" style="display:flex;gap:10px;align-items:center"><input id="cv-ok" type="checkbox" style="width:auto">I agree that Karan may keep my CV for future roles.</label><div class="full" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><button class="btn b-dark" type="submit">Submit my CV ${ARR}</button><p class="msg" role="status" style="color:var(--ink)"></p></div></form></div></div></section>
${cta('Build your<br><em>future.</em>', 'Talk to HR')}`,

csr: () => `
${hero({ media: img('img/csr-kids.webp', '', true), crumb: 'Sustainability & CSR', kicker: 'Corporate social responsibility', title: 'Empowering the<br>next generation.', lead: 'Our programmes address critical needs in the communities we serve, with a focus on education and child welfare.', cls: 'sub-hero' })}
<section class="sec"><div class="w"><p class="mani" data-mani>By investing in young minds we can foster <b>long-term, sustainable change.</b> That is why we dedicate a percentage of our annual revenue to CSR in every country we operate in.</p></div></section>
${sss('CSR, the Karan way.', 'Our teams show up in person, from school meal days to orphanage visits.', 'Programmes designed with local schools, communities and organisations.', 'Commitments in every country where we operate.')}
<section class="sec light"><div class="w" style="display:grid;gap:clamp(90px,11vw,150px)">
${split('img/school-01.webp', 'Study With Smile', 'Learning, with a full stomach.', 'Our flagship campaign provides nutritious meals to underprivileged children and expands access to quality education.', ['School meals programmes', 'Learning essentials for students', 'Partnerships with local schools'], false)}
${split('img/csr-school.webp', 'Dondo, Mozambique', 'A new school, built with the community.', 'We are building a school with sanitary facilities for underprivileged children in Dondo.', null, true)}
${split('img/csr-kids2.webp', 'Kasama, Zambia', 'Chikuku Orphanage.', 'Our team shared learning essentials, comfort and mealie meal with the children. Their smiles reminded us that even a small gesture can make a big difference.', null, false)}
</div></section>
<section class="sec"><div class="w">${head('Gallery', 'Moments that<br>matter.')}${gallery([['img/csr-meal.webp', 'Meal programme'], ['img/csr-kids.webp', 'Students celebrating'], ['img/csr-school.webp', 'School building'], ['img/csr-meal2.webp', 'Karan volunteers with students'], ['img/school-05.webp', 'Classroom'], ['img/csr-j.webp', 'Lunch with the children'], ['img/csr-k.webp', 'Food donation'], ['img/school-01.webp', 'School community'], ['img/csr-kids2.webp', 'Children with gifts']])}</div></section>
${cta('Grow<br><em>together.</em>', 'Partner on CSR')}`,

news: () => `
${hero({ media: img('img/muf-1.webp', '', true), crumb: 'News & media', kicker: 'Latest', title: 'Expanding our<br>footprint.', lead: 'Our newest station opened in Mufulira, Zambia, with quality fuel, modern facilities and digital payments.', cls: 'sub-hero' })}
<section class="sec"><div class="w"><div class="split"><div class="txt"><p class="k" data-up>18 March 2026 · Zambia</p><h2 class="h-l" data-split>Thank you, Mufulira.</h2><p class="lead" data-up>More than a filling station: we created new jobs for local residents and committed to supporting Mufulira’s economic growth.</p><ul class="ticks" data-up><li><b>01</b>Quality fuel you can trust</li><li><b>02</b>Modern facilities and digital payments</li><li><b>03</b>Fast, friendly service from our trained team</li></ul></div><div class="rimg" data-reveal style="aspect-ratio:3/4">${img('img/muf-4.webp', 'Mufulira station signage')}</div></div></div></section>
<section class="sec light"><div class="w">${head('More stories', 'From across<br>the group.')}${newsCards(NEWS.slice(1))}</div></section>
<section class="sec"><div class="w">${head('Films', 'Watch.')}<div class="films" style="margin-top:0">${film(V.journeyB, P('journey-b'), 'The Karan Group Journey', '2:27', YT.journey)}${film(V.crowd, P('batoka-crowd'), 'Batoka station launch', '1:54', YT.batoka)}</div></div></section>
<section class="sec" style="padding-top:0"><div class="w"><div class="card" style="grid-template-columns:minmax(0,1fr) auto;align-items:center"><div style="display:grid;gap:8px"><h3>Media kit</h3><p>Logos, company profile, fact sheet and media contact, on request from the MD Office.</p></div><a class="btn b-gold" href="#contact">Request media kit</a></div></div></section>
${cta()}`,

contact: () => `
${hero({ media: img('img/station-dusk.webp', '', true), crumb: 'Contact', kicker: 'Get in touch', title: 'Let’s talk.', lead: 'Tell us what you need and your enquiry goes straight to the right team.', cls: 'sub-hero' })}
<section class="sec"><div class="w"><div class="split" style="align-items:start">
<div class="txt"><p class="k" data-up>Strategic head office</p><h2 class="h-m" data-split>Dubai, UAE</h2><p class="lead" data-up>ARV Energy FZ LLC, DMCC 3006, Mazaya Business Avenue BB II, Jumeirah Lake Towers, Dubai</p>
<a href="tel:+97144207888" style="font-size:clamp(30px,3vw,44px);font-weight:500" data-up>+971 4420 7888</a>
<p class="k" style="margin-top:24px" data-up>Zambia office</p><p class="lead" data-up>P.O. Box 34360, Plot No. 20429C, Mass Media, Lusaka</p>
<p class="k" style="margin-top:24px" data-up>Karan X fuel delivery, Zambia</p><a href="tel:+260573211571" style="font-size:28px;font-weight:500" data-up>+260 573 211 571</a>
<p class="k" style="margin-top:24px" data-up>Speak-Up line</p><p class="note" data-up>A confidential channel for concerns about conduct. Details to be published.</p></div>
<form class="form" data-form="contact" data-up>
<label>Full name<input id="f-name" autocomplete="name"></label>
<label>Company<input id="f-co" autocomplete="organization"></label>
<label>Email<input id="f-mail" type="email" autocomplete="email"></label>
<label>Phone<input id="f-tel" type="tel" autocomplete="tel"></label>
<label>Country<select id="f-c">${COUNTRIES.map(c => `<option>${c.n}</option>`).join('')}</select></label>
<label>Enquiry type<select id="f-topic"><option>Bulk fuel</option><option>Retail &amp; stations</option><option>Logistics</option><option>Agro &amp; Aura</option><option>Supplier</option><option>Careers</option><option>Media</option><option>Complaint</option></select></label>
<label class="full">Message<textarea id="f-msg" rows="4"></textarea></label>
<div class="full" style="display:flex;flex-wrap:wrap;gap:16px;align-items:center"><button class="btn b-gold" type="submit" data-mag>Send enquiry ${ARR}</button><p class="msg" role="status"></p></div>
</form></div></div></section>
<section class="sec" style="padding-top:0"><div class="w">${head('Offices', 'Across 11 countries.')}<div class="offices">${officesHTML(OFFICES)}</div></div></section>`
};
/* country pages */
COUNTRIES.forEach(c => {
  PAGES['country-' + slug(c.n)] = () => {
    const sts = ST.filter(s => s[0] === c.n), offs = OFFICES.filter(o => o[0] === c.n), title = c.n === 'UAE' ? 'Dubai,<br>UAE.' : c.n === 'India' ? 'Ahmedabad,<br>India.' : `Karan in<br>${c.n}.`;
    return `${hero({ media: img(c.img, '', true), crumb: `<a href="#global">Karan Global</a> / ${c.n}`, kicker: c.n === 'UAE' ? 'Strategic head office' : c.n === 'India' ? 'Back-office support' : 'Country page', title, lead: c.role, cls: 'sub-hero', ctas: `<a class="btn b-gold" href="#contact" data-mag>Contact the ${c.n} team ${ARR}</a>` })}
<section class="sec"><div class="w"><div class="split" style="align-items:start"><div class="txt"><div style="display:flex;gap:14px;align-items:center"><img src="img/flag-${c.f}.webp" alt="" style="width:64px;height:38px;border-radius:6px;object-fit:cover"><p class="k" style="margin:0">Our businesses in ${c.n}</p></div><ul class="ticks">${c.biz.map((b, i) => `<li><b>0${i + 1}</b>${b}</li>`).join('')}</ul><p class="note">Languages: ${c.lang}</p></div>
<div>${stats([[sts.length || offs.length, '', sts.length ? 'Karan stations' : 'office' + (offs.length > 1 ? 's' : '')], ...(c.n === 'Zambia' ? [[150, 't', 'daily edible oil capacity']] : c.n === 'Mozambique' ? [[10, ' acres', 'Beira refinery']] : [])])}</div></div></div></section>
${sts.length ? `<section class="sec light"><div class="w">${head('Stations', `${sts.length} stations in ${c.n}.`, '', `<a class="btn b-dark" href="#stations" data-sc="${c.n}" data-mag>Open station finder ${ARR}</a>`)}<div class="stl">${sts.map(stationCard).join('')}</div></div></section>` : ''}
<section class="sec"><div class="w">${head('Contact', `Our ${c.n === 'UAE' ? 'Dubai' : c.n === 'India' ? 'Ahmedabad' : c.n} office${offs.length > 1 ? 's' : ''}.`)}<div class="offices">${officesHTML(offs)}</div></div></section>
${cta()}`;
  };
});
const TITLES = { home: 'Karan Group', about: 'About us', energy: 'Karan Energy', logistics: 'Karan Logistics', agro: 'Karan Agro', 'fueling-africa': 'Fueling Africa', stations: 'Find a station', global: 'Karan Global', partner: 'Partner with us', careers: 'Careers', csr: 'CSR', news: 'News & media', contact: 'Contact' };
COUNTRIES.forEach(c => TITLES['country-' + slug(c.n)] = c.n);

/* ---------- dynamic lists ---------- */
let stF = { c: 'All', q: '' };
const renderStations = () => {
  const q = stF.q.trim().toLowerCase();
  const list = ST.filter(s => (stF.c === 'All' || s[0] === stF.c) && (!q || (s[1] + ' ' + s[2]).toLowerCase().includes(q)));
  $('#stl').innerHTML = list.length ? list.map(stationCard).join('') : `<p class="lead">No station matches “${esc(stF.q)}”. Try another town, or <a href="#contact" style="color:var(--gold)">ask our team</a>.</p>`;
  $('#stCount').textContent = `Showing ${list.length} of ${ST.length} stations`;
  $('#sfC').value = stF.c; $('#sfQ').value = stF.q;
  if (MOTION) G.from($$('#stl .st'), { y: 30, opacity: 0, duration: .6, stagger: .02, ease: 'expo.out' });
};
const renderJobs = loc => {
  const list = JOBS.filter(j => loc === 'All' || j[1] === loc);
  $('#jobs').innerHTML = list.map((j, i) => `<div class="job"><h3>${esc(j[0])}</h3><span>${esc(j[1])}</span><span>${esc(j[2])} · Full time</span><button class="btn b-dark b-sm" data-apply="${esc(j[0])} · ${esc(j[1])}">Apply</button></div>`).join('');
  $('#jobCount').textContent = `${list.length} open job${list.length === 1 ? '' : 's'}`;
};
const renderOffices = c => { const list = OFFICES.filter(o => c === 'All' || o[0] === c); $('#offices').innerHTML = officesHTML(list); $('#offCount').textContent = `${list.length} office${list.length === 1 ? '' : 's'}`; };

/* ---------- motion ---------- */
const G = window.gsap, STg = window.ScrollTrigger, MOTION = !!(G && STg) && !RM;
if (MOTION) G.registerPlugin(STg);
let lenis = null;
if (MOTION && window.Lenis) { lenis = new Lenis({ lerp: 0.1 }); lenis.on('scroll', STg.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
const toTop = () => lenis ? lenis.scrollTo(0, { immediate: true }) : scrollTo(0, 0);
const splitWords = el => {
  if (el.dataset.done) return $$('.wm>span', el);
  el.dataset.done = 1;
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) { const frag = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) frag.append(' '); else { const o = document.createElement('span'); o.className = 'wm'; o.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.1em;margin-bottom:-.1em'; const i = document.createElement('span'); i.style.display = 'inline-block'; i.textContent = p; o.append(i); frag.append(o); } }); n.replaceWith(frag); }
    else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
  });
  walk(el); return $$('.wm>span', el);
};
const LETTER = [
  { x: -160, skewX: 45, opacity: 0, filter: 'blur(8px)' },
  { rotationX: -100, yPercent: 60, opacity: 0, transformOrigin: '50% 100%' },
  { scaleY: 0, opacity: 0, transformOrigin: '50% 100%' }
];
let ctx = null;
const animate = (root, first) => {
  $$('video', root).forEach(v => { v.muted = true; });
  /* play videos only when visible */
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; if (!RM) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '200px' });
  $$('video', root).forEach(v => io.observe(v));
  mountMap(root);
  if (!MOTION) return;
  ctx = G.context(() => {
    const h = $('[data-hero]', root);
    if (h) {
      const m = $('.media', h), d = first ? 2.6 : 0.55;
      G.fromTo($$('.lb', h), { scaleY: 1 }, { scaleY: 0, duration: 1.4, ease: 'expo.inOut', delay: d - .3, transformOrigin: i => i ? '50% 100%' : '50% 0%' });
      G.fromTo(m, { scale: 1.3, filter: 'brightness(.4)' }, { scale: 1.04, filter: 'brightness(1)', duration: 2.6, ease: 'expo.out', delay: d - .3 });
      G.to(m, { scale: 1.14, duration: 22, ease: 'none', delay: d + 2.3, yoyo: true, repeat: -1 });
      G.from(splitWords($('h1', h)), { yPercent: 115, rotate: 3, filter: 'blur(6px)', duration: 1.4, ease: 'expo.out', stagger: 0.07, delay: d + .1 });
      G.from($$('.caps i', h), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .35, delay: d + .7 });
      G.from($$('[data-up]', h), { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: d + .5 });
      G.to(m, { yPercent: 16, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
      G.to($('.w', h), { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
      if (h.classList.contains('home-hero')) G.to(h, { clipPath: 'inset(0% 3% 0% 3% round 40px)', ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
    }
    $$('[data-split]', root).forEach(el => { if (el.closest('[data-hero]')) return; G.from(splitWords(el), { yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.045, scrollTrigger: { trigger: el, start: 'top 88%' } }); });
    $$('[data-up]', root).forEach(el => { if (el.closest('[data-hero]')) return; G.from(el, { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }); });
    $$('[data-mani]', root).forEach(el => { el.innerHTML = el.innerHTML.replace(/(<b>.*?<\/b>)|([^\s<]+)/g, (m, b) => `<span class="wd">${b || m}</span>`); G.to($$('.wd', el), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } }); });
    $$('[data-count]', root).forEach(el => { const n = +el.dataset.count, o = { v: 0 }; G.to(o, { v: n, duration: 2.4, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' }, onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString(); } }); });
    $$('[data-reveal]', root).forEach(el => {
      const inner = el.firstElementChild;
      G.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 30px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
      G.fromTo(inner, { scale: 1.35 }, { scale: 1.12, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
      G.fromTo(inner, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('[data-bar]', root).forEach(el => G.from(el, { width: 0, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
    $$('.bars i', root).forEach(el => G.from(el, { width: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 95%' } }));
    /* cinematic chapters */
    const ch = $('[data-chap]', root);
    if (ch) {
      ch.classList.add('pinned');
      const sc = $$('.scene', ch), ix = $$('.ix span', ch);
      sc.forEach((s, i) => { if (i) G.set(s, { clipPath: 'inset(100% 0% 0% 0%)' }); G.set($$('.ln i,.fact', s), { yPercent: 110, opacity: 0 }); G.set($$('.big .ch', s), { opacity: 0 }); });
      const tl = G.timeline({ scrollTrigger: { trigger: ch, start: 'top top', end: '+=' + innerHeight * 4, pin: true, scrub: 1, anticipatePin: 1, onUpdate: s => { const k = Math.min(2, Math.floor(s.progress * 3)); ix.forEach((e, i) => e.classList.toggle('on', i === k)); } } });
      sc.forEach((s, i) => {
        if (i) tl.to(s, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }).fromTo($('video', s), { scale: 1.3 }, { scale: 1, duration: 1.4, ease: 'power2.out' }, '<');
        tl.fromTo($$('.big .ch', s), LETTER[i], { x: 0, y: 0, xPercent: 0, yPercent: 0, skewX: 0, rotationX: 0, scaleY: 1, scale: 1, opacity: 1, filter: 'blur(0px)', duration: .7, stagger: .06, ease: 'expo.out' }).to($$('.ln i', s), { yPercent: 0, opacity: 1, duration: .5, stagger: .35 }).to($('.fact', s), { yPercent: 0, opacity: 1, duration: .4 }).to({}, { duration: .6 });
        if (i < 2) tl.to($('.cap', s), { opacity: 0, y: -60, duration: .5 });
      });
    }
    const cards = $$('.scard', root);
    cards.forEach((c, i) => { G.fromTo(c.firstElementChild, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 110px', scrub: true } }); if (cards[i + 1]) G.to(c, { scale: .9, filter: 'brightness(.45)', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 110px', scrub: true } }); });
    STg.matchMedia({ '(min-width: 901px)': () => { $$('[data-hs]', root).forEach(s => { const t = $('.trk', s); G.to(t, { x: () => -(t.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: s, start: 'center center', end: () => '+=' + (t.scrollWidth - innerWidth), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } }); }); } });
    $$('.mq .t', root).forEach(t => { const tw = G.to(t, { xPercent: t.classList.contains('logos') ? -50 : -33.333, duration: 34, ease: 'none', repeat: -1 }); STg.create({ trigger: t, start: 'top bottom', end: 'bottom top', onUpdate: s => { const v = s.getVelocity() / 300; G.to(tw, { timeScale: 1 + Math.min(Math.abs(v), 6) * (v < 0 ? -1 : 1), duration: .3, overwrite: true }); G.to(t, { skewX: G.utils.clamp(-8, 8, -v), duration: .3, overwrite: 'auto' }); G.to(tw, { timeScale: 1, duration: 1.2, delay: .3 }); G.to(t, { skewX: 0, duration: 1, delay: .3 }); } }); });
    $$('.film', root).forEach(f => G.fromTo(f, { scale: .88, borderRadius: 90 }, { scale: 1, borderRadius: 40, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'center center', scrub: true } }));
    $$('.bigcta', root).forEach(b => G.fromTo($('.ring', b), { rotate: 0, scale: .8 }, { rotate: 90, scale: 1.15, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('.gal button', root).forEach((b, i) => G.from(b, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', delay: (i % 3) * .08, scrollTrigger: { trigger: b, start: 'top 95%' } }));
    $$('.card,.off,.offer,.st', root).filter(c => !c.closest('#stl')).forEach((c, i) => G.from(c, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', delay: (i % 4) * .07, scrollTrigger: { trigger: c, start: 'top 94%' } }));
    $$('[data-sss]', root).forEach(box => {
      const tl = G.timeline({ scrollTrigger: { trigger: box, start: 'top 82%' } });
      $$(':scope>div', box).forEach((c, i) => {
        tl.from(c, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' }, i * .15)
          .fromTo($$('.w1 .ch', c), LETTER[i], { x: 0, y: 0, xPercent: 0, yPercent: 0, skewX: 0, rotationX: 0, scaleY: 1, scale: 1, opacity: 1, filter: 'blur(0px)', duration: .9, stagger: .05, ease: 'expo.out' }, i * .15 + .45)
          .from($$('p,.no', c), { y: 24, opacity: 0, duration: .8, ease: 'expo.out' }, i * .15 + .7)
          .from($('.fx', c), { opacity: 0, scale: .8, duration: 1.2, ease: 'expo.out' }, i * .15 + .5);
      });
    });
    const tlx = $('[data-tl]', root); if (tlx) G.to($('.fill', tlx), { height: '100%', ease: 'none', scrollTrigger: { trigger: tlx, start: 'top 70%', end: 'bottom 60%', scrub: true } });
  }, root);
  requestAnimationFrame(() => STg.refresh());
};
if (MOTION) G.fromTo('.fword', { yPercent: 40 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

/* ---------- router ---------- */
const app = $('#app');
let current = null, busy = false, pendingTab = null;
const routeOf = () => { const h = location.hash.slice(1); return PAGES[h] ? h : 'home'; };
const render = (r, first) => {
  if (ctx) { ctx.revert(); ctx = null; }
  cancelAnimationFrame(mapRAF);
  if (MOTION) STg.getAll().forEach(t => { const tr = t.vars.trigger; if (!tr || !tr.closest || tr.closest('#app') || !tr.isConnected) t.kill(); });
  app.innerHTML = PAGES[r]();
  document.title = r === 'home' ? 'Karan Group website redesign' : `${TITLES[r]} · Karan Group website redesign`;
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === r || (a.dataset.nav === 'biz' && ['energy', 'logistics', 'agro', 'fueling-africa'].includes(r)) || (a.dataset.nav === 'global' && r.startsWith('country-'))));
  if (r === 'careers') renderJobs('All');
  if (r === 'global') renderOffices('All');
  if (r === 'stations') renderStations();
  if (r === 'partner' && pendingTab) { selectTab(pendingTab); pendingTab = null; }
  applyLang();
  toTop();
  animate(app, first);
  current = r;
};
const go = () => {
  const r = routeOf();
  $('#mob').classList.remove('open');
  if (r === current) { if (r === 'stations') renderStations(); if (r === 'partner' && pendingTab) { selectTab(pendingTab); pendingTab = null; } return; }
  if (busy) return;
  if (!MOTION || current === null) { render(r, current === null); return; }
  busy = true;
  const panels = $$('#wipe>div'), logo = $('#wipe img');
  G.timeline({ onComplete: () => { busy = false; if (routeOf() !== current) go(); } })
    .set(panels, { y: 0, yPercent: 100 })
    .to(panels, { yPercent: 0, duration: .7, ease: 'expo.inOut', stagger: .08 })
    .fromTo(logo, { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .4 }, '-=.25')
    .add(() => render(r, false))
    .to(logo, { opacity: 0, duration: .25 }, '+=.15')
    .to(panels.slice().reverse(), { yPercent: -100, duration: .8, ease: 'expo.inOut', stagger: .08 }, '-=.05');
};
addEventListener('hashchange', go);
const selectTab = k => { if (!PARTNER[k] || !$('#ptabs')) return; $$('#ptabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.p === k)); $('#ppanel').innerHTML = partnerPanel(k); if (MOTION) G.from($$('#ppanel .txt>*, #ppanel .form>*'), { y: 30, opacity: 0, duration: .8, stagger: .04, ease: 'expo.out' }); };

/* ---------- modal, toast ---------- */
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3400); };
const openModal = html => { $('#modalB').innerHTML = html; $('#modal').classList.add('open'); lenis && lenis.stop(); setTimeout(() => $('#modalB input')?.focus(), 50); };
const closeModal = () => { $('#modal').classList.remove('open'); lenis && lenis.start(); };
const cvForm = role => `<p class="k">${role ? 'Apply' : 'Talent pool'}</p><h3 class="h-m">${role ? esc(role) : 'Share your CV'}</h3><form class="form" data-form="apply"><label>Full name<input id="ap-n" autocomplete="name"></label><label>Email<input id="ap-e" type="email" autocomplete="email"></label><label>Phone<input id="ap-p" type="tel" autocomplete="tel"></label><label>Current location<input id="ap-l"></label><label class="full">CV (PDF or Word)<input id="ap-f" type="file" accept=".pdf,.doc,.docx"></label><label class="full">Why Karan?<textarea id="ap-m" rows="3"></textarea></label><div class="full" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><button class="btn b-gold" type="submit">Submit ${ARR}</button><p class="msg" role="status"></p></div></form>`;

/* ---------- global interactions ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const sc = t.closest('[data-scroll]'); if (sc) { const el = $(sc.dataset.scroll); if (el) lenis ? lenis.scrollTo(el, { offset: -120 }) : el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }
  const tab = t.closest('[data-tab]'); if (tab) pendingTab = tab.dataset.tab;
  const p = t.closest('#ptabs button'); if (p) selectTab(p.dataset.p);
  const lb = t.closest('[data-lb]'); if (lb) { $('#lbI').src = lb.dataset.lb; $('#lbI').alt = lb.getAttribute('aria-label').replace('Open photo: ', ''); $('#lb').classList.add('open'); lenis && lenis.stop(); $('#lbX').focus(); }
  const jf = t.closest('#jobFlt button'); if (jf) { $$('#jobFlt button').forEach(b => b.setAttribute('aria-pressed', b === jf)); renderJobs(jf.dataset.loc); }
  const of = t.closest('#offFlt button'); if (of) { $$('#offFlt button').forEach(b => b.setAttribute('aria-pressed', b === of)); renderOffices(of.dataset.c); }
  const bar = t.closest('[data-sc]'); if (bar) { stF = { c: bar.dataset.sc, q: '' }; if (current === 'stations') { e.preventDefault(); renderStations(); } }
  const ap = t.closest('[data-apply]'); if (ap) openModal(cvForm(ap.dataset.apply));
  const cv = t.closest('[data-cv]'); if (cv) openModal(cvForm(''));
  const lg = t.closest('[data-lang]'); if (lg) { LANG = lg.dataset.lang; store.set('kg-lang', LANG); applyLang(); if (LANG !== 'en') toast(LANG === 'fr' ? 'Aperçu en français : menus et page d’accueil.' : 'Pré-visualização em português: menus e página inicial.'); }
});
document.addEventListener('submit', e => {
  const f = e.target;
  if (f.id === 'miniFind') { e.preventDefault(); stF = { c: $('#mfC').value, q: $('#mfQ').value }; location.hash = 'stations'; return; }
  if (f.id === 'bigFind') { e.preventDefault(); stF = { c: $('#sfC').value, q: $('#sfQ').value }; renderStations(); return; }
  if (f.id === 'chatF') return;
  if (f.dataset.form) { e.preventDefault(); const m = $('.msg', f); if (m) m.textContent = 'Thank you. This is a design demo, so nothing was sent. In the live site this goes straight to the right team.'; f.reset(); }
});
$('#ctrySel').innerHTML += COUNTRIES.map(c => `<option value="country-${slug(c.n)}">${c.n === 'UAE' ? 'UAE (Dubai)' : c.n === 'India' ? 'India (Ahmedabad)' : c.n}</option>`).join('');
$('#ctrySel').addEventListener('change', e => { if (e.target.value) location.hash = e.target.value; e.target.value = ''; });
const closeLb = () => { $('#lb').classList.remove('open'); lenis && lenis.start(); };
$('#lbX').addEventListener('click', closeLb);
$('#lb').addEventListener('click', e => { if (e.target.id === 'lb') closeLb(); });
$('#modalX').addEventListener('click', closeModal);
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeLb(); closeModal(); $('#mob').classList.remove('open'); $('#chat').classList.remove('open'); } });
$('#burger').addEventListener('click', () => $('#mob').classList.add('open'));
$('#mobX').addEventListener('click', () => $('#mob').classList.remove('open'));

/* ---------- Ask Karan chat ---------- */
const log = $('#chatLog'), qr = $('#chatQR');
const say = (html, me) => { const b = document.createElement('div'); b.className = 'bub' + (me ? ' me' : ''); if (me) b.textContent = html; else b.innerHTML = html; log.append(b); log.scrollTop = log.scrollHeight; if (MOTION) G.from(b, { y: 14, opacity: 0, duration: .4 }); };
const quick = list => { qr.innerHTML = list.map(q => `<button data-q="${q}">${q}</button>`).join(''); };
const MAINQ = ['Find a station', 'Bulk fuel quote', 'Karan X delivery', 'Jobs', 'WhatsApp a team', 'Complaint'];
const reply = q => {
  const s = q.toLowerCase();
  const c = COUNTRIES.find(x => s.includes(x.n.toLowerCase()));
  if (c && COUNT(c.n)) { say(`We have <b>${COUNT(c.n)}</b> stations in ${c.n}, for example ${ST.filter(x => x[0] === c.n).slice(0, 3).map(x => x[1]).join(', ')}. <a href="#country-${slug(c.n)}">See all in ${c.n}</a> or <a href="#stations">open the station finder</a>.`); stF = { c: c.n, q: '' }; return quick(MAINQ); }
  const town = ST.find(x => s.length > 2 && (x[1].toLowerCase().includes(s) || s.includes(x[1].toLowerCase().split(',')[0])));
  if (town) { say(`Yes: <b>Karan Filling Station · ${esc(town[1])}</b>, ${town[0]}. <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Karan Filling Station ' + town[1])}">Get directions ↗</a>`); return quick(MAINQ); }
  if (/station|fuel near|nearest|find/.test(s)) { say('Which country are you in?'); return quick(['Zambia', 'Mozambique', 'DRC', 'Rwanda', 'Malawi', 'Zimbabwe']); }
  if (/bulk|quote|fleet|diesel|mining/.test(s)) { say('Our bulk team replies the same day. <a href="#partner" data-tab="bulk">Open the bulk & fleet quote form</a>.'); return quick(MAINQ); }
  if (/karan x|deliver|express|xpress/.test(s)) { say('Karan X delivers quality-checked fuel to your site in Zambia. Call <a href="tel:+260573211571">+260 573 211 571</a>.'); return quick(MAINQ); }
  if (/job|career|cv|work/.test(s)) { say(`We have ${JOBS.length} open jobs. <a href="#careers">See open jobs</a>, or <a href="#careers">share your CV</a> for future roles.`); return quick(MAINQ); }
  if (/whatsapp|call|phone|talk/.test(s)) { say('Choose a team:<br>' + ['Zambia', 'Mozambique', 'DRC', 'Rwanda', 'UAE'].map(k => `${k}: <a href="tel:${PHONE[k].replace(/\s/g, '')}">${PHONE[k]}</a>`).join('<br>') + '<br><small>WhatsApp numbers per country to be confirmed.</small>'); return quick(MAINQ); }
  if (/complain|problem|issue/.test(s)) { say('Sorry to hear that. Please <a href="#contact">send us the details</a> and choose “Complaint”; the country team will reply within 2 working hours.'); return quick(MAINQ); }
  if (/aura|oil|distribut/.test(s)) { say('Aura, Avo and Eva oils come from our Lusaka and Beira refineries. <a href="#partner" data-tab="aura">Become a distributor</a>.'); return quick(MAINQ); }
  say('I can help with stations, bulk fuel, Karan X delivery, jobs and complaints. Try one of these:'); quick(MAINQ);
};
const openChat = () => { $('#chat').classList.add('open'); if (!log.children.length) { say('Hello! I’m <b>Ask Karan</b>. How can I help today?'); quick(MAINQ); } setTimeout(() => $('#chatIn').focus(), 50); };
$('#fab').addEventListener('click', () => $('#chat').classList.contains('open') ? $('#chat').classList.remove('open') : openChat());
$('#waTop').addEventListener('click', () => { openChat(); say('WhatsApp a team', true); reply('whatsapp'); });
$('#chatX').addEventListener('click', () => $('#chat').classList.remove('open'));
qr.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { say(b.dataset.q, true); setTimeout(() => reply(b.dataset.q), 350); } });
$('#chatF').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatIn').value.trim(); if (!v) return; say(v, true); $('#chatIn').value = ''; setTimeout(() => reply(v), 350); });
log.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && innerWidth < 700) $('#chat').classList.remove('open'); });

/* header behaviour */
const hd = $('#hd'), prog = $('#prog');
let lastY = 0;
const onScroll = () => { const y = scrollY, H = document.documentElement.scrollHeight - innerHeight; hd.classList.toggle('solid', y > 30); hd.classList.toggle('hide', y > 300 && y > lastY && !$('.dd:hover')); prog.style.transform = `scaleX(${H > 0 ? y / H : 0})`; lastY = y; };
addEventListener('scroll', onScroll, { passive: true });

/* cursor, magnetic buttons, card tilt */
if (FINE && !RM && G) {
  const c = $('#cur'), r = $('#curR'), t = $('#curT');
  const xc = G.quickTo(c, 'x', { duration: .15 }), yc = G.quickTo(c, 'y', { duration: .15 }), xr = G.quickTo(r, 'x', { duration: .5, ease: 'power3' }), yr = G.quickTo(r, 'y', { duration: .5, ease: 'power3' });
  addEventListener('pointermove', e => { xc(e.clientX); yc(e.clientY); xr(e.clientX); yr(e.clientY); });
  document.addEventListener('pointerover', e => { const el = e.target.closest('[data-cur]'); r.classList.toggle('big', !!el); t.textContent = el ? el.dataset.cur : ''; c.style.opacity = el ? 0 : 1; });
  document.addEventListener('pointermove', e => {
    const m = e.target.closest('[data-mag]');
    $$('[data-mag]').forEach(b => { if (b !== m && b._m) { G.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }); b._m = 0; } });
    if (m) { const b = m.getBoundingClientRect(); G.to(m, { x: (e.clientX - b.left - b.width / 2) * .3, y: (e.clientY - b.top - b.height / 2) * .4, duration: .4, ease: 'power3' }); m._m = 1; }
    const tl = e.target.closest('[data-tilt]');
    $$('[data-tilt]').forEach(b => { if (b !== tl && b._t) { G.to(b, { rotateX: 0, rotateY: 0, duration: .6 }); b._t = 0; } });
    if (tl) { const b = tl.getBoundingClientRect(); G.to(tl, { rotateY: ((e.clientX - b.left) / b.width - .5) * 10, rotateX: -((e.clientY - b.top) / b.height - .5) * 10, transformPerspective: 900, duration: .5 }); tl._t = 1; }
  });
} else { $('#cur').remove(); $('#curR').remove(); }

/* ---------- boot ---------- */
const boot = () => {
  render(routeOf(), true);
  onScroll();
  const pre = $('#pre');
  if (!MOTION) { pre.remove(); return; }
  const w = $$('#pre .words span');
  const tl = G.timeline({ onComplete: () => pre.remove() });
  tl.to('#preBar', { width: '100%', duration: 2, ease: 'power2.inOut' }, 0);
  w.forEach((s, i) => { tl.to(s, { yPercent: 0, duration: .45, ease: 'expo.out' }, i * .6); if (i < 2) tl.to(s, { yPercent: -110, duration: .4, ease: 'expo.in' }, i * .6 + .45); });
  tl.to('#pre .in', { y: -30, opacity: 0, duration: .5, ease: 'power2.in' }, 2.1).to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=.15');
};
boot();
}
