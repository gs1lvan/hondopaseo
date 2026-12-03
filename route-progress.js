'use strict';
// Comportamiento común: progreso independiente por ruta y etiqueta de inicio por sesión.
window.HondoPaseo = Object.freeze({
  createProgress(route, { validate, legacyKey, decodeLegacy = value => value } = {}) {
    const key = `hondopaseo:${route}:progress`;
    let current = null, started = false;
    function read() {
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) {
          const value = JSON.parse(raw);
          if (validate(value)) return value;
        }
      } catch {}
      if (legacyKey) {
        try {
          const raw = localStorage.getItem(legacyKey);
          if (raw !== null && raw.trim() !== '') {
            const value = decodeLegacy(raw);
            if (validate(value)) return value;
          }
        } catch {}
      }
      return validate(current) ? current : null;
    }
    return Object.freeze({
      read,
      save(value) {
        if (!validate(value)) return;
        current = value;
        started = true;
        try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
      },
      updateButton(button, place = '') {
        button.textContent = started ? 'Continuar el paseo' : 'Iniciar paseo';
        button.title = place ? `${started ? 'Continuar' : 'Iniciar'} por ${place}` : '';
      }
    });
  }
});
