# Karan Group website (v2: calm motion, modular build)

Static multi-page site. No framework, no runtime dependencies except GSAP + ScrollTrigger (vendored, ~70 KB gz, used only for pinned chapters and scroll-scrubbed text).

## Build
```
node tools/build.mjs            # production → dist/
node tools/build.mjs --artifact # claude.ai preview build (adds claude:search meta, hash-only finder links)
```
Deploy `dist/` (Vercel: framework "Other", output directory `dist`, or upload the folder). `vercel.json` sets security headers, clean URLs and long-cache for img/videos/css/js.

## Structure
- `tools/build.mjs` – page templates, SEO head, JSON-LD, hreflang, sitemap. Edit copy here.
- `js/data.js` – stations, countries, offices, jobs, people, news, partner routes (single source of truth).
- `css/site.css` – tokens, layout, motion gates, reduced-motion, responsive breakpoints.
- `js/*.js` – ES modules: `ui` (header, menus, dialogs, tabs, filters, rails), `forms` (validation, file checks), `finder` (station search state), `map` (network map), `media` (lazy video), `chat`, `motion`, `util` (teardown registry). `boot.js` sets the motion class before first paint.
- `img/sprite.svg` – all UI icons as `<symbol>`s.

## Going live checklist
- Set `window.KARAN_FORM_ENDPOINT` (e.g. a Formspree/HubSpot/own API URL) in a small inline or external script; forms run in demo mode until then. Add server-side validation, virus scanning of CVs and rate limiting at that endpoint.
- Confirm station phone numbers, WhatsApp numbers per country, certifications.
- Replace `og:image` / canonical domain if not karan.ae.
