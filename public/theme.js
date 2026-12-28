// Light / dark switch. Light is the off-white default; dark is navy-tinted and remembered. The
// choice is applied by a tiny inline script in the page head, so the right theme is painted
// before the first frame.
(function () {
  var KEY = 'hs-theme';
  var root = document.documentElement;
  var btn = document.getElementById('themeToggle');
  // the browser chrome should match the page it is framing
  var CHROME = { light: '#e9f1f6', dark: '#071520' };

  function system() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) { return 'light'; }
  }
  function current() {
    var a = root.getAttribute('data-theme');
    if (a === 'light' || a === 'dark') return a;
    return system();
  }
  function paint(theme) {
    root.setAttribute('data-theme', theme);
    if (btn) btn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta && CHROME[theme]) meta.setAttribute('content', CHROME[theme]);
    return theme;
  }
  function remember(theme) {
    try { localStorage.setItem(KEY, theme); } catch (e) {}
  }

  // the walk from one palette to the other, and the switch turning over as it flips
  var FADE = 400;
  var fadeTimer = 0;
  function calm() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }
  function settle() {
    root.classList.remove('theme-fade');
    root.classList.remove('theme-spin');
  }

  paint(current());
  if (!btn) return;
  btn.addEventListener('click', function () {
    var next = current() === 'light' ? 'dark' : 'light';
    if (!calm()) {
      root.classList.add('theme-fade');
      root.classList.add('theme-spin');
      window.clearTimeout(fadeTimer);
      fadeTimer = window.setTimeout(settle, FADE);
    }
    paint(next);
    remember(next);
  });
})();
