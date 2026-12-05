'use strict';
// Keep previously shared Cartagena stop links working after adding the new home.
if (/^#(?:parada-\d+|plan-.+)$/.test(location.hash)) {
  location.replace(`cartagena.html${location.search}${location.hash}`);
}
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
