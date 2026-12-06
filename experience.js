'use strict';
(() => {
  const preferenceKey='hondopaseo.experience.v1',sessionKey='hondopaseo.experience.session.v1';
  const valid=value=>value==='explore'||value==='walk';
  function read(storage,key){try{const value=storage.getItem(key);return valid(value)?value:null;}catch{return null;}}
  function save(storage,key,value){try{if(value)storage.setItem(key,value);else storage.removeItem(key);}catch{}}
  let preferred=null,mode=null;
  try{
    preferred=read(localStorage,preferenceKey);
    const navigation=window.performance?.getEntriesByType?.('navigation')?.[0];
    const freshEntry=navigation&&(navigation.type==='reload'||(navigation.type==='navigate'&&!document.referrer));
    mode=preferred||(freshEntry?null:read(sessionStorage,sessionKey));
  }catch{}
  let journeyActive=false,watchId=null,requestPending=false,lastFix=null,status='idle',dialog=null,bar=null,opener=null;
  const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent(name,{detail}));
  function render(){
    document.body.dataset.hpExperience=mode||'';
    if(!bar)return;
    bar.hidden=!mode;
    bar.querySelector('[data-experience-mode]').textContent=mode==='walk'?'Modo ruta':'Modo explorar';
    const labels={idle:'Activa tu ubicación para acompañar el paseo.',requesting:'Activando ubicación…',ready:'Ubicación activada. Elige una ruta y pulsa Iniciar ruta.',tracking:'Ubicación activa durante el paseo.',denied:'Puedes continuar sin ubicación.',error:'No se ha podido actualizar tu ubicación.',unavailable:'La ubicación no está disponible en este navegador.'};
    bar.querySelector('[data-experience-status]').textContent=mode==='walk'?labels[status]:'Consulta libremente las rutas, mapas y paradas.';
    const activate=bar.querySelector('[data-experience-location]');
    activate.hidden=mode!=='walk'||['requesting','ready','tracking','unavailable'].includes(status);
    activate.textContent=status==='idle'?'Activar ubicación':'Reintentar ubicación';
  }
  function changeStatus(value){status=value;render();dispatch('hondopaseo:location-status',{status:value});}
  function stopWatch(){
    if(watchId!==null){navigator.geolocation?.clearWatch(watchId);watchId=null;}
    if(status==='tracking')changeStatus('ready');
  }
  function acceptPosition(position){
    if(mode!=='walk')return;
    const c=position.coords;
    if(!Number.isFinite(c.latitude)||!Number.isFinite(c.longitude))return;
    lastFix={lat:c.latitude,lon:c.longitude,accuracy:c.accuracy,timestamp:position.timestamp||Date.now()};
    changeStatus(watchId===null?'ready':'tracking');
    dispatch('hondopaseo:location',lastFix);
  }
  function failed(error){
    if(error?.code===1){stopWatch();changeStatus('denied');}
    else changeStatus('error');
  }
  function startWatch(){
    if(mode!=='walk'||!journeyActive||document.hidden||status==='denied'||watchId!==null||!lastFix||!navigator.geolocation?.watchPosition)return;
    try{
      watchId=navigator.geolocation.watchPosition(acceptPosition,failed,{enableHighAccuracy:true,maximumAge:0,timeout:15000});
      changeStatus('tracking');
    }catch{changeStatus('error');}
  }
  function requestLocation(){
    if(mode!=='walk'||requestPending)return;
    if(!navigator.geolocation){changeStatus('unavailable');return;}
    requestPending=true;changeStatus('requesting');
    try{
      navigator.geolocation.getCurrentPosition(position=>{
        requestPending=false;
        if(mode!=='walk')return;
        acceptPosition(position);startWatch();
      },error=>{
        requestPending=false;if(mode==='walk')failed(error);
      },{enableHighAccuracy:true,maximumAge:0,timeout:12000});
    }catch{requestPending=false;changeStatus('error');}
  }
  function chooseMode(value,remember=false){
    if(!valid(value))return;
    mode=value;preferred=remember?value:null;
    try{save(sessionStorage,sessionKey,value);save(localStorage,preferenceKey,preferred);}catch{}
    if(dialog?.open)dialog.close();
    if(mode==='explore')stopWatch();
    render();dispatch('hondopaseo:experience',{mode});
    if(mode==='walk'){
      if(lastFix&&status!=='denied'){dispatch('hondopaseo:location',lastFix);startWatch();}
      else requestLocation();
    }
    opener?.focus();opener=null;
  }
  function setJourneyActive(active){
    active=Boolean(active);
    if(journeyActive===active)return;
    journeyActive=active;
    if(!active){stopWatch();render();return;}
    if(mode==='walk'){
      if(lastFix){dispatch('hondopaseo:location',lastFix);startWatch();}
      else if(status!=='denied')requestLocation();
    }
  }
  function openChooser(trigger){
    if(!dialog)return;
    opener=trigger||document.activeElement;
    dialog.querySelector(`input[value="${mode||'explore'}"]`).checked=true;
    dialog.querySelector('#rememberExperience').checked=Boolean(preferred);
    if(!dialog.open)dialog.showModal();
  }
  window.HondoExperience=Object.freeze({getMode:()=>mode,getLocationStatus:()=>status,chooseMode,setJourneyActive,requestLocation,openChooser});
  function initialize(){
    dialog=document.createElement('dialog');dialog.id='experienceDialog';dialog.className='experience-dialog';
    dialog.setAttribute('aria-labelledby','experienceTitle');dialog.setAttribute('aria-describedby','experienceIntro');
    dialog.innerHTML=`<form id="experienceForm">
      <p class="eyebrow">A TU RITMO, A TU MANERA</p>
      <h2 id="experienceTitle">¿Qué te apetece hacer?</h2>
      <p id="experienceIntro">Elige cómo quieres entrar. Puedes cambiarlo después desde el menú.</p>
      <fieldset class="experience-options"><legend class="sr-only">Cómo usar HondoPaseo</legend>
        <label class="experience-option"><input type="radio" name="experience" value="explore" checked><span><strong>Explorar la app</strong><small>Descubre todas las rutas, imágenes, mapas y paradas, sin pedirte ubicación al entrar.</small></span></label>
        <label class="experience-option"><input type="radio" name="experience" value="walk"><span><strong>Empezar una ruta</strong><small>Activa tu ubicación para ver dónde estás y recibir avisos al acercarte a las paradas, con la app abierta.</small></span></label>
      </fieldset>
      <label class="experience-remember"><input type="checkbox" id="rememberExperience"><span>No volver a preguntar</span></label>
      <button class="button primary experience-continue" type="submit">Continuar</button>
      <p class="experience-note">Puedes disfrutar del paseo aunque no concedas el permiso de ubicación.</p>
    </form>`;
    document.body.append(dialog);
    dialog.querySelector('form').addEventListener('submit',event=>{
      event.preventDefault();chooseMode(dialog.querySelector('input[name="experience"]:checked').value,dialog.querySelector('#rememberExperience').checked);
    });
    dialog.addEventListener('cancel',event=>{event.preventDefault();if(mode)dialog.close();else chooseMode('explore');});
    bar=document.createElement('aside');bar.className='experience-bar';bar.setAttribute('aria-label','Cómo estás usando HondoPaseo');bar.hidden=true;
    bar.innerHTML='<div><strong data-experience-mode></strong><span data-experience-status role="status"></span></div><div class="experience-bar-actions"><button type="button" data-experience-location>Activar ubicación</button><button type="button" data-experience-change>Cambiar modo</button></div>';
    const anchor=document.querySelector('.route-switch')||document.querySelector('.topbar');
    if(anchor)anchor.insertAdjacentElement('afterend',bar);else document.body.prepend(bar);
    bar.querySelector('[data-experience-change]').onclick=event=>openChooser(event.currentTarget);
    bar.querySelector('[data-experience-location]').onclick=requestLocation;
    render();if(!mode)openChooser();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopWatch();else if(mode==='walk'&&journeyActive&&status!=='denied')startWatch();
  });
  window.addEventListener('pagehide',stopWatch);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
})();
