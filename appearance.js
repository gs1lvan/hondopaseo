/* HondoPaseo appearance catalogue. Loaded before paint, shared by every route. */
'use strict';
(() => {
  const KEY = 'hondopaseo.appearance.v1';
  const root = document.documentElement;
  const skins = [
    ['original','Original','La guía de siempre, junto al mar.','original','Georgia','line','#ffffff','#102e46','#166bb3'],
    ['cuaderno','Cuaderno de escapadas','Papel, oliva y pequeños descubrimientos.','editorial','HP Diario Serif','sketch','#f5f0e7','#303929','#495d35'],
    ['sobremesa','Sobremesa','Plazas al sol y sabor a pueblo.','editorial','HP Pueblo Serif','cutout','#fff4dc','#49271e','#a33c29'],
    ['pinos','Entre pinos','Una guía fresca para salir al verde.','split','HP Sans','geometric','#e7eddf','#183e2d','#315b3d'],
    ['noche','Noche en ruta','Una pausa cálida, también al anochecer.','immersive','HP Diario Serif','badge','#f8efd9','#3a3324','#825d1c'],
    ['diario','Diario de viaje','Fotos, anotaciones y recuerdos del camino.','journal','HP Diario Serif','sketch','#f6efdf','#3c2b21','#a3432c'],
    ['guia','Guía de bolsillo','Directa, gráfica y fácil de consultar.','guide','HP Condensed','cutout','#f7f7eb','#183a2a','#245435'],
    ['ventana','Ventana al paisaje','La fotografía te invita a entrar.','immersive','HP Sans','line','#f3f6f3','#153b3e','#1c6266'],
    ['recuerdos','Mapa de recuerdos','Pueblos ilustrados y pausas compartidas.','illustrated','HP Pueblo Serif','badge','#fff7eb','#25314b','#ac4837'],
    ['cartel','Cartel de pueblo','Letras de cartel y recortes con carácter.','poster','HP Cartel','cutout','#fff0bc','#2c201a','#b52b15'],
    ['cero','Kilómetro cero','Contraste, geometría y fuerza gráfica.','brutal','HP Condensed','geometric','#faf9f2','#171c17','#d1ed00'],
    ['fanzine','Fanzine viajero','Collage, rotulador y ganas de descubrir.','zine','HP Fanzine','sketch','#fff8ec','#192d77','#e85c00'],
    ['sello','Sello de aventura','Emblemas para las escapadas en familia.','badge','HP Cartel','badge','#f3e8ef','#3f253b','#476d4c']
  ].map(([id,name,description,layout,font,icons,bg,ink,accent]) => ({id,name,description,layout,font,icons,bg,ink,accent}));
  let preference = {skin:'original', modes:{}};
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    if (stored && skins.some(s => s.id === stored.skin)) {
      preference.skin = stored.skin;
      if (stored.modes && typeof stored.modes === 'object' && !Array.isArray(stored.modes)) {
        skins.forEach(s => {if (['light','dark'].includes(stored.modes[s.id])) preference.modes[s.id] = stored.modes[s.id];});
      }
    }
  } catch { /* Storage can be unavailable in private or downloaded copies. */ }
  const modeFor = id => preference.modes[id] || (id === 'noche' || id === 'sello' ? 'dark' : 'light');
  function contrastText(hex) {
    const rgb = hex.slice(1).match(/../g).map(v => parseInt(v,16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
    const luminance = .2126*rgb[0] + .7152*rgb[1] + .0722*rgb[2];
    return (luminance+.05)/.05 > 1.05/(luminance+.05) ? '#111811' : '#ffffff';
  }
  function palette(skin, mode) {
    const dark = mode === 'dark';
    const ink = dark ? '#f5efdf' : skin.ink;
    const accent = dark ? ({cero:'#d1ed00',cartel:'#ffad7c',fanzine:'#ffac68',sello:'#b6dcb1',noche:'#e9c577',recuerdos:'#ffc19a',ventana:'#9edcdb'}[skin.id] || '#c5d6a2') : skin.accent;
    const bg = dark ? ({sello:'#30202f',fanzine:'#111b38',ventana:'#102c2e',cartel:'#2d211b',noche:'#20251f'}[skin.id] || '#19231e') : skin.bg;
    return {'--hp-bg':bg,'--hp-surface':bg,'--ink':ink,'--hp-accent':accent,'--blue':skin.id === 'cero' && !dark ? skin.ink : accent,'--blue-dark':skin.id === 'cero' && !dark ? skin.ink : accent,'--muted':dark?'#c2c8bc':'#555e56','--pale':dark?'#303d33':'#e7e5d8','--line':dark?'#536351':'#bdbcae','--white':bg,'--hp-on-accent':contrastText(accent),'--warm':dark?'#efb084':'#a44a2c','--serif':`"${skin.font}", ${skin.font.includes('Sans') || skin.font.includes('Condensed') || skin.font.includes('Archivo') ? 'sans-serif' : 'serif'}`,'--sans':'"HP Sans", system-ui, sans-serif','--hp-radius':({guia:'0px',cero:'0px',cartel:'2px',fanzine:'5px',ventana:'30px',sello:'18px'}[skin.id] || '10px')};
  }
  function decorate(el, skin, mode) {
    el.dataset.hpSkin = skin.id; el.dataset.hpMode = mode; el.dataset.hpLayout = skin.layout; el.dataset.hpIcons = skin.icons;
    Object.entries(palette(skin,mode)).forEach(([key,value]) => el.style.setProperty(key,value));
    el.style.colorScheme = mode;
  }
  function persist() { try {localStorage.setItem(KEY,JSON.stringify(preference));} catch {} }
  function apply() {
    const skin = skins.find(s => s.id === preference.skin);
    decorate(root,skin,modeFor(skin.id));
    // Keep the original display and body fonts available as a familiar fallback.
    if (skin.id === 'original') {root.style.setProperty('--serif','Georgia, serif');root.style.setProperty('--sans','system-ui, sans-serif');}
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',palette(skin,modeFor(skin.id))['--hp-bg']);
    if (document.body) updateIcons(document.body,skin.icons);
  }
  // Distinct vector drawings rather than recolouring the same icon set.
  const paths = {
    line:{stops:'<path d="M9 5h12M9 12h12M9 19h12"/><circle cx="3" cy="5" r="1"/><circle cx="3" cy="12" r="1"/><circle cx="3" cy="19" r="1"/>',map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3Zm7-3v17m6-14v17"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',eye:'<path d="M1 12S5 5 12 5s11 7 11 7-4 7-11 7S1 12 1 12Z"/><circle cx="12" cy="12" r="3"/>',walk:'<circle cx="14" cy="4" r="2"/><path d="m8 22 3-7-2-5 5-3 3 5 5 1M9 10l-5 4m7 1 6 7"/>'},
    geometric:{stops:'<path d="M2 2h5v5H2Zm9 0h11v5H11ZM2 10h5v5H2Zm9 0h11v5H11ZM2 18h5v4H2Zm9 0h11v4H11Z"/>',map:'<path d="m2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3Zm6-3v17m8-14v17M11 8h2v5h-2Z"/>',copy:'<path d="M8 8h14v14H8ZM2 16V2h14M11 12h8m-8 5h8"/>',eye:'<path d="m2 12 5-7h10l5 7-5 7H7ZM9 9h6v6H9Z"/>',walk:'<path d="M11 2h5v5h-5ZM3 12l7-3h5l4 4h3M10 9v7l-6 6m6-6h5l4 6"/>'},
    sketch:{stops:'<path d="m10 4 12 1M9 12l13-1M10 20l11-1M2 3l4 1-1 3-3-1Zm0 8 4 1-1 3-3-1Zm1 8 3-1v4l-4-1"/>',map:'<path d="m2 6 7-4 6 4 7-3-1 17-6 2-7-4-6 3ZM9 3 8 18m7-12v16m-4-9 5-3m-4 0 3 5"/>',copy:'<path d="m8 8 14-1-1 15-14-1ZM6 16l-4 1L3 2l13 1v3"/>',eye:'<path d="M1 12Q11-4 23 12 12 28 1 12ZM9 10q5-4 6 3-4 5-6-3M4 3l1 3m7-5v4m9-2-2 3"/>',walk:'<path d="M12 2q6-1 3 5-6 1-3-5Zm-7 12 5-6 5 3 6 2M10 9l2 7-7 6m7-6 7 5"/>'},
    cutout:{stops:'<path d="M2 2h6v6H2Zm9 1h11v4H11ZM2 10h6v6H2Zm9 1h11v4H11ZM2 18h6v5H2Zm9 1h11v4H11Z"/>',map:'<path fill-rule="evenodd" d="m1 5 7-4 8 4 7-4v18l-7 4-8-4-7 4Zm6 0v12l2 1V4Zm8 2v12l2 1V6Z"/>',copy:'<path fill-rule="evenodd" d="M7 7h16v16H7Zm4 4v8h8v-8ZM1 1h15v4H5v11H1Z"/>',eye:'<path fill-rule="evenodd" d="M0 12Q12-4 24 12 12 28 0 12Zm7 0a5 5 0 1 0 10 0 5 5 0 0 0-10 0Z"/>',walk:'<circle cx="14" cy="3" r="3"/><path d="m10 7 7 1 2 5h5v3h-7l-3-4-1 4 6 6-3 2-6-7-5 7-3-2 6-9-1-2-4 4-3-2Z"/>'},
    badge:{stops:'<path fill-rule="evenodd" d="M2 23V10l7-6 5 4V1h5v11l3 2v9ZM5 12v8h3v-8Zm7 2v6h3v-6Zm5 2v4h2v-4Z"/>',map:'<path fill-rule="evenodd" d="m1 4 7-3 8 3 7-3v19l-7 3-8-3-7 3Zm3 3v11l4-2 8 3 4-2V6l-4 2-8-3Zm6 1h3v3h-3Zm4 5h3v3h-3Z"/>',copy:'<path fill-rule="evenodd" d="M6 7h17v16H6Zm4 4v8h9v-8ZM1 1h16v4H4v12H1Z"/>',eye:'<path fill-rule="evenodd" d="M0 12 6 4h12l6 8-6 8H6Zm7 0a5 5 0 1 0 10 0 5 5 0 0 0-10 0Z"/>',walk:'<circle cx="14" cy="3" r="3"/><path d="m9 7 7 1 4 5h4v4h-7l-3-4-1 4 6 5-3 2-6-6-4 6-4-2 6-8-1-2-4 3-3-3Z"/>'}
  };
  const icons = (style,type) => `<svg class="hp-vector hp-vector-${style}" viewBox="0 0 24 24" aria-hidden="true">${paths[style][type]}</svg>`;
  function updateIcons(scope,style) {
    const selectors = {'#listButton, [data-open-stops]':'stops','#mapButton, #homeMapButton, [data-open-map]':'map','#copyStopName':'copy','.look-box':'eye','#walkingLink':'walk'};
    for (const [selector,type] of Object.entries(selectors)) scope.querySelectorAll(selector).forEach(el => {
      const old = el.querySelector('svg');
      if (old) old.outerHTML = icons(style,type); else el.insertAdjacentHTML('afterbegin',icons(style,type));
    });
  }
  apply();
  const illustration = `<svg class="hp-village-art" viewBox="0 0 500 210" aria-hidden="true"><g fill="var(--pale)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"><path d="M34 170v-70l51-36 51 36v70Z"/><path d="m23 102 62-45 62 45"/><path d="M66 170v-40h36v40M163 170V80l48-33 48 33v90Z"/><path d="M185 70V24h26v28M191 34h14M290 171v-55l43-29 44 29v55Z"/></g><g fill="var(--blue)"><path d="m394 174 23-45h-11l22-43h-10l20-42 21 42h-10l21 43h-11l22 45Z"/><circle cx="158" cy="185" r="8"/><circle cx="275" cy="192" r="8"/><circle cx="375" cy="184" r="8"/></g><path d="M34 189h101m178 11h34" stroke="var(--warm)" stroke-width="4" stroke-linecap="round"/></svg>`;
  document.addEventListener('DOMContentLoaded',() => {
    apply();
    const hero = document.querySelector('.hero');
    if (hero) hero.insertAdjacentHTML('beforeend',illustration);
    const dialog = document.createElement('dialog');
    dialog.id = 'appearanceDialog';dialog.className = 'appearance-dialog';dialog.setAttribute('aria-labelledby','appearanceTitle');
    dialog.innerHTML = `<header class="appearance-header"><div><p class="eyebrow">A TU RITMO, A TU MANERA</p><h2 id="appearanceTitle">Apariencia</h2><p>Elige tu estilo de paseo. Cada diseño tiene su versión clara y oscura.</p></div><button type="button" class="close-button" aria-label="Cerrar apariencia">✕</button></header><p id="appearanceStatus" class="appearance-status" role="status" aria-live="polite"></p><div class="appearance-grid"></div>`;
    document.body.append(dialog);
    const grid = dialog.querySelector('.appearance-grid');
    const photo = document.body.dataset.route === 'ricote' ? 'assets/ricote-ricote.webp' : 'assets/cartagena-01-puerto.webp';
    const title = document.body.dataset.route === 'ricote' ? 'Valle de Ricote' : 'Cartagena a pie';
    skins.forEach(skin => {
      const card = document.createElement('article');card.className = 'skin-card';card.dataset.skinId = skin.id;
      const heading = `skin-title-${skin.id}`;card.setAttribute('aria-labelledby',heading);
      card.innerHTML = `<div class="skin-preview" aria-hidden="true"><div class="mini-brand">HP <span>HondoPaseo</span></div><div class="mini-photo" style="background-image:url('${photo}')"></div><h3 class="mini-title">${title}</h3><span class="mini-copy">Pueblos, paseos y sobremesas.</span><div class="mini-art">${illustration}</div><div class="mini-tools"><span data-mini-icon="stops"></span><span data-mini-icon="map"></span></div><span class="mini-start">Iniciar paseo</span></div><div class="skin-card-body"><h3 id="${heading}">${skin.name}</h3><p>${skin.description}</p><div class="skin-mode" role="group" aria-label="Versión de ${skin.name}"><button type="button" data-mode="light" aria-pressed="false">Claro</button><button type="button" data-mode="dark" aria-pressed="false">Oscuro</button></div><button type="button" class="skin-apply">Aplicar estilo</button></div>`;
      card.querySelectorAll('[data-mini-icon]').forEach(el => el.innerHTML = icons(skin.icons,el.dataset.miniIcon));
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
      try {const value=JSON.parse(event.newValue);if(value && skins.some(s => s.id === value.skin)){preference.skin=value.skin;skins.forEach(s=>{if(['light','dark'].includes(value.modes?.[s.id]))preference.modes[s.id]=value.modes[s.id];else delete preference.modes[s.id];});apply();render();}} catch {}
    });
  });
})();
