/* Runs in <head> before first paint: enables motion styles only when the visitor allows motion. */
(function (d) {
  var c = d.documentElement.classList; c.add('js');
  try { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) c.add('m'); } catch (e) {}
})(document);
