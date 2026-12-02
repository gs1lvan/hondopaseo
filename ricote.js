'use strict';
const $ = id => document.getElementById(id);
let valley = null, photos = {}, visiblePlans = [], selectedPlan = null, valleyMap = null;
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
function node(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}
function link(label, url) {
  const a = node('a', '', label);
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  return a;
}
function photoFor(town) { return photos[valley.towns.find(t => t.name === town)?.slug]; }
function setPicture(img, photo) {
  img.src = photo.file; img.alt = photo.caption;
  img.onerror = () => { img.hidden = true; };
  img.hidden = false;
}
function filterURL() {
  const url = new URL(location.href);
  for (const [key, id] of [['pueblo', 'townFilter'], ['tipo', 'typeFilter'], ['q', 'planSearch']]) {
    const value = $(id).value;
    if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
  }
  return url;
}
function renderPlans({ sync = true } = {}) {
  const town = $('townFilter').value, type = $('typeFilter').value, term = normalize($('planSearch').value.trim());
  visiblePlans = valley.plans.filter(p => (!town || p.town === town) && (!type || p.types.includes(type)) &&
    (!term || normalize([p.title, p.town, p.summary, p.history, p.look, p.season, ...p.types].join(' ')).includes(term)));
  const root = $('townPlans'); root.replaceChildren();
  const towns = valley.towns.filter(t => visiblePlans.some(p => p.town === t.name));
  $('resultCount').textContent = `${visiblePlans.length} ${visiblePlans.length === 1 ? 'propuesta' : 'propuestas'} en ${towns.length} ${towns.length === 1 ? 'localidad' : 'localidades'}`;
  $('emptyPlans').hidden = visiblePlans.length > 0;
  for (const town of towns) {
    const plans = visiblePlans.filter(p => p.town === town.name);
    const section = node('section', 'town-section'); section.setAttribute('aria-labelledby', `town-${town.slug}`);
    const heading = node('div', 'town-heading'), img = node('img'); img.loading = 'lazy'; setPicture(img, photos[town.slug]);
    const titleBlock = node('div'), label = node('p', 'eyebrow', town.scope), title = node('h3', '', town.name);
    title.id = `town-${town.slug}`;
    titleBlock.append(label, title, node('p', '', `${plans.length} ${plans.length === 1 ? 'propuesta' : 'propuestas'} para elegir`));
    heading.append(img, titleBlock);
    const grid = node('div', 'plan-grid');
    for (const p of plans) {
      const card = node('button', 'plan-card'); card.type = 'button'; card.dataset.plan = p.id;
      card.setAttribute('aria-label', `Ver ${p.title}, ${p.town}`);
      card.append(node('span', 'plan-tag', p.types.join(' · ')), node('h4', '', p.title), node('p', '', p.summary),
        node('span', 'card-meta', `${p.effort} · ${p.cost}`), node('span', 'card-open', 'Ver el plan'));
      grid.append(card);
    }
    section.append(heading, grid); root.append(section);
  }
  if (sync) { const url = filterURL(); url.hash = ''; history.replaceState(null, '', url); }
}
function resetFilters() {
  $('filters').reset(); renderPlans();
}
function addPhotoCredit(target, photo) {
  target.append(node('p', '', `${photo.caption} · ${photo.author} · ${photo.license}`));
  target.append(link('Fotografía original', photo.source));
  if (photo.licenseUrl) target.append(link(photo.license, photo.licenseUrl));
  target.append(node('p', '', photo.adaptation));
}
function openPlan(id, { sync = true } = {}) {
  const p = valley.plans.find(p => p.id === id); if (!p) return;
  selectedPlan = p;
  const photo = photoFor(p.town);
  $('planTown').textContent = p.town;
  $('planTitle').textContent = p.title;
  $('planTypes').textContent = p.types.join(' · ');
  $('planSummary').textContent = p.summary;
  $('planHistory').textContent = p.history;
  $('planLook').textContent = p.look;
  $('planVisit').textContent = p.visit;
  $('planMeta').replaceChildren(...[p.effort, p.cost, p.season].map(v => node('span', '', v)));
  setPicture($('planPhoto'), photo);
  $('planPhotoCaption').textContent = `Imagen de contexto: ${photo.caption} · ${photo.author} · ${photo.license}`;
  $('planDirections').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapsQuery)}`;
  const sources = $('planSources'); sources.replaceChildren();
  for (const s of p.sources) sources.append(link(s.label, s.url));
  addPhotoCredit(sources, photo);
  $('planDialog').querySelector('details').open = false;
  const list = visiblePlans.some(v => v.id === p.id) ? visiblePlans : valley.plans;
  const position = list.findIndex(v => v.id === p.id);
  $('planPosition').textContent = `${position + 1} de ${list.length}`;
  $('previousPlan').disabled = position === 0;
  $('nextPlan').disabled = position === list.length - 1;
  $('previousPlan').onclick = () => openPlan(list[position - 1].id, { sync: true });
  $('nextPlan').onclick = () => openPlan(list[position + 1].id, { sync: true });
  if (!$('planDialog').open) $('planDialog').showModal();
  $('planDialog').scrollTop = 0;
  $('planTitle').focus({ preventScroll: true });
  document.title = `${p.title} · Valle de Ricote · HondoPaseo`;
  if (sync) { const url = filterURL(); url.hash = `plan-${p.id}`; history.replaceState(null, '', url); }
}
function clearPlanURL() {
  selectedPlan = null;
  const url = new URL(location.href); if (url.hash.startsWith('#plan-')) { url.hash = ''; history.replaceState(null, '', url); }
  document.title = 'Valle de Ricote · HondoPaseo';
}
function showTown(name) {
  $('townFilter').value = name; $('typeFilter').value = ''; $('planSearch').value = '';
  if ($('valleyMapDialog').open) $('valleyMapDialog').close();
  renderPlans(); $('explorar').scrollIntoView({ behavior: 'instant' }); $('townFilter').focus({ preventScroll: true });
}
function openMap() {
  if (!valley) return;
  $('valleyMapDialog').showModal();
  if (!window.L) { $('valleyMap').textContent = 'El mapa no se ha podido cargar. Usa los botones de pueblos o los enlaces de cada ficha.'; return; }
  if (!valleyMap) {
    valleyMap = L.map('valleyMap', { scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(valleyMap);
    for (const town of valley.towns) {
      const label = node('span', 'valley-map-pin');
      const marker = L.marker([town.lat, town.lon], { title: `Ver planes de ${town.name}`,
        icon: L.divIcon({ className: 'valley-marker', html: label, iconSize: [14, 14], iconAnchor: [7, 7] }) }).addTo(valleyMap);
      marker.bindTooltip(node('span', '', town.name), { direction: 'top', offset: [0, -8] });
      marker.on('click', () => showTown(town.name));
    }
  }
  setTimeout(() => { valleyMap.invalidateSize(); valleyMap.fitBounds(valley.towns.map(t => [t.lat, t.lon]), { padding: [45, 70] }); }, 80);
}
function buildCredits() {
  const root = $('valleyCreditsList'); root.replaceChildren();
  for (const town of valley.towns) {
    const group = node('div', 'credits-item'); group.append(node('h3', '', town.name));
    addPhotoCredit(group, photos[town.slug]); root.append(group);
  }
  const sourceHeading = node('h3', '', 'Información turística'); root.append(sourceHeading);
  const urls = new Set();
  for (const plan of valley.plans) for (const source of plan.sources) if (!urls.has(source.url)) {
    urls.add(source.url); root.append(link(`${source.label} · ${plan.title}`, source.url));
  }
  root.append(link('Coordenadas de localidades · Wikipedia', 'https://es.wikipedia.org/wiki/Valle_de_Ricote'));
}
function restoreURL() {
  const url = new URL(location.href);
  for (const [key, id] of [['pueblo', 'townFilter'], ['tipo', 'typeFilter'], ['q', 'planSearch']]) $(id).value = url.searchParams.get(key) || '';
  renderPlans({ sync: false });
  const hash = url.hash;
  if (hash.startsWith('#plan-')) openPlan(hash.slice(6), { sync: false });
  else if ($('planDialog').open) $('planDialog').close();
}
async function loadValley() {
  $('valleyError').hidden = true;
  try {
    const responses = await Promise.all([fetch('ricote.json'), fetch('ricote-photos.json')]);
    if (responses.some(r => !r.ok)) throw new Error('No se han recibido los datos de la guía');
    [valley, photos] = await Promise.all(responses.map(r => r.json()));
    $('townFilter').replaceChildren(new Option('Todos los pueblos', ''), ...valley.towns.map(t => new Option(t.name, t.name)));
    $('mapTownLinks').replaceChildren(...valley.towns.map(t => {
      const button = node('button', '', t.name); button.onclick = () => showTown(t.name); return button;
    }));
    for (const [id, names] of [['southDrive', ['Archena', 'Villanueva del Río Segura', 'Ulea', 'Ojós']], ['northDrive', ['Ojós', 'Ricote', 'Blanca', 'Abarán', 'Cieza']]]) {
      const points = names.map(name => `${name}, Murcia, España`);
      const url = new URL('https://www.google.com/maps/dir/');
      url.search = new URLSearchParams({ api: '1', origin: points[0], destination: points.at(-1), waypoints: points.slice(1, -1).join('|'), travelmode: 'driving' });
      $(id).href = url;
    }
    restoreURL(); buildCredits();
    $('openMap').disabled = false;
  } catch (error) {
    $('valleyError').hidden = false;
    $('resultCount').textContent = 'La guía no ha terminado de cargar.';
    console.error(error);
  }
}
$('filters').onsubmit = e => e.preventDefault();
$('townFilter').onchange = () => valley && renderPlans();
$('typeFilter').onchange = () => valley && renderPlans();
$('planSearch').oninput = () => valley && renderPlans();
$('resetFilters').onclick = () => valley && resetFilters();
$('emptyReset').onclick = resetFilters;
$('townPlans').onclick = e => { const card = e.target.closest('[data-plan]'); if (card) openPlan(card.dataset.plan); };
$('openMap').disabled = true;
$('openMap').onclick = openMap;
$('valleyCredits').onclick = () => $('valleyCreditsDialog').showModal();
$('retryLoad').onclick = loadValley;
$('closePlan').onclick = () => $('planDialog').close();
$('planDialog').addEventListener('close', clearPlanURL);
document.querySelectorAll('[data-valley-close]').forEach(b => b.onclick = () => $(b.dataset.valleyClose).close());
document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
}));
window.addEventListener('hashchange', () => valley && restoreURL());
window.addEventListener('popstate', () => valley && restoreURL());
loadValley();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
