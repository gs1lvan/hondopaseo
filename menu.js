'use strict';
(() => {
  const trigger = document.getElementById('hpMenuButton');
  if (!trigger) return;
  const triggers = [document.getElementById('hpHomeButton'), trigger].filter(Boolean);
  let menuOpener = trigger;
  const shell = trigger.parentElement;
  const routeId = document.body.dataset.route || 'home';
  const dropdown = document.createElement('nav');
  dropdown.id = 'hpMenu';
  dropdown.className = 'hp-dropdown';
  dropdown.setAttribute('aria-label', 'Menú de HondoPaseo');
  dropdown.hidden = true;
  dropdown.innerHTML = `
    <div class="hp-menu-heading"><span>HondoPaseo</span><small>A tu ritmo, a tu manera.</small></div>
    <a class="hp-menu-item hp-home-link" href="index.html" id="hpAppHome"><span class="hp-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-8h6v8"/></svg></span><span class="hp-menu-label"><strong>Inicio</strong></span></a>
    <button class="hp-menu-item hp-saved-toggle" id="hpSavedToggle" aria-expanded="false" aria-controls="hpSavedRoutes">
      <span class="hp-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3Z"/></svg></span>
      <span class="hp-menu-label"><strong>Rutas guardadas</strong><small>Las guías que ya tienes disponibles</small></span><span class="hp-menu-count">3</span>
    </button>
    <div id="hpSavedRoutes" class="hp-saved-routes" hidden>
      <a href="cartagena.html#inicio" data-hp-route="cartagena"><strong>Cartagena a pie</strong><small>Puerto, patrimonio y calles con historia</small></a>
      <a href="murcia.html#inicio" data-hp-route="murcia"><strong>Paseo por Murcia</strong><small>Plazas, patrimonio y jardines junto al Segura</small></a>
      <a href="ricote.html#inicio" data-hp-route="ricote"><strong>Valle de Ricote</strong><small>Pueblos, huerta y miradores</small></a>
    </div>
    <a class="hp-menu-item hp-home-link" href="#inicio" id="hpRouteHome">
      <span class="hp-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-8h6v8"/></svg></span><span class="hp-menu-label"><strong>Portada de esta ruta</strong></span>
    </a>
    <button type="button" class="hp-menu-item" id="hpExperienceButton" aria-haspopup="dialog" aria-controls="experienceDialog"><span class="hp-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="14" cy="4" r="2"/><path d="m8 22 3-7-2-5 5-3 3 5 5 1M9 10l-5 4m7 1 6 7"/></svg></span><span class="hp-menu-label"><strong>Explorar o empezar una ruta</strong><small>Cambiar cómo usas HondoPaseo</small></span></button>
    <button type="button" class="hp-menu-item" id="hpAppearanceButton" aria-haspopup="dialog" aria-controls="appearanceDialog"><span class="hp-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 0-4h-1a2 2 0 0 1 0-4h3a5 5 0 0 0 0-10Z"/><circle cx="7" cy="10" r="1"/><circle cx="11" cy="7" r="1"/><circle cx="16" cy="7" r="1"/></svg></span><span class="hp-menu-label"><strong>Apariencia</strong><small>Diseños y versiones clara y oscura</small></span></button>
    <p class="hp-ideas-heading">Ideas para más adelante</p>
    <button class="hp-menu-item hp-example" data-hp-idea="Aquí podrías guardar los lugares que más te gustan y volver a encontrarlos en cualquier ruta." aria-expanded="false" aria-controls="hpIdeaNote"><span class="hp-menu-icon" aria-hidden="true">♡</span><span class="hp-menu-label"><strong>Favoritos</strong><small>Tus rincones preferidos</small></span><span class="hp-example-badge">Ejemplo</span></button>
    <button class="hp-menu-item hp-example" data-hp-idea="Aquí podrías reunir paradas de distintas rutas para preparar tu próxima salida." aria-expanded="false" aria-controls="hpIdeaNote"><span class="hp-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 3v6m8-6v6M4 12h16"/></svg></span><span class="hp-menu-label"><strong>Mi próxima escapada</strong><small>Planes que te apetece hacer</small></span><span class="hp-example-badge">Ejemplo</span></button>
    <button class="hp-menu-item hp-example" data-hp-idea="Aquí podrías apuntar recuerdos, consejos y detalles de cada paseo." aria-expanded="false" aria-controls="hpIdeaNote"><span class="hp-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3h14v18H5ZM8 8h8M8 12h8M8 16h5"/></svg></span><span class="hp-menu-label"><strong>Mis notas</strong><small>Lo que quieres recordar</small></span><span class="hp-example-badge">Ejemplo</span></button>
    <button class="hp-menu-item hp-example" data-hp-idea="Aquí podrías elegir el tamaño del texto, el aspecto de la guía y otras preferencias." aria-expanded="false" aria-controls="hpIdeaNote"><span class="hp-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></svg></span><span class="hp-menu-label"><strong>Ajustes</strong><small>La guía a tu gusto</small></span><span class="hp-example-badge">Ejemplo</span></button>
    <div id="hpIdeaNote" class="hp-idea-note" role="status" hidden></div>`;
  shell.append(dropdown);
  document.dispatchEvent(new Event('hondopaseo:menu-ready'));
  const savedToggle = document.getElementById('hpSavedToggle');
  const savedRoutes = document.getElementById('hpSavedRoutes');
  const ideaNote = document.getElementById('hpIdeaNote');
  const current = dropdown.querySelector(`[data-hp-route="${routeId}"]`);
  current?.setAttribute('aria-current', 'page');
  if (!current) {
    document.getElementById('hpRouteHome').hidden = true;
    document.getElementById('hpAppHome').setAttribute('aria-current', 'page');
    document.getElementById('hpAppHome').addEventListener('click', event => {
      event.preventDefault();closeMenu();window.scrollTo({top:0,behavior:'instant'});
    });
  }
  function updateTriggers(opening) {
    triggers.forEach(button => {
      button.setAttribute('aria-expanded', String(opening));
      button.setAttribute('aria-label', `${opening ? 'Cerrar' : 'Abrir'} menú de HondoPaseo`);
    });
  }
  function closeMenu({ focus = false } = {}) {
    dropdown.hidden = true;
    updateTriggers(false);
    if (focus) menuOpener.focus();
  }
  triggers.forEach(button => button.addEventListener('click', () => {
    menuOpener = button;
    const opening = dropdown.hidden;
    dropdown.hidden = !opening;
    updateTriggers(opening);
  }));
  document.getElementById('hpAppearanceButton').addEventListener('click', () => {
    closeMenu();
    document.dispatchEvent(new CustomEvent('hondopaseo:appearance', {detail: {opener: menuOpener}}));
  });
  document.getElementById('hpExperienceButton').addEventListener('click', () => {
    closeMenu();window.HondoExperience?.openChooser(menuOpener);
  });
  savedToggle.addEventListener('click', () => {
    savedRoutes.hidden = !savedRoutes.hidden;
    savedToggle.setAttribute('aria-expanded', String(!savedRoutes.hidden));
  });
  dropdown.querySelectorAll('[data-hp-idea]').forEach(button => button.addEventListener('click', () => {
    const opening = button.getAttribute('aria-expanded') !== 'true';
    dropdown.querySelectorAll('[data-hp-idea]').forEach(item => item.setAttribute('aria-expanded', 'false'));
    button.setAttribute('aria-expanded', String(opening));
    ideaNote.hidden = !opening;
    ideaNote.textContent = opening ? `Idea de ejemplo: ${button.dataset.hpIdea}` : '';
    if (opening) ideaNote.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }));
  function routeHome(event) {
    event.preventDefault();
    closeMenu();
    document.dispatchEvent(new Event('hondopaseo:home'));
  }
  if (current) {
    document.getElementById('hpRouteHome').addEventListener('click', routeHome);
    current.addEventListener('click', routeHome);
  }
  document.addEventListener('pointerdown', event => { if (!shell.contains(event.target)) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !dropdown.hidden) { event.preventDefault(); closeMenu({ focus: true }); }
  });
  shell.addEventListener('focusout', event => {
    if (event.relatedTarget && !shell.contains(event.relatedTarget)) closeMenu();
  });
})();
