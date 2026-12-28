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

  // ---------- the walk from one palette to the other ----------
  // A transition on every element was the wrong tool here. The page background is a gradient,
  // and a gradient cannot be transitioned, so it flipped in a single frame while the ink faded
  // in over 380 ms: for about a tenth of a second the screen was dark text on a dark page. The
  // palette now changes behind one whole-page cross-fade, so no frame ever shows a half-theme.
  // Same-document View Transitions where the browser has them, a short opaque veil where it
  // does not, and a plain instant flip when motion is not welcome.
  var SPIN = 520;
  var settleTimer = 0;
  function calm() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }
  function settle() {
    root.classList.remove('theme-spin');
    root.classList.remove('theme-vt');
  }
  function flip(next) {
    var change = function () { paint(next); remember(next); };
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, SPIN + 400);

    if (calm()) { settle(); change(); return; }

    if (typeof document.startViewTransition === 'function') {
      root.classList.add('theme-vt');
      var vt;
      try { vt = document.startViewTransition(change); } catch (e) { root.classList.remove('theme-vt'); change(); return; }
      // the switch turns over after the cross-fade, not during it: the browser is showing a
      // still picture of the new page while it fades, so anything animating underneath is hidden
      var done = function () { root.classList.remove('theme-vt'); root.classList.add('theme-spin'); };
      try { vt.finished.then(done, done); } catch (e) { window.setTimeout(done, SPIN); }
      return;
    }

    root.classList.add('theme-spin');

    // the veil: one opaque sheet over the page, the palette swaps behind it, then it lifts
    var veiling = document.createElement('div');
    veiling.className = 'theme-veil';
    veiling.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veiling);
    void veiling.offsetHeight; // let opacity 0 land before the fade starts
    veiling.classList.add('on');
    window.setTimeout(function () {
      change();
      veiling.classList.remove('on');
      window.setTimeout(function () {
        if (veiling.parentNode) veiling.parentNode.removeChild(veiling);
      }, 260);
    }, 170);
  }

  paint(current());
  if (!btn) return;
  btn.addEventListener('click', function () {
    flip(current() === 'light' ? 'dark' : 'light');
  });
})();
