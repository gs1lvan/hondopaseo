'use strict';
// El progreso solo vive en esta instancia de la ruta, nunca entre entradas o recargas.
window.HondoPaseo = Object.freeze({
  createProgress(route, { validate } = {}) {
    let current = null, started = false;
    return Object.freeze({
      read() { return validate(current) ? current : null; },
      save(value) {
        if (!validate(value)) return;
        current = value;
        started = true;
      },
      reset() { current = null; started = false; },
      updateButton(button, place = '') {
        button.dataset.hpStarted = String(started);
        button.textContent = started ? 'Continuar el paseo' : 'Iniciar paseo';
        button.title = place ? `${started ? 'Continuar' : 'Iniciar'} por ${place}` : '';
      }
    });
  }
});
