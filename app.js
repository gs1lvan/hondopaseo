'use strict';
const $=id=>document.getElementById(id);
const routeId=document.body.dataset.route||'cartagena';
const homeTitle=document.title;
const dataFile=document.body.dataset.guide||'data.json';
const photosFile=document.body.dataset.photos||'photos.json';
let guide=null,photos={},index=0,mode='home',map=null,markers=[],mapSelected=0,userMarker=null,routeLine=null;
const progress=HondoPaseo.createProgress(routeId,{
  validate:value=>Number.isInteger(value)&&value>=0&&value<(guide?.stops.length||0)
});
function remember(value){progress.save(value);}
function readSavedIndex(){return progress.read();}
function savedIndex(){return readSavedIndex()??0;}
function stopFromHash(){
  const match=location.hash.match(/^#parada-(\d+)$/);
  if(match&&Number(match[1])>=1&&Number(match[1])<=guide.stops.length)return Number(match[1])-1;
  if(location.hash.startsWith('#plan-')){
    const oldId=location.hash.slice(6);
    const position=guide.stops.findIndex(stop=>stop.places?.some(place=>place.id===oldId));
    if(position>=0)return position;
  }
  return null;
}
function resetRoute(){progress.reset();index=0;showHome();}
function moveStop(direction){
  if(!guide||guide.stops.length<2)return;
  const total=guide.stops.length;
  openStop((index+direction+total)%total);
}
function categoryAt(i){return guide.stops[i].category||'Descubrir';}
function isCircular(){return guide.circular!==false;}
function photoAt(i){return photos[String(guide.stops[i].id)]||null;}
function photosFor(i){const main=photoAt(i);return main?[main,...(main.gallery||[])].filter(photo=>photo.file):[];}
function watercolorMode(){return document.documentElement.dataset.hpSkin==='cuaderno';}
function photoSource(photo,thumbnail=false){
  if(watercolorMode()&&photo?.watercolorFile)return thumbnail?(photo.watercolorThumbnail||photo.watercolorFile):photo.watercolorFile;
  return thumbnail?(photo?.thumbnail||photo?.file||''):(photo?.file||'');
}
function photoDescription(photo,fallback=''){
  const caption=photo?.caption||fallback;
  return watercolorMode()&&photo?.watercolorFile?`Acuarela · ${caption}`:caption;
}
function imageFor(i){return photoSource(photoAt(i))||photoSource(photoAt(0));}
function simpleTitle(i){return guide.stops[i].title.split(' · ')[0];}
function cleanTitle(i){const a=guide.stops[i].title.split(' · ');return {title:a[0],subtitle:a.slice(1).join(' · ')};}
let routePositionDots=[],routePositionMarker=null;
function buildRoutePosition(){
  const target=$('routePosition'),svg=$('routePositionDiagram');
  if(!target||!svg)return;
  const stops=guide.stops;
  target.hidden=!stops.length||stops.some(stop=>!Number.isFinite(stop.lat)||!Number.isFinite(stop.lon));
  if(target.hidden)return;
  // Keep north up and the route's overall shape in a small, street-free diagram.
  const longitudeScale=Math.cos(stops.reduce((sum,stop)=>sum+stop.lat,0)/stops.length*Math.PI/180);
  const coordinates=stops.map(stop=>[stop.lon*longitudeScale,-stop.lat]);
  const xs=coordinates.map(point=>point[0]),ys=coordinates.map(point=>point[1]);
  const minX=Math.min(...xs),minY=Math.min(...ys);
  const width=Math.max(...xs)-minX,height=Math.max(...ys)-minY;
  const scale=Math.min(88/(width||1e-9),72/(height||1e-9));
  const points=coordinates.map(([x,y])=>[56+(x-minX-width/2)*scale,48+(y-minY-height/2)*scale]);
  // Open up close clusters so every stop remains visible beside the active halo.
  for(let pass=0;pass<40;pass++){
    for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
      const a=points[i],b=points[j],dx=b[0]-a[0],dy=b[1]-a[1],distance=Math.hypot(dx,dy);
      if(distance>=10)continue;
      const ux=distance?dx/distance:1,uy=distance?dy/distance:0,push=(10-distance)/2;
      a[0]-=ux*push;a[1]-=uy*push;b[0]+=ux*push;b[1]+=uy*push;
    }
    points.forEach(point=>{point[0]=Math.max(9,Math.min(103,point[0]));point[1]=Math.max(9,Math.min(87,point[1]));});
  }
  const element=(name,attributes)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attributes).forEach(([key,value])=>node.setAttribute(key,String(value)));
    return node;
  };
  svg.replaceChildren();
  if((guide.travelMode||'walking')==='walking'&&points.length>1){
    const path=points.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ')+(isCircular()?' Z':'');
    svg.append(element('path',{d:path,class:'route-position-line'}));
  }
  routePositionDots=points.map(([cx,cy],i)=>{
    const dot=element('circle',{cx,cy,r:2.7,class:'route-position-dot','data-stop':i+1});
    svg.append(dot);return dot;
  });
  // Draw the current position last so it stays visible where stops are close.
  routePositionMarker=element('g',{class:'route-position-marker'});
  routePositionMarker.append(element('circle',{r:7,class:'route-position-halo'}),element('circle',{r:4,class:'route-position-current'}));
  svg.append(routePositionMarker);
}
function updateRoutePosition(){
  if(!routePositionMarker||!routePositionDots[index])return;
  routePositionDots.forEach((dot,i)=>{
    dot.classList.toggle('is-passed',i<index);
    dot.classList.toggle('is-current',i===index);
  });
  const dot=routePositionDots[index];
  routePositionMarker.setAttribute('transform',`translate(${dot.getAttribute('cx')} ${dot.getAttribute('cy')})`);
  $('routePosition').setAttribute('aria-label',`Abrir mapa: ${simpleTitle(index)}, parada ${index+1} de ${guide.stops.length}`);
}
const photoTransitions=new WeakMap();
function setTransitionPhoto(img,i,photo=photoAt(i)){
  img.dataset.routePhoto=String(i);
  const prior=photoTransitions.get(img);
  prior?.animation?.cancel();
  const retained=prior?.previous;
  if(prior)prior.previous=null;
  const state={previous:null,animation:null,loadedSource:null,failed:false};
  photoTransitions.set(img,state);
  if(img.complete&&img.naturalWidth>0&&img.getAttribute('src')){
    retained?.remove();
    const previous=img.cloneNode(false);
    ['id','data-photo-loading','data-route-photo','role','tabindex','aria-label','aria-haspopup','aria-controls'].forEach(name=>previous.removeAttribute(name));
    previous.className=img.id==='heroPhoto'?'hero-photo-previous':'stop-photo-previous';previous.alt='';
    previous.setAttribute('aria-hidden','true');
    img.before(previous);state.previous=previous;
  }else if(retained)state.previous=retained;
  img.dataset.photoLoading='true';
  img.alt=photoDescription(photo,simpleTitle(i));
  const cleanup=()=>{state.previous?.remove();state.previous=null;state.animation=null;};
  const loaded=()=>{
    const source=img.src;
    if(state.loadedSource===source)return;
    state.loadedSource=source;
    const reveal=()=>{
      if(state.failed||photoTransitions.get(img)!==state||img.src!==source)return;
      img.dataset.photoLoading='false';
      if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||typeof img.animate!=='function'){cleanup();return;}
      try{
        const animation=img.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-in-out'});
        state.animation=animation;
        animation.finished.then(cleanup,cleanup);
      }catch{cleanup();}
    };
    if(typeof img.decode==='function')img.decode().then(reveal,reveal);else reveal();
  };
  img.onload=loaded;
  let fallback=false;
  img.onerror=()=>{
    if(photoTransitions.get(img)!==state)return;
    if(img.id==='stopPhoto'&&photo!==photoAt(i)){
      selectStopPhoto(0);showToast('No se ha podido cargar esa fotografía. Mostramos la principal.');return;
    }
    if(!fallback&&i!==0&&imageFor(0)){fallback=true;img.src=imageFor(0);}
    else{img.onerror=null;state.failed=true;img.dataset.photoLoading='true';cleanup();}
  };
  img.src=photoSource(photo)||imageFor(i);
  if(img.complete&&img.naturalWidth>0)loaded();
}
function setPhoto(img,i){
  img.dataset.routePhoto=String(i);
  if(img.id==='stopPhoto'||img.id==='heroPhoto'){setTransitionPhoto(img,i,img.id==='heroPhoto'?(guide.coverPhoto||photoAt(i)):photoAt(i));return;}
  img.alt=photoDescription(photoAt(i),simpleTitle(i));
  img.onerror=()=>{img.onerror=null;if(i!==0&&imageFor(0))img.src=imageFor(0);};
  img.src=imageFor(i);
}
const routeArrivalKey='hondopaseo:swipe-arrival';
function animateRoutePills(fromPath){
  if(typeof fromPath!=='string'||typeof window.getComputedStyle!=='function'||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  try{
    const nav=document.querySelector('.route-switch');
    const selected=nav?.querySelector('[aria-current="page"]');
    const normalize=path=>path.replace(/\/index\.html$/,'/');
    const previous=Array.from(nav?.querySelectorAll('a[href]')||[]).find(link=>
      normalize(new URL(link.href,location.href).pathname)===normalize(fromPath));
    if(!selected||!previous||selected===previous||
      typeof selected.animate!=='function'||typeof previous.animate!=='function')return;
    const colors=element=>{
      const style=window.getComputedStyle(element);
      return {backgroundColor:style.backgroundColor,color:style.color,borderColor:style.borderColor};
    };
    const active=colors(selected),idle=colors(previous);
    const timing={duration:320,easing:'ease-in-out'};
    previous.animate([active,idle],timing);
    selected.animate([idle,active],timing);
  }catch{}
}
function rememberRoutePhoto(event){
  if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const link=event.target.closest?.('.route-switch a[href], [data-hp-route]');
  if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
  try{
    const url=new URL(link.href,location.href);
    const normalize=path=>path.replace(/\/index\.html$/,'/');
    if(url.origin!==location.origin||normalize(url.pathname)===normalize(location.pathname))return;
    const img=$(mode==='guide'?'stopPhoto':'heroPhoto');
    const prior=photoTransitions.get(img);
    const photo=img.dataset.photoLoading==='true'?prior?.previous?.src:(img.currentSrc||img.src);
    const arrival={path:url.pathname,hash:url.hash,fromPath:location.pathname,time:Date.now()};
    if(photo){
      const source=new URL(photo,location.href);
      if(source.origin===location.origin&&source.pathname.match(/\.(webp|png|jpe?g|avif|gif|svg)$/i))arrival.photo=source.href;
    }
    sessionStorage.setItem(routeArrivalKey,JSON.stringify(arrival));
  }catch{}
}
function prepareRoutePhoto(){
  try{
    const saved=sessionStorage.getItem(routeArrivalKey);
    sessionStorage.removeItem(routeArrivalKey);
    const arrival=JSON.parse(saved);
    if(!arrival||arrival.path!==location.pathname||arrival.hash!==location.hash||
      !Number.isFinite(arrival.time)||Date.now()-arrival.time<0||Date.now()-arrival.time>10000||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    animateRoutePills(arrival.fromPath);
    if(!arrival.photo)return;
    const source=new URL(arrival.photo);
    if(source.origin!==location.origin||!source.pathname.match(/\.(webp|png|jpe?g|avif|gif|svg)$/i))return;
    const img=$('heroPhoto'),previous=img.cloneNode(false);
    previous.removeAttribute('id');previous.removeAttribute('data-photo-loading');
    previous.className='hero-photo-previous';previous.alt='';previous.setAttribute('aria-hidden','true');
    previous.src=source.href;img.before(previous);img.dataset.photoLoading='true';
    photoTransitions.set(img,{previous,animation:null});
  }catch{}
}
function showToast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>$('toast').hidden=true,3500);}
function copyWithSelection(text){
  const field=document.createElement('textarea');
  field.value=text;field.readOnly=true;field.tabIndex=-1;
  field.style.cssText='position:fixed;top:0;left:-9999px;font-size:16px;';
  const focused=document.activeElement,selection=window.getSelection();
  const ranges=selection?Array.from({length:selection.rangeCount},(_,i)=>selection.getRangeAt(i).cloneRange()):[];
  document.body.append(field);
  try{field.focus({preventScroll:true});field.select();field.setSelectionRange(0,text.length);return document.execCommand('copy');}
  finally{field.remove();focused?.focus({preventScroll:true});if(selection){selection.removeAllRanges();ranges.forEach(range=>selection.addRange(range));}}
}
async function copyStopName(){
  if(!guide)return;
  const name=simpleTitle(index);
  try{
    let copied=false;
    if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(name);copied=true;}catch{}}
    if(!copied)copied=copyWithSelection(name);
    showToast(copied?'Nombre copiado':'No se ha podido copiar. Mantén pulsado el nombre para seleccionarlo.');
  }catch{showToast('No se ha podido copiar. Mantén pulsado el nombre para seleccionarlo.');}
}
function closeDialogs(){document.querySelectorAll('dialog[open]:not(#experienceDialog)').forEach(d=>d.close());}
function externalLink(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener';return a;}
function appendPhotoCredit(target,photo){
  const credit=document.createElement('p');credit.textContent=`${photo.title?photo.title+' · ':''}${photo.author||'Consulta la fuente'} · ${photo.license||'Consulta la licencia'}`;target.append(credit);
  if(/^https?:\/\//.test(photo.source||''))target.append(externalLink('Ver fuente original',photo.source));
  if(/^https?:\/\//.test(photo.licenseUrl||''))target.append(externalLink(photo.license||'Licencia',photo.licenseUrl));
  if(photo.adaptation){const note=document.createElement('p');note.className='photo-adaptation';note.textContent=photo.adaptation;target.append(note);}
  if(photo.watercolorFile){const note=document.createElement('p');note.className='photo-adaptation';note.textContent='Cuaderno prestado: adaptación a ilustración en acuarela realizada con ayuda de IA a partir de esta fotografía. Conserva su atribución y licencia. La ilustración interpreta el lugar y puede simplificar detalles.'+(photo.watercolorAdaptation?' '+photo.watercolorAdaptation:'');target.append(note);}
}
function renderSources(i){
  const target=$('stopSources');target.replaceChildren();
  photosFor(i).forEach(photo=>{const section=document.createElement('section'),caption=document.createElement('p');caption.textContent=photo.caption||photo.label||simpleTitle(i);section.append(caption);appendPhotoCredit(section,photo);target.append(section);});
  const heading=document.createElement('p');heading.textContent='Para saber más:';target.append(heading);
  for(const source of guide.stops[i].sources)if(/^https?:\/\//.test(source.url))target.append(externalLink(source.label?.trim()||new URL(source.url).hostname,source.url));
}
let selectedStopPhoto=-1;
function renderStopPhotos(selected=0){
  const list=photosFor(index),target=$('stopPhotoThumbnails');target.replaceChildren();target.hidden=list.length<2;
  list.forEach((photo,i)=>{
    const button=document.createElement('button');button.type='button';button.className='stop-photo-thumbnail';
    button.setAttribute('aria-label',`Mostrar: ${photoDescription(photo,photo.label||'Vista de la parada')}`);
    button.setAttribute('aria-pressed','false');button.title=photo.label||photo.caption||'Vista de la parada';
    const image=document.createElement('img');image.src=photoSource(photo,true);image.alt='';image.loading='lazy';image.decoding='async';button.append(image);
    button.onclick=()=>selectStopPhoto(i);target.append(button);
  });
  selectedStopPhoto=-1;selectStopPhoto(Math.max(0,Math.min(selected,list.length-1)));
}
function selectStopPhoto(selected){
  const list=photosFor(index),photo=list[selected];if(!photo||selected===selectedStopPhoto)return;
  selectedStopPhoto=selected;
  setTransitionPhoto($('stopPhoto'),index,photo);
  $('photoCaption').textContent=photoDescription(photo,simpleTitle(index));
  Array.from($('stopPhotoThumbnails').children).forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===selected));
  });
}
function setHash(hash){history.replaceState(null,'',hash);}
function renderPlaces(stop){
  const target=$('stopPlaces');target.replaceChildren();target.hidden=!stop.places?.length;
  if(target.hidden)return;
  const heading=document.createElement('h2');heading.textContent='En esta parada';target.append(heading);
  for(const place of stop.places){
    const section=document.createElement('section');section.className='place-detail';
    const title=document.createElement('h3');title.textContent=place.title;
    const summary=document.createElement('p');summary.className='place-summary';summary.textContent=place.summary;
    const history=document.createElement('p');history.textContent=place.history;
    const tags=document.createElement('p');tags.className='place-meta';tags.textContent=(place.types||[]).join(' · ');tags.hidden=!tags.textContent;
    const look=document.createElement('p'),lookLabel=document.createElement('strong');lookLabel.textContent='Fíjate en… ';look.append(lookLabel,place.look);
    const visit=document.createElement('p');visit.textContent=place.visit;
    const directions=externalLink('Ver este lugar en Google Maps',`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.mapsQuery)}`);directions.className='text-button';
    section.append(title,summary,history,tags,look,visit,directions);target.append(section);
  }
}
function openStop(i,{scroll=true,hash=true}={}){
  if(!guide)return;
  const total=guide.stops.length;
  index=isCircular()?(i+total)%total:Math.max(0,Math.min(i,total-1));
  mode='guide';remember(index);closeDialogs();
  window.HondoExperience?.setJourneyActive(true);
  $('homeView').hidden=true;$('guideView').hidden=false;$('stepNav').hidden=false;$('guideTools').hidden=false;
  const stop=guide.stops[index],name=cleanTitle(index);
  $('photoStepNumber').textContent=String(index+1);$('photoStepTotal').textContent=String(total);
  updateRoutePosition();
  $('navCount').textContent=String(index+1).padStart(2,'0');
  $('stopTitle').textContent=name.title;$('stopSubtitle').textContent=name.subtitle;
  $('stopTime').textContent=`PARADA ${index+1} · ${name.title}`;
  $('stopHistory').textContent=stop.history;$('stopLook').textContent=stop.look;$('stopVisit').textContent=stop.visit;
  renderStopPhotos();
  const next=guide.stops[(index+1)%total];
  const finished=!isCircular()&&index===total-1;
  $('prevButton').disabled=total<2;$('nextButton').disabled=total<2;
  $('prevButton').title=index===0?'Ir a la última parada':'';
  $('nextButton').title=index===total-1?'Volver a la primera parada':'';
  $('walkingLink').hidden=finished;
  $('nextStopName').textContent=`${String(next.id).padStart(2,'0')}. ${next.title}`;
  $('walkingLink').href=`https://www.google.com/maps/dir/?api=1&destination=${next.lat},${next.lon}&travelmode=${guide.travelMode||'walking'}`;
  renderPlaces(stop);renderSources(index);$('guideView').querySelector('details').open=false;
  document.title=`${name.title} · ${guide.title}`;
  document.dispatchEvent(new Event('hondopaseo:content'));
  if(hash)setHash(`#parada-${index+1}`);
  if(scroll)window.scrollTo({top:0,behavior:'instant'});
}
function updateStartButton(){
  const saved=readSavedIndex();
  progress.updateButton($('startButton'),saved!==null?simpleTitle(saved):'');
  document.dispatchEvent(new Event('hondopaseo:content'));
}
function showHome(){closeDialogs();mode='home';window.HondoExperience?.setJourneyActive(false);hideNearbyNotice();$('homeView').hidden=false;$('guideView').hidden=true;$('stepNav').hidden=true;$('guideTools').hidden=true;updateStartButton();document.title=homeTitle;setHash('#inicio');window.scrollTo({top:0,behavior:'instant'});}
function renderList(){const root=$('stopList');root.replaceChildren();guide.stops.forEach((s,i)=>{const b=document.createElement('button');b.className='list-stop'+(mode==='guide'&&i===index?' selected':'');const n=document.createElement('span');n.className='number';n.textContent=String(i+1).padStart(2,'0');const img=document.createElement('img');img.loading='lazy';setPhoto(img,i);const text=document.createElement('span'),title=document.createElement('b'),sub=document.createElement('small');title.textContent=simpleTitle(i);sub.textContent=categoryAt(i);text.append(title,sub);b.append(n,img,text);b.onclick=()=>openStop(i);root.append(b);});}
function openList(){if(!guide)return;renderList();$('listDialog').showModal();}
function selectMap(i){mapSelected=i;$('mapStopCount').textContent=`PARADA ${String(i+1).padStart(2,'0')} DE ${guide.stops.length}`;$('mapStopTitle').textContent=guide.stops[i].title;markers.forEach((m,j)=>{const e=m.getElement()?.querySelector('.route-pin');if(e)e.classList.toggle('active',i===j);});}
function updateRouteDistances(){
  const distance=typeof guide.distance==='string'?guide.distance.trim():'';
  const label=(guide.travelMode||'walking')==='walking'&&distance?`${distance} a pie`:'';
  document.querySelectorAll('[data-route-distance]').forEach(target=>{
    target.hidden=!label;
    target.textContent=label;
  });
}
function openMap(selected=mode==='guide'?index:0){if(!guide)return;$('mapDialog').showModal();selectMap(selected);if(!window.L){$('map').textContent='El mapa no se ha podido cargar. Puedes seguir la ruta con las fichas y los enlaces de Google Maps.';return;}if(!map){map=L.map('map',{zoomControl:true,scrollWheelZoom:true});const userPane=map.createPane('hpUserLocation');userPane.style.zIndex='625';userPane.style.pointerEvents='none';L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);if((guide.travelMode||'walking')==='walking'&&guide.route?.length)routeLine=L.polyline(guide.route,mapLineStyle()).addTo(map);guide.stops.forEach((s,i)=>{const icon=L.divIcon({className:'marker-holder',html:`<span class="route-pin${i===selected?' active':''}">${i+1}</span>`,iconSize:[29,29],iconAnchor:[14,14]});const m=L.marker([s.lat,s.lon],{icon,title:`${i+1}. ${s.title}`,keyboard:true}).addTo(map);m.bindTooltip(s.title,{direction:'top',offset:[0,-13]});m.on('click',()=>selectMap(i));markers.push(m);});}setTimeout(()=>{map.invalidateSize();placeNearbyNotice();if(latestLivePosition&&window.HondoExperience?.getMode()==='walk'){applyLivePosition(latestLivePosition,true);}else if(mode==='guide'){const s=guide.stops[selected];map.setView([s.lat,s.lon],17);}else fitMap();},80);}
function fitMap(){if(map)map.fitBounds(L.latLngBounds(guide.route?.length?guide.route:guide.stops.map(stop=>[stop.lat,stop.lon])),{padding:[24,24]});}
function mapLineStyle(){const skin=document.documentElement.dataset.hpSkin;return {color:getComputedStyle(document.documentElement).getPropertyValue('--blue').trim()||'#58684b',weight:skin==='patrimonio'?2:3,opacity:.8,dashArray:skin==='cuaderno'?'7 6':null};}
document.addEventListener('hondopaseo:appearance-changed',()=>{
  if(routeLine)routeLine.setStyle(mapLineStyle());
  if(!guide)return;
  document.querySelectorAll('img[data-route-photo]').forEach(img=>{
    if(img.id!=='stopPhoto')setPhoto(img,Number(img.dataset.routePhoto));
  });
  if(mode==='guide')renderStopPhotos(selectedStopPhoto);
});
function reducedLocationMotion(){return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;}
let latestLivePosition=null;
const notifiedStops=new Set();
let nearbyNotice=null;
function hideNearbyNotice(){if(nearbyNotice)nearbyNotice.hidden=true;}
function placeNearbyNotice(){
  if(!nearbyNotice)return;
  const parent=$('mapDialog').open?$('mapDialog'):document.body;
  if(nearbyNotice.parentElement!==parent)parent.append(nearbyNotice);
}
function proximityStop(position){
  if(!guide||!Number.isFinite(position.accuracy)||position.accuracy>60)return null;
  const radians=value=>value*Math.PI/180;
  let closest=null;
  guide.stops.forEach((stop,i)=>{
    const lat=radians(position.lat),otherLat=radians(stop.lat);
    const dLat=otherLat-lat,dLon=radians(stop.lon-position.lon);
    const a=Math.sin(dLat/2)**2+Math.cos(lat)*Math.cos(otherLat)*Math.sin(dLon/2)**2;
    const distance=6371000*2*Math.asin(Math.sqrt(Math.min(1,a)));
    if(!closest||distance<closest.distance)closest={index:i,distance};
  });
  return closest&&closest.distance<=60?closest.index:null;
}
function announceNearby(position){
  if(mode!=='guide'||window.HondoExperience?.getMode()!=='walk')return;
  const i=proximityStop(position);
  if(i===null||notifiedStops.has(i))return;
  notifiedStops.add(i);
  if(!nearbyNotice){
    nearbyNotice=document.createElement('aside');nearbyNotice.className='nearby-notice';nearbyNotice.hidden=true;
    nearbyNotice.setAttribute('role','status');nearbyNotice.setAttribute('aria-live','polite');nearbyNotice.setAttribute('aria-atomic','true');
    nearbyNotice.innerHTML='<p class="eyebrow">CERCA DE TI</p><strong data-nearby-title></strong><button type="button" class="button primary" data-nearby-open>Ver parada</button><button type="button" class="nearby-dismiss" aria-label="Cerrar aviso de proximidad">×</button>';
    nearbyNotice.querySelector('.nearby-dismiss').onclick=hideNearbyNotice;
    document.body.append(nearbyNotice);
  }
  nearbyNotice.querySelector('[data-nearby-title]').textContent=`Estás cerca de ${simpleTitle(i)}`;
  nearbyNotice.querySelector('[data-nearby-open]').onclick=()=>{hideNearbyNotice();openStop(i);};
  placeNearbyNotice();
  nearbyNotice.hidden=false;
}
function applyLivePosition(position,centre=false){
  if(!map)return;
  const point=[position.lat,position.lon];
  if(userMarker)userMarker.setLatLng(point);
  else userMarker=L.circleMarker(point,{pane:'hpUserLocation',radius:8,color:'white',weight:3,fillColor:'#147dc0',fillOpacity:1}).addTo(map);
  if(centre&&$('mapDialog').open)map.setView(point,17,{animate:false});
}
document.addEventListener('hondopaseo:location',event=>{
  latestLivePosition=event.detail;
  // A manual refresh keeps its own one-second movement until it finishes.
  if(!$('locateButton').disabled)applyLivePosition(event.detail);
  announceNearby(event.detail);
});
document.addEventListener('hondopaseo:experience',event=>{
  window.HondoExperience?.setJourneyActive(mode==='guide');
  if(event.detail.mode!=='walk')hideNearbyNotice();
});
$('mapDialog').addEventListener('close',placeNearbyNotice);
function moveUserPosition(point){
  if(!userMarker){
    userMarker=L.circleMarker(point,{pane:'hpUserLocation',radius:8,color:'white',weight:3,fillColor:'#147dc0',fillOpacity:1}).addTo(map);
    return Promise.resolve();
  }
  const previous=userMarker.getLatLng(),from=[previous.lat,previous.lng];
  if(reducedLocationMotion()||!$('mapDialog').open||document.hidden||
    (from[0]===point[0]&&from[1]===point[1])){
    userMarker.setLatLng(point);return Promise.resolve();
  }
  // Move the existing dot between fixes; this is not continuous GPS tracking.
  return new Promise(resolve=>{
    const started=performance.now(),duration=1100;
    function frame(now){
      const progress=Math.min(1,Math.max(0,(now-started)/duration));
      if(progress===1||!$('mapDialog').open||document.hidden||reducedLocationMotion()){
        userMarker.setLatLng(point);resolve();return;
      }
      const eased=progress*progress*(3-2*progress);
      userMarker.setLatLng([from[0]+(point[0]-from[0])*eased,from[1]+(point[1]-from[1])*eased]);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}
function locate(){
  const button=$('locateButton'),message=$('mapMessage');
  if(button.disabled)return;
  if(!navigator.geolocation){message.textContent='Este navegador no permite consultar la ubicación.';return;}
  if(!map){message.textContent='El mapa no se ha podido cargar. Vuelve a abrirlo para consultar tu ubicación.';return;}
  button.disabled=true;button.textContent='Recalculando…';
  button.classList.add('is-locating');button.setAttribute('aria-busy','true');
  message.textContent='Recalculando posición…';
  const finish=()=>{
    button.disabled=false;button.textContent='Mi ubicación';
    button.classList.remove('is-locating');button.removeAttribute('aria-busy');
  };
  const failed=()=>{
    finish();message.textContent='No se ha podido obtener tu ubicación. Puedes volver a intentarlo.'+(userMarker?' El mapa conserva la última posición conocida.':'');
  };
  try{
    navigator.geolocation.getCurrentPosition(async position=>{
      try{
        const point=[position.coords.latitude,position.coords.longitude];
        const nearby=L.latLngBounds(guide.stops.map(stop=>[stop.lat,stop.lon])).pad(0.5).contains(point);
        if($('mapDialog').open){
          if(userMarker&&!reducedLocationMotion()){
            // Keep both fixes in view so the movement is visible before centring.
            map.fitBounds(L.latLngBounds([userMarker.getLatLng(),point]),{padding:[36,36],maxZoom:17,animate:false});
          }else map.setView(point,17,{animate:false});
        }
        await moveUserPosition(point);
        if($('mapDialog').open)map.setView(point,17,{animate:!reducedLocationMotion()});
        message.textContent=nearby?'Posición actualizada. Ubicación aproximada: sigue las calles y la señalización local.':'Posición actualizada. Estás lejos de la ruta. Pulsa «Ver toda la ruta» para volver al recorrido.';
        finish();
      }catch{failed();}
    },failed,{enableHighAccuracy:true,timeout:12000,maximumAge:0});
  }catch{failed();}
}
function buildHome(){updateRouteDistances();setPhoto($('heroPhoto'),0);const h=$('highlights');(guide.highlights||[]).forEach(item=>{const b=document.createElement('button');b.className='highlight';const img=document.createElement('img');img.className='highlight-image';img.loading='lazy';setPhoto(img,item.id-1);const tag=document.createElement('span');tag.className='eyebrow';tag.textContent=categoryAt(item.id-1);const title=document.createElement('h3');title.textContent=item.title;const copy=document.createElement('p');copy.textContent=item.copy;b.append(img,tag,title,copy);b.onclick=()=>openStop(item.id-1);h.append(b);});updateStartButton();}
function buildCredits(){const root=$('creditsList');root.replaceChildren();guide.stops.forEach((s,i)=>{const list=photosFor(i);if(!list.length)return;const section=document.createElement('section');section.className='credits-item';const heading=document.createElement('h3');heading.textContent=`${String(i+1).padStart(2,'0')}. ${simpleTitle(i)}`;section.append(heading);list.forEach(photo=>{const block=document.createElement('div'),caption=document.createElement('p');caption.textContent=photo.caption||photo.title||simpleTitle(i);block.append(caption);appendPhotoCredit(block,photo);section.append(block);});root.append(section);});
  const reference=guide.coverPhoto||(routeId==='ricote'?photoAt(6)?.gallery?.[1]:photoAt(13));
  if(reference){
    const section=document.createElement('section');section.className='credits-item';
    const heading=document.createElement('h3');heading.textContent='Ilustraciones de Cuaderno prestado';
    const note=document.createElement('p');note.textContent='Ilustraciones decorativas creadas para HondoPaseo con ayuda de IA, como interpretación de elementos de la ruta.';
    const attribution=document.createElement('p');attribution.textContent=`Referencia fotográfica: ${reference.author} · ${reference.license}. Adaptación ilustrada; se conserva la atribución y la licencia de la referencia.`;
    section.append(heading,note,attribution,externalLink('Fotografía de referencia',reference.source));
    if(reference.licenseUrl)section.append(externalLink(reference.license,reference.licenseUrl));
    root.append(section);
  }
}

async function start(){try{const [a,b]=await Promise.all([fetch(dataFile),fetch(photosFile)]);if(!a.ok||!b.ok)throw Error('Missing data');guide=await a.json();let photoData=await b.json();if(Array.isArray(photoData))for(const p of photoData)photos[String(p.id)]=p;else photos=photoData;buildHome();buildCredits();buildRoutePosition();resetRoute();}catch(e){$('loadingError').hidden=false;console.error(e);}finally{document.documentElement.dataset.hpReady='true';document.dispatchEvent(new Event('hondopaseo:ready'));}}
document.querySelectorAll('[data-open-stops]').forEach(button=>button.onclick=openList);
document.querySelectorAll('[data-open-map]').forEach(button=>button.onclick=()=>openMap());
$('copyStopName').onclick=copyStopName;
$('routePosition').onclick=()=>openMap();
document.addEventListener('hondopaseo:home',showHome);$('listButton').onclick=openList;$('allStopsButton').onclick=openList;$('counterButton').onclick=openList;$('mapButton').onclick=()=>openMap();$('homeMapButton').onclick=()=>openMap(0);$('startButton').onclick=()=>openStop(savedIndex());$('prevButton').onclick=()=>moveStop(-1);$('nextButton').onclick=()=>moveStop(1);$('mapReadButton').onclick=()=>openStop(mapSelected);$('fitMapButton').onclick=fitMap;$('locateButton').onclick=locate;$('creditsButton').onclick=()=>$('creditsDialog').showModal();document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d&&e.clientX>=0){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));window.addEventListener('hashchange',()=>{if(!guide)return;const linked=stopFromHash();if(linked!==null)openStop(linked,{hash:false});else if(location.hash==='#inicio')showHome();});
window.addEventListener('pageshow',event=>{if(event.persisted&&guide)resetRoute();});
document.addEventListener('click',rememberRoutePhoto);
prepareRoutePhoto();
start();
if('serviceWorker'in navigator)window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offlineStatus').textContent='Las fotos y las historias quedan guardadas para abrir esta guía sin conexión. El mapa de calles necesita internet.';}).catch(()=>{});});
