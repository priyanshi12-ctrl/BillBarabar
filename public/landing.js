// BillBarabar, landing page behaviour. Three small things and nothing else:
//   1. the copy and cards fade up once, as they arrive;
//   2. the laptop and the photo card settle in just after the headline;
//   3. the year in the footer is the year it is.
// With no JavaScript, or with reduced motion asked for, the page is simply complete: the CSS that
// hides anything is only switched on by the class this file adds, and a timer in the page head
// takes that class off again if this file never arrives.
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = false;
  try {
    reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) { reduce = false; }

  window.__bbAnimReady = true;

  var year = document.getElementById('lpYear');
  if (year) year.textContent = String(new Date().getFullYear());

  var lap = document.getElementById('heroLap');
  var scan = document.getElementById('heroScan');

  function settleHero() {
    if (lap) lap.classList.add('in');
    if (scan) scan.classList.add('in');
    root.classList.remove('rc-hero');
  }

  // The phone menu: three lines open a panel with the sections and the call to action, and it
  // closes on a link, on Escape, on a tap outside, or when the bar is wide enough to show its links.
  var nav = document.querySelector('.lp-nav');
  var burger = document.getElementById('lpBurger');
  var menu = document.getElementById('lpMenu');

  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (menu) menu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });
    if (menu) {
      menu.addEventListener('click', function (event) {
        if (event.target.closest && event.target.closest('a')) setMenu(false);
      });
    }
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        burger.focus();
      }
    });
    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target)) return;
      setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 700) setMenu(false);
    }, { passive: true });
  }

  // The laptop screen is drawn once at 700 px wide and then scaled to fit, so the mock inside it
  // never reflows (unscaled, a phone stacks the bill lines and the machine turns into a slab).
  var fit = lap && lap.querySelector('.lp-fit');
  var scr = fit && fit.parentNode;

  function fitLaptop() {
    if (!fit || !scr) return;
    var w = scr.clientWidth;
    if (!w) return;
    var k = w / 700;
    lap.classList.add('is-fitted');
    fit.style.transform = 'scale(' + k.toFixed(4) + ')';
    scr.style.height = Math.round(fit.offsetHeight * k) + 'px';
  }

  fitLaptop();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLaptop);
  window.addEventListener('resize', fitLaptop, { passive: true });

  var items = [].slice.call(document.querySelectorAll('[data-rv]'));

  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('rv-in'); });
    root.classList.remove('rv');
    settleHero();
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('rv-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  items.forEach(function (el) { io.observe(el); });

  // the product shot lands a beat after the words, the way a page settles
  root.classList.add('rc-hero');
  window.setTimeout(function () {
    if (lap) lap.classList.add('in');
  }, 80);
  window.setTimeout(function () {
    if (scan) scan.classList.add('in');
  }, 210);
  window.setTimeout(settleHero, 1600);
})();
