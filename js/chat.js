/* "Ask Karan" demo assistant: native non-modal dialog, Esc closes, focus returns to the opener.
   User text is always inserted as text, never as HTML. */
import { $, $$, on } from './util.js';
import { openDialog, closeDialog } from './ui.js';
import { SITE, STATIONS } from './data.js';

const QUICK = ['Find a station', 'Bulk fuel quote', 'Careers', 'Become a dealer', 'Talk on WhatsApp'];
const ANSWERS = [
  [/station|pump|fuel near|nearest/i, () => [`We run ${STATIONS.length} stations in six countries.`, { href: 'stations.html', text: 'Open the station finder' }]],
  [/bulk|fleet|diesel|quote|mining/i, () => ['Our bulk team quotes the same day for mining, transport and construction.', { href: 'partner.html#bulk', text: 'Request a bulk quote' }]],
  [/job|career|vacanc|cv|work/i, () => ['See open roles, or join the talent pool with your CV.', { href: 'careers.html', text: 'View careers' }]],
  [/dealer|franchis|land|site/i, () => ['There are five partner routes, each with a named team.', { href: 'partner.html', text: 'Explore partner routes' }]],
  [/aura|oil|soya|agro/i, () => ['Aura, Avo and Eva oils are made in our Lusaka and Beira refineries.', { href: 'agro.html', text: 'About Karan Agro' }]],
  [/whatsapp|call|phone|contact/i, () => [`Call us on ${SITE.phone}, or send a message.`, { href: 'contact.html', text: 'Contact page' }]]
];

export function chat() {
  const dlg = $('#chat'); if (!dlg) return;
  const log = $('.chat__log', dlg), quick = $('.chat__quick', dlg), form = $('.chat__form', dlg), input = $('#chat-in', dlg);
  const say = (who, parts) => {
    const p = document.createElement('p'); p.className = 'msg msg--' + who;
    parts.forEach(x => { if (typeof x === 'string') p.append(document.createTextNode(x + ' ')); else { const a = document.createElement('a'); a.href = x.href; a.textContent = x.text + ' →'; p.append(a); } });
    log.append(p); log.scrollTop = log.scrollHeight;
  };
  const answer = q => {
    say('me', [q]);
    const hit = ANSWERS.find(([re]) => re.test(q));
    setTimeout(() => say('bot', hit ? hit[1]() : ['I can help with stations, bulk fuel, careers, partners and Aura oils.', { href: 'contact.html', text: 'Or contact our team' }]), 450);
  };
  QUICK.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = t; on(b, 'click', () => answer(t)); quick.append(b); });
  on(form, 'submit', e => { e.preventDefault(); const v = input.value.trim(); if (v) { answer(v.slice(0, 200)); input.value = ''; } });
  let greeted = false;
  $$('[data-chat]').forEach(b => on(b, 'click', () => {
    if (dlg.open) { closeDialog(dlg); return; }
    if (!greeted) { greeted = true; say('bot', ['Hello. I am the Karan demo assistant. What can I help with?']); }
    openDialog(dlg, b);
    if (b.dataset.chat === 'whatsapp') say('bot', ['WhatsApp numbers for each country will appear here once confirmed. Meanwhile:', { href: 'contact.html', text: 'Contact our team' }]);
    input.focus();
  }));
}
