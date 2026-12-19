(() => {"use strict";
const reducido=matchMedia("(prefers-reduced-motion: reduce)");
const animar=()=>!reducido.matches && ["sutil","dinamico"].includes(document.documentElement.dataset.movimiento) && document.body.dataset.efectos==="on";
function iniciar(){
 for(const d of document.querySelectorAll("details")){
  const s=d.querySelector(":scope > summary"); if(!s||d.classList.contains("pw-despliegue"))continue;
  if(s.querySelector(".pw-galeria-flecha,.pw-pwa-chevron"))d.classList.add("pw-indicador-propio");
  d.classList.add("pw-despliegue"); const c=document.createElement("div"); c.className="pw-despliegue-contenido";
  for(const n of [...d.childNodes])if(n!==s)c.append(n); d.append(c);
  let a=null, destino=d.open;
  s.addEventListener("click",e=>{
   if(!animar()||!c.animate){if(a){a.cancel();a=null;d.open=destino;d.classList.remove("pw-cerrando");}return;}
   e.preventDefault(); const desde=d.open?c.getBoundingClientRect().height:0;
   destino=a?!destino:!d.open; if(a)a.cancel(); d.open=true; d.classList.toggle("pw-cerrando",!destino);
   const hasta=destino?c.scrollHeight:0;
   const actual=c.animate([{height:desde+"px",opacity:desde?1:0,overflow:"hidden"},{height:hasta+"px",opacity:destino?1:0,overflow:"hidden"}],{duration:document.documentElement.dataset.movimiento==="sutil"?160:240,easing:"cubic-bezier(.2,.8,.2,1)"}); a=actual;
   actual.onfinish=()=>{if(a!==actual)return;d.open=destino;d.classList.remove("pw-cerrando");a=null;};
  });
 }
}
function observar(){iniciar();new MutationObserver(registros=>{if(registros.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches("details,summary")||n.querySelector("details,summary")))))iniciar();}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",observar);else observar();
})();

(() => {
 const init=()=>{
 const info=document.getElementById('pw-movimiento-info'); if(!info)return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const buttons=[...document.querySelectorAll('.pw-movimiento-tarjetas button')];
 const actualizar=()=>{const nivel=document.documentElement.dataset.movimiento;info.textContent=media.matches?'Movimiento reducido activo en el sistema.':nivel==='ninguno'?'Perfil anterior sin movimiento. Elige una opción para cambiarlo.':'';info.hidden=!info.textContent;};
 for(const b of buttons)b.addEventListener('click',()=>{const i=b.querySelector('.pw-mov-preview i');if(media.matches||!i.animate)return; i.getAnimations().forEach(a=>a.cancel());const d=b.dataset.movimientoHub==='dinamico';i.animate(d?[{transform:'scale(1)'},{transform:'scale(.82,1.16)'},{transform:'scale(1.06,.96)'},{transform:'scale(1)'}]:[{transform:'translateX(-12px)',opacity:.55},{transform:'translateX(0)',opacity:1}],{duration:d?420:230,easing:'ease-out'});});
 new MutationObserver(actualizar).observe(document.documentElement,{attributes:true,attributeFilter:['data-movimiento']});media.addEventListener('change',actualizar);actualizar();
 };if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
