'use strict';
(() => {
  const interactive = 'a, button, input, textarea, select, summary, details, [contenteditable="true"], [role="slider"], .leaflet-container';
  const home = document.getElementById('homeView');
  const routeSwitch = document.querySelector('.route-switch');
  const routes = Array.from(routeSwitch?.querySelectorAll('a[href]') || []);
  const currentRoute = routes.findIndex(link => link.getAttribute('aria-current') === 'page');
  const arrivalKey = 'hondopaseo:swipe-arrival';
  let busy = false, animation = null, navigationTimer = null, cleanupArrival = null;

  function reducedMotion() {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  }
  function slideIn(target, direction) {
    if (reducedMotion() || typeof target.animate !== 'function') return;
    busy = true;
    try {
      const current = target.animate([
        { transform: `translateX(${direction * 100}%)` },
        { transform: 'translateX(0)' }
      ], { duration: 260, easing: 'cubic-bezier(.22,.61,.36,1)' });
      animation = current;
      current.finished.catch(() => {}).finally(() => {
        if (animation === current) { animation = null; busy = false; }
      });
    } catch { busy = false; }
  }
  function rememberArrival(target, direction) {
    try {
      const url = new URL(target.href, location.href);
      if (url.origin !== location.origin || reducedMotion()) return;
      sessionStorage.setItem(arrivalKey, JSON.stringify({
        path: url.pathname, hash: url.hash, direction, time: Date.now()
      }));
    } catch { /* Navigation also works when session storage is unavailable. */ }
  }
  function restoreArrival() {
    let arrival;
    try {
      const saved = sessionStorage.getItem(arrivalKey);
      sessionStorage.removeItem(arrivalKey);
      arrival = JSON.parse(saved);
    } catch { return; }
    if (!arrival || !home || arrival.path !== location.pathname || arrival.hash !== location.hash ||
      ![1, -1].includes(arrival.direction) || Date.now() - arrival.time < 0 ||
      Date.now() - arrival.time > 10000 || !Number.isFinite(arrival.time) ||
      reducedMotion() || typeof home.animate !== 'function') return;

    // Wait for the route content before animating its cover into view.
    busy = true;
    home.style.visibility = 'hidden';
    let timer;
    const reveal = () => {
      if (!cleanupArrival) return;
      cleanupArrival();
      if (!home.hidden) slideIn(home, arrival.direction);
    };
    cleanupArrival = () => {
      clearTimeout(timer);
      document.removeEventListener('hondopaseo:ready', reveal);
      home.style.visibility = '';
      busy = false;
      cleanupArrival = null;
    };
    if (document.documentElement.dataset.hpReady === 'true') reveal();
    else {
      document.addEventListener('hondopaseo:ready', reveal, { once: true });
      timer = setTimeout(reveal, 1800);
    }
  }
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    clearTimeout(navigationTimer);
    cleanupArrival?.();
    animation?.cancel();
    animation = null;
    busy = false;
  });
  function menuOpen() {
    return document.getElementById('hpMenuButton')?.getAttribute('aria-expanded') === 'true';
  }
  function changeRoute(direction) {
    const target = routes[currentRoute + direction];
    if (!target) return;
    rememberArrival(target, direction);
    busy = true;
    target.click();
    navigationTimer = setTimeout(() => { busy = false; }, 1500);
  }
  if (home && currentRoute >= 0 && routes.length > 1) {
    const homeAvailable = () => !home.hidden && !menuOpen() && !document.querySelector('dialog[open]');
    bindSwipe(home, homeAvailable, changeRoute);
    bindSwipe(routeSwitch, homeAvailable, changeRoute);
  }

  const surface = document.getElementById('guideView') || document.getElementById('planDialog');
  const next = document.getElementById('nextButton') || document.getElementById('nextPlan');
  const previous = document.getElementById('prevButton') || document.getElementById('prevPlan');
  if (surface && (next || previous)) {
    bindSwipe(surface, () => !surface.hidden && (surface.tagName !== 'DIALOG' || surface.open) &&
      !menuOpen() &&
      !Array.from(document.querySelectorAll('dialog[open]')).some(dialog => dialog !== surface),
    direction => {
      const button = direction === 1 ? next : previous;
      if (!button || button.disabled) return;
      button.click();
      slideIn(surface.querySelector('.stop-body') || surface, direction);
    });
  }
  restoreArrival();

  // Both screens use the same thresholds and cancellation rules.
  function bindSwipe(surface, available, navigate) {
    let gesture = null;
    surface.style.touchAction = 'pan-y pinch-zoom';

    function cancel() { gesture = null; }
    function hasSelection() { return window.getSelection?.()?.isCollapsed === false; }
    surface.addEventListener('touchstart', event => {
      cancel();
      if (busy || !available() || event.touches.length !== 1 || event.target.closest(interactive) || hasSelection()) return;
      const touch = event.touches[0];
      gesture = { id: touch.identifier, x: touch.clientX, y: touch.clientY, started: Date.now() };
    }, { passive: true });

    surface.addEventListener('touchmove', event => {
      if (!gesture) return;
      if (event.touches.length !== 1) { cancel(); return; }
      const touch = event.touches[0];
      const dx = Math.abs(touch.clientX - gesture.x), dy = Math.abs(touch.clientY - gesture.y);
      if (touch.identifier !== gesture.id || (dy > 12 && dy > dx)) cancel();
    }, { passive: true });

    surface.addEventListener('touchend', event => {
      const start = gesture;
      cancel();
      if (!start || busy || event.touches.length || !available() || hasSelection()) return;
      const touch = Array.from(event.changedTouches).find(touch => touch.identifier === start.id);
      if (!touch || Date.now() - start.started > 1200) return;
      const left = start.x - touch.clientX, vertical = Math.abs(touch.clientY - start.y);
      if (Math.abs(left) >= 60 && Math.abs(left) > vertical * 1.5) navigate(left > 0 ? 1 : -1);
    }, { passive: true });

    surface.addEventListener('touchcancel', cancel, { passive: true });
  }
})();

