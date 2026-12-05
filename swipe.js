'use strict';
(() => {
  const interactive = 'a, button, input, textarea, select, summary, details, [contenteditable="true"], [role="slider"], .leaflet-container';
  const home = document.getElementById('homeView');
  const routeSwitch = document.querySelector('.route-switch');
  const routes = Array.from(routeSwitch?.querySelectorAll('a[href]') || []);
  const currentRoute = routes.findIndex(link => link.getAttribute('aria-current') === 'page');
  let busy = false, animation = null, navigationTimer = null;

  function reducedMotion() {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  }
  function slideIn(target, direction) {
    const targets = (Array.isArray(target) ? target : [target]).filter(node => typeof node.animate === 'function');
    if (reducedMotion() || !targets.length) return;
    busy = true;
    try {
      const running = targets.map(node => node.animate([
        { transform: `translateX(${direction * 100}%)` },
        { transform: 'translateX(0)' }
      ], { duration: 260, easing: 'cubic-bezier(.22,.61,.36,1)' }));
      const current = {
        cancel: () => running.forEach(item => item.cancel()),
        finished: Promise.all(running.map(item => item.finished))
      };
      animation = current;
      current.finished.catch(() => {}).finally(() => {
        if (animation === current) { animation = null; busy = false; }
      });
    } catch { busy = false; }
  }
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    clearTimeout(navigationTimer);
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
      const textBlocks = Array.from(surface.querySelectorAll('.stop-heading, .stop-body'));
      slideIn(textBlocks.length ? textBlocks : surface, direction);
    });
  }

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
      if (Math.abs(left) >= 60 && Math.abs(left) > vertical * 1.5) {
        navigate(left > 0 ? 1 : -1);
      }
    }, { passive: true });

    surface.addEventListener('touchcancel', cancel, { passive: true });
  }
})();

