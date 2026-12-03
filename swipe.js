'use strict';
(() => {
  const surface = document.getElementById('guideView') || document.getElementById('planDialog');
  const next = document.getElementById('nextButton') || document.getElementById('nextPlan');
  if (!surface || !next) return;

  const interactive = 'a, button, input, textarea, select, summary, details, [contenteditable="true"], [role="slider"], .leaflet-container';
  let gesture = null;
  surface.style.touchAction = 'pan-y pinch-zoom';

  function available() {
    return !surface.hidden && (surface.tagName !== 'DIALOG' || surface.open) && !next.disabled &&
      !Array.from(document.querySelectorAll('dialog[open]')).some(dialog => dialog !== surface);
  }
  function cancel() { gesture = null; }
  function hasSelection() { return window.getSelection?.()?.isCollapsed === false; }
  surface.addEventListener('touchstart', event => {
    cancel();
    if (!available() || event.touches.length !== 1 || event.target.closest(interactive) || hasSelection()) return;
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
    if (!start || event.touches.length || !available() || hasSelection()) return;
    const touch = Array.from(event.changedTouches).find(touch => touch.identifier === start.id);
    if (!touch || Date.now() - start.started > 1200) return;
    const left = start.x - touch.clientX, vertical = Math.abs(touch.clientY - start.y);
    if (left >= 60 && left > vertical * 1.5) next.click();
  }, { passive: true });

  surface.addEventListener('touchcancel', cancel, { passive: true });
})();
