// BillBarabar, page transitions. Going from the landing page into the tool (or back) should
// feel like turning a page, not reloading one.
//
// Two things happen on a link that leaves the page. A hairline runs across the top the instant the
// click lands, so the gap between the tap and the next page is never silent. And the page itself
// leaves: modern Chrome does that natively (styles.css declares `@view-transition { navigation: auto }`),
// everywhere else this file fades the body out before the click goes through and fades the new page
// in on arrival. Both paths respect prefers-reduced-motion, because the CSS they animate is off there.
(function () {
  'use strict';

  var root = document.documentElement;

  // the hairline. Built here rather than in four page heads.
  var line = null;
  function bar() {
    if (!line) {
      line = document.createElement('div');
      line.className = 'navline';
      line.setAttribute('aria-hidden', 'true');
      (document.body || root).appendChild(line);
    }
    root.classList.add('navigating');
  }

  // a plain left click on a link that leaves this page, and nothing else
  function internalTarget(event) {
    if (event.defaultPrevented || event.button !== 0) return null;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;

    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return null;
    if (link.target === '_blank' || link.hasAttribute('download')) return null;
    if (/^(mailto|tel|sms|upi):/i.test(link.getAttribute('href') || '')) return null;

    var url;
    try { url = new URL(link.href, window.location.href); } catch (e) { return null; }

    // a different site, or a jump within this page, is left alone
    if (url.origin !== window.location.origin) return null;
    if (url.pathname === window.location.pathname && url.hash) return null;
    if (url.hash && url.pathname === window.location.pathname) return null;

    return url.href;
  }

  // back through the history cache: the old page must not come back mid-navigation
  window.addEventListener('pageshow', function () { root.classList.remove('navigating'); });

  // if the browser understands cross-document view transitions, the stylesheet has the fade covered
  var native = false;
  try {
    native = !!(window.CSS && CSS.supports && CSS.supports('view-transition-name: none'));
  } catch (e) { native = false; }

  if (native) {
    // the page animation is the browser's; the hairline is ours
    document.addEventListener('click', function (event) {
      if (internalTarget(event)) bar();
    }, true);
    return;
  }

  var LEAVING = 'fade-out';

  // arriving: fade the page in
  root.classList.add('fade-in');
  window.addEventListener('pageshow', function () {
    root.classList.remove(LEAVING);
  });

  function go(href) {
    root.classList.add(LEAVING);
    bar();
    // if anything goes wrong, the link still works, this is a 180 ms courtesy, not a gate
    window.setTimeout(function () { window.location.href = href; }, 180);
  }

  document.addEventListener('click', function (event) {
    var href = internalTarget(event);
    if (!href) return;
    event.preventDefault();
    go(href);
  }, true);
})();
