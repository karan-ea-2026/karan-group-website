/* Runs in <head> before first paint: motion class, and the visitor's colour theme (light by default). */
(function (d) {
  var c = d.documentElement.classList; c.add('js');
  try { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) c.add('m'); } catch (e) {}
  var t = 'light';
  try { t = localStorage.getItem('karan-theme') === 'dark' ? 'dark' : 'light'; } catch (e) {}
  d.documentElement.setAttribute('data-theme', t);
  if (t === 'dark') {
    var l = d.getElementById('css-light');
    if (l) {
      /* render-blocking, so the page never flashes light first */
      d.write('<link rel="stylesheet" id="css-dark" href="' + l.getAttribute('href').replace('site.css', 'site-dark.css') + '">');
      l.disabled = true;
    }
    var m = d.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', '#0F1318');
  }
})(document);
