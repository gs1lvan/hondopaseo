/* Three complete design systems, shared by every route and restored before paint. */
'use strict';
(() => {
  const KEY = 'hondopaseo.appearance.v1';
  const root = document.documentElement;
  const skins = [
    {id:'esencial',name:'Esencial',description:'Espacio, luz y lo esencial. Títulos finos e iconos sintéticos.',layout:'essential',font:'HP Essential',icons:'line',bg:'#fafbf9',ink:'#303630',accent:'#58684b'},
    {id:'cuaderno',name:'Cuaderno prestado',description:'Un diario ilustrado. Acuarelas, recortes y apuntes al margen.',layout:'journal',font:'HP Caveat',icons:'sketch',bg:'#fbf8f2',ink:'#484741',accent:'#5b635b'},
    {id:'patrimonio',name:'Patrimonio',description:'Una guía institucional limpia. Serif fina, azul tinta y grandes blancos.',layout:'heritage',font:'HP Heritage',icons:'institutional',bg:'#ffffff',ink:'#292b2d',accent:'#203449'}
  ];
  // Old styles migrate to their closest current family. No obsolete cards remain.
  const legacy = {original:'esencial',sobremesa:'cuaderno',pinos:'esencial',noche:'cuaderno',diario:'cuaderno',guia:'esencial',ventana:'esencial',recuerdos:'cuaderno',cartel:'cuaderno',cero:'esencial',fanzine:'cuaderno',sello:'cuaderno'};
  function readPreference(value) {
    // First visit: Cuaderno in light mode. Saved user choices take precedence.
    const result = {skin:'cuaderno',modes:{}};
    if (!value || typeof value !== 'object') return result;
    const id = legacy[value.skin] || value.skin;
    if (skins.some(s => s.id === id)) result.skin = id;
    if (value.modes && typeof value.modes === 'object' && !Array.isArray(value.modes)) {
      Object.entries(legacy).forEach(([oldId,newId]) => {
        if (['light','dark'].includes(value.modes[oldId])) result.modes[newId] = value.modes[oldId];
      });
      skins.forEach(s => {if (['light','dark'].includes(value.modes[s.id])) result.modes[s.id] = value.modes[s.id];});
      if (legacy[value.skin] && ['light','dark'].includes(value.modes[value.skin])) result.modes[id] = value.modes[value.skin];
    }
    return result;
  }
  let preference = readPreference(null);
  try {preference = readPreference(JSON.parse(localStorage.getItem(KEY)));} catch {}
  const modeFor = id => preference.modes[id] || 'light';
  function palette(skin, mode) {
    const dark = mode === 'dark';
    const colors = {
      esencial: dark ? ['#232824','#2b302b','#e2e6df','#bcc9af','#b8c0b5','#353d34','#4e594d'] : [skin.bg,'#ffffff',skin.ink,skin.accent,'#60685e','#eef1eb','#dce2d8'],
      cuaderno: dark ? ['#272b2a','#303534','#eee7da','#c4cdbd','#c3c0b3','#3c4038','#55594f'] : [skin.bg,'#fffdf7',skin.ink,skin.accent,'#747168','#f3ead7','#d9d1c1'],
      patrimonio: dark ? ['#20272f','#252d36','#e0e0dc','#c2cfdd','#bcc3c9','#2d3742','#47525e'] : [skin.bg,'#ffffff',skin.ink,skin.accent,'#53585d','#f3f5f7','#e0e5e9']
    }[skin.id];
    const [bg,surface,ink,accent,muted,pale,line] = colors;
    const body = skin.id === 'cuaderno' ? '"HP Reading", Georgia, serif' : skin.id === 'patrimonio' ? '"HP Reading", Georgia, serif' : '"HP Essential", system-ui, sans-serif';
    return {'--hp-bg':bg,'--hp-surface':surface,'--ink':ink,'--hp-accent':accent,'--blue':accent,'--blue-dark':accent,'--muted':muted,'--pale':pale,'--line':line,'--white':bg,'--hp-on-accent':dark?'#202720':'#ffffff','--warm':accent,'--serif':`"${skin.font}", ${skin.id === 'esencial' ? 'sans-serif' : skin.id === 'cuaderno' ? 'cursive' : 'serif'}`,'--sans':body,'--hp-body':body,'--hp-radius':skin.id === 'cuaderno'?'3px':'0px','--journal-blue':dark?'#6f9297':'#bed3d5','--journal-coral':dark?'#a97862':'#ebc5b5','--journal-sage':dark?'#7f956e':'#ccd3bc','--journal-ochre':dark?'#a18a56':'#ead6a2'};
  }
  function decorate(el, skin, mode) {
    el.dataset.hpSkin = skin.id; el.dataset.hpMode = mode; el.dataset.hpLayout = skin.layout; el.dataset.hpIcons = skin.icons;
    Object.entries(palette(skin,mode)).forEach(([key,value]) => el.style.setProperty(key,value));
    el.style.colorScheme = mode;
  }
  function persist() {try {localStorage.setItem(KEY,JSON.stringify(preference));} catch {}}
  function apply() {
    const skin = skins.find(s => s.id === preference.skin);
    decorate(root,skin,modeFor(skin.id));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',palette(skin,modeFor(skin.id))['--hp-bg']);
    if (document.body) {updateIcons(document.body,skin.icons);updateCopy();}
    document.dispatchEvent(new Event('hondopaseo:appearance-changed'));
  }
  const paths = {
    line:{stops:'<path d="M9 5h12M9 12h12M9 19h12"/><circle cx="3" cy="5" r="1"/><circle cx="3" cy="12" r="1"/><circle cx="3" cy="19" r="1"/>',map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3Zm7-3v17m6-14v17"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',eye:'<path d="M1 12S5 5 12 5s11 7 11 7-4 7-11 7S1 12 1 12Z"/><circle cx="12" cy="12" r="3"/>',walk:'<circle cx="14" cy="4" r="2"/><path d="m8 22 3-7-2-5 5-3 3 5 5 1M9 10l-5 4m7 1 6 7"/>'},
    sketch:{stops:'<path d="m10 4 12 1M9 12l13-1M10 20l11-1M2 3l4 1-1 3-3-1Zm0 8 4 1-1 3-3-1Zm1 8 3-1v4l-4-1"/>',map:'<path d="m2 6 7-4 6 4 7-3-1 17-6 2-7-4-6 3ZM9 3 8 18m7-12v16m-4-9 5-3m-4 0 3 5"/>',copy:'<path d="m8 8 14-1-1 15-14-1ZM6 16l-4 1L3 2l13 1v3"/>',eye:'<path d="M1 12Q11-4 23 12 12 28 1 12ZM9 10q5-4 6 3-4 5-6-3M4 3l1 3m7-5v4m9-2-2 3"/>',walk:'<path d="M12 2q6-1 3 5-6 1-3-5Zm-7 12 5-6 5 3 6 2M10 9l2 7-7 6m7-6 7 5"/>'},
    institutional:{stops:'<path d="M8 5h13M8 12h13M8 19h13"/><path d="M3 4v2m0 5v2m0 5v2"/>',map:'<path d="M18 9c0 5-6 12-6 12S6 14 6 9a6 6 0 1 1 12 0Z"/><circle cx="12" cy="9" r="2"/>',copy:'<path d="M8 8h13v13H8ZM4 16H3V3h13v1"/>',eye:'<path d="M2 12c6-8 14-8 20 0-6 8-14 8-20 0Z"/><circle cx="12" cy="12" r="3"/>',walk:'<circle cx="13" cy="4" r="1.5"/><path d="m9 22 3-7-2-5 4-3 3 6h4M10 10l-6 4m8 1 6 7"/>'}
  };
  const common = {
    home:'<path d="m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10"/>',
    saved:'<path d="M4 4h16v17l-8-4-8 4Z"/>',
    appearance:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/>',
    notes:'<path d="M5 3h14v18H5ZM8 8h8M8 12h8M8 16h5"/>',
    settings:'<path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
    heart:'<path d="M12 21 3 12C-3 4 7-1 12 6c5-7 15-2 9 6Z"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    prev:'<path d="m14 5-7 7 7 7"/>', next:'<path d="m10 5 7 7-7 7"/>',
    note:'<path d="M12 3v18M3 12h18M6 6l12 12M6 18 18 6"/>'
  };
  function icons(style,type) {
    const path = paths[style][type] || common[type] || common.note;
    // Hand-drawn controls use a genuinely irregular outline, including the menu.
    const transform = style === 'sketch' && common[type] ? ' transform="translate(1 0) rotate(-4 12 12) skewX(-5)"' : '';
    return `<svg class="hp-vector hp-vector-${style}" viewBox="0 0 24 24" aria-hidden="true"><g${transform}>${path}</g></svg>`;
  }
  function replaceIcon(el,style,type) {
    const svg = icons(style,type), old = el.querySelector('svg');
    if (old) old.outerHTML = svg; else el.insertAdjacentHTML('afterbegin',svg);
  }
  function updateIcons(scope,style) {
    const selectors = {'#listButton, [data-open-stops]':'stops','#mapButton, #homeMapButton, [data-open-map]':'map','#copyStopName':'copy','.look-box':'eye','#walkingLink':'walk'};
    for (const [selector,type] of Object.entries(selectors)) scope.querySelectorAll(selector).forEach(el => replaceIcon(el,style,type));
    scope.querySelectorAll('.hp-menu-item').forEach(el => {
      const slot = el.querySelector('.hp-menu-icon'); if (!slot) return;
      const label = el.querySelector('strong')?.textContent || '';
      const type = el.id === 'hpExperienceButton' ? 'walk' : el.id === 'hpSavedToggle' ? 'saved' : ['hpRouteHome','hpAppHome'].includes(el.id) ? 'home' : el.id === 'hpAppearanceButton' ? 'appearance' : label.includes('Favoritos') ? 'heart' : label.includes('notas') ? 'notes' : 'settings';
      slot.innerHTML = icons(style,type);
    });
    scope.querySelectorAll('.close-button').forEach(el => {el.innerHTML = icons(style,'close');});
    scope.querySelectorAll('.note-icon').forEach(el => {el.innerHTML = icons(style,'note');});
  }
  const words = {
    esencial: ['Historia del lugar','Fíjate en…','El lugar y su entorno','Anterior','Siguiente','En esta parada','Fotografías y fuentes'],
    cuaderno: ['Apuntes del lugar','Fíjate en…','Una mirada más','Anterior','Siguiente','En este rincón','De dónde sale este cuaderno'],
    patrimonio: ['Historia y contexto','Detalles del lugar','Contexto cultural','Anterior','Siguiente','Lugares de interés','Fotografías y fuentes']
  };
  let originalHeroTitle;
  function updateCopy() {
    const selectors = ['.story-block>.eyebrow','.look-box h2','.visit-block h2','#prevButton','#nextButton','#stopPlaces>h2','#creditsButton'];
    selectors.forEach((selector,i) => document.querySelectorAll(selector).forEach(el => {el.textContent = words[preference.skin][i];}));
    const heroTitle=document.querySelector('.hero h1');
    if(heroTitle){
      if(originalHeroTitle===undefined)originalHeroTitle=heroTitle.innerHTML;
      if(preference.skin==='cuaderno')heroTitle.textContent=document.body.dataset.routeName||(document.body.dataset.route==='ricote'?'Valle de Ricote':'Cartagena');
      else if(heroTitle.innerHTML!==originalHeroTitle)heroTitle.innerHTML=originalHeroTitle;
    }
    const start = document.getElementById('startButton');
    if (start) {
      const continuing = start.dataset.hpStarted === 'true';
      start.textContent = continuing ? 'Continuar ruta' : 'Iniciar ruta';
    }
  }
  apply();
  document.addEventListener('hondopaseo:content',() => {updateCopy();});
  document.addEventListener('hondopaseo:menu-ready',() => updateIcons(document.body,skins.find(s => s.id === preference.skin).icons));
  document.addEventListener('DOMContentLoaded',() => {
    apply();
    const dialog = document.createElement('dialog');
    dialog.id = 'appearanceDialog';dialog.className = 'appearance-dialog';dialog.setAttribute('aria-labelledby','appearanceTitle');
    dialog.innerHTML = `<header class="appearance-header"><div><p class="eyebrow">A TU RITMO, A TU MANERA</p><h2 id="appearanceTitle">Apariencia</h2><p>Tres maneras de mirar. Elige un estilo y su versión clara u oscura.</p></div><button type="button" class="close-button" aria-label="Cerrar apariencia">✕</button></header><p id="appearanceStatus" class="appearance-status" role="status" aria-live="polite"></p><div class="appearance-grid"></div>`;
    document.body.append(dialog);
    const grid = dialog.querySelector('.appearance-grid');
    const photo = document.body.dataset.previewPhoto || (document.body.dataset.route === 'ricote' ? 'assets/ricote-ricote.webp' : 'assets/cartagena-01-puerto.webp');
    const title = document.body.dataset.routeName || (document.body.dataset.route === 'ricote' ? 'Valle de Ricote' : 'Cartagena a pie');
    skins.forEach(skin => {
      const card = document.createElement('article');card.className = 'skin-card';card.dataset.skinId = skin.id;
      const heading = `skin-title-${skin.id}`;card.setAttribute('aria-labelledby',heading);
      card.innerHTML = `<div class="skin-preview" aria-hidden="true"><div class="mini-brand"><img class="mini-app-logo" src="assets/icon-port-48.png" alt="" width="28" height="28"> <span>HondoPaseo</span></div><div class="mini-photo" style="background-image:url('${photo}')"></div><h3 class="mini-title">${title}</h3><span class="mini-copy">${skin.id === 'cuaderno' ? 'Apuntes para disfrutar sin prisa.' : skin.id === 'patrimonio' ? 'Paisaje, historia y cultura.' : 'Tiempo para disfrutar.'}</span><div class="mini-tools"><span data-mini-icon="stops">Paradas</span><span data-mini-icon="map">Mapa</span></div><span class="mini-start">Iniciar ruta</span></div><div class="skin-card-body"><h3 id="${heading}">${skin.name}</h3><p>${skin.description}</p><div class="skin-mode" role="group" aria-label="Versión de ${skin.name}"><button type="button" data-mode="light" aria-pressed="false">Claro</button><button type="button" data-mode="dark" aria-pressed="false">Oscuro</button></div><button type="button" class="skin-apply">Aplicar estilo</button></div>`;
      card.querySelectorAll('[data-mini-icon]').forEach(el => el.insertAdjacentHTML('afterbegin',icons(skin.icons,el.dataset.miniIcon)));
      card.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click',() => {
        preference.modes[skin.id] = button.dataset.mode;persist();renderCard(card,skin);
        if (preference.skin === skin.id) {apply();announce(skin);}
      }));
      card.querySelector('.skin-apply').addEventListener('click',() => {
        preference.skin = skin.id;persist();apply();render();announce(skin);
      });
      grid.append(card);
    });
    function announce(skin) {dialog.querySelector('#appearanceStatus').textContent = `${skin.name} · ${modeFor(skin.id) === 'dark' ? 'Oscuro' : 'Claro'} aplicado.`;}
    function renderCard(card,skin) {
      decorate(card.querySelector('.skin-preview'),skin,modeFor(skin.id));
      card.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.mode === modeFor(skin.id))));
      const selected = preference.skin === skin.id;
      card.classList.toggle('is-selected',selected);
      const button = card.querySelector('.skin-apply');button.setAttribute('aria-pressed',String(selected));button.textContent = selected ? 'Estilo actual' : 'Aplicar estilo';
    }
    function render() {skins.forEach(s => renderCard(grid.querySelector(`[data-skin-id="${s.id}"]`),s));}
    render();
    let opener;
    document.addEventListener('hondopaseo:appearance',event => {
      opener = event.detail?.opener || document.activeElement;render();
      const skin = skins.find(s => s.id === preference.skin);announce(skin);
      if (!dialog.open) dialog.showModal();
    });
    dialog.querySelector('.close-button').addEventListener('click',() => dialog.close());
    dialog.addEventListener('click',event => {if(event.target === dialog){const r = dialog.getBoundingClientRect();if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)dialog.close();}});
    dialog.addEventListener('close',() => opener?.focus());
    window.addEventListener('storage',event => {
      if(event.key !== KEY) return;
      try {preference=readPreference(JSON.parse(event.newValue));apply();render();} catch {}
    });
  });
})();
