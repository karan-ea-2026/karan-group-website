/* Accessible form validation: native constraints + clear messages, file type/size checks,
   honeypot, live status. Submits to window.KARAN_FORM_ENDPOINT if set, otherwise demo mode. */
import { $, $$, on } from './util.js';

const MSG = {
  valueMissing: f => f.type === 'file' ? 'Please attach a file.' : f.tagName === 'SELECT' ? 'Please choose an option.' : 'Please fill in this field.',
  typeMismatch: f => f.type === 'email' ? 'Enter an email like name@company.com.' : 'Please check the format.',
  patternMismatch: f => f.type === 'tel' ? 'Enter a phone number with country code, e.g. +260 97 000 0000.' : 'Please check the format.',
  tooLong: () => 'That is a little long. Please shorten it.',
  rangeUnderflow: () => 'Please enter 0 or more.',
  badInput: () => 'Please enter a number.'
};

function fileError(input) {
  const f = input.files && input.files[0];
  if (!f) return '';
  const accept = (input.accept || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const ext = '.' + f.name.split('.').pop().toLowerCase();
  if (accept.length && !accept.includes(ext)) return `Please upload ${accept.join(', ').toUpperCase().replace(/\./g, '')} only.`;
  const max = +input.dataset.maxMb || 5;
  if (f.size > max * 1048576) return `That file is ${(f.size / 1048576).toFixed(1)} MB. The limit is ${max} MB.`;
  if (f.size === 0) return 'That file is empty.';
  return '';
}

function check(field) {
  const err = document.getElementById((field.getAttribute('aria-describedby') || '').split(' ').find(id => id.endsWith('-err')) || '');
  let msg = '';
  if (field.type === 'file') msg = fileError(field);
  field.setCustomValidity(msg);
  if (!field.validity.valid && !msg) {
    const key = Object.keys(MSG).find(k => field.validity[k]);
    msg = key ? MSG[key](field) : field.validationMessage;
  }
  field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (err) err.textContent = msg;
  return !msg;
}

function showFile(input) {
  const hint = document.getElementById(input.id + '-hint'), f = input.files && input.files[0];
  if (!hint) return;
  if (!hint.dataset.base) hint.dataset.base = hint.textContent;
  hint.textContent = f ? `Selected: ${f.name} (${(f.size / 1048576).toFixed(1)} MB)` : hint.dataset.base;
}

export function initForms(root = document) {
  $$('form[data-form]', root).forEach(form => {
    if (form.dataset.ready) return; form.dataset.ready = '1';
    const fields = $$('input:not([type=hidden]):not([name=company_website]), select, textarea', form);
    const status = $('.form__status', form), btn = $('button[type=submit]', form);
    fields.forEach(f => {
      on(f, 'blur', () => { if (f.dataset.touched || f.value) { f.dataset.touched = '1'; check(f); } });
      on(f, 'input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
      if (f.type === 'file') on(f, 'change', () => { showFile(f); f.dataset.touched = '1'; check(f); });
    });
    on(form, 'submit', async e => {
      e.preventDefault();
      const bad = fields.filter(f => !check(f));
      if (bad.length) {
        status.className = 'form__status is-err';
        status.textContent = `Please fix ${bad.length} field${bad.length > 1 ? 's' : ''} highlighted above.`;
        bad[0].focus(); return;
      }
      if ($('[name=company_website]', form)?.value) { status.textContent = 'Thank you.'; return; } /* bot: silently drop */
      btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      status.className = 'form__status'; status.textContent = 'Sending…';
      const endpoint = window.KARAN_FORM_ENDPOINT;
      try {
        if (endpoint) {
          const data = new FormData(form); data.append('form', form.dataset.form);
          const r = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          if (!r.ok) throw new Error(r.status);
        } else await new Promise(r => setTimeout(r, 700));
        status.className = 'form__status is-ok';
        status.textContent = endpoint ? 'Thank you. Our team will reply within two working days.' : 'Demo: your details were checked but not sent. Connect a form endpoint to go live.';
        form.reset(); fields.forEach(f => { f.removeAttribute('aria-invalid'); delete f.dataset.touched; if (f.type === 'file') showFile(f); });
        $$('.field__err', form).forEach(p => (p.textContent = ''));
      } catch (err) {
        status.className = 'form__status is-err';
        status.textContent = 'We could not send that. Please try again, or call +971 4420 7888.';
      } finally { btn.disabled = false; btn.removeAttribute('aria-busy'); }
    });
  });
}
