(() => {
    "use strict";
    const id = x => document.getElementById("pw-analitica-" + x);
    const lenguajes = {html:"HTML",htm:"HTML",css:"CSS",js:"JavaScript",mjs:"JavaScript",ts:"TypeScript",json:"JSON (datos)",sql:"SQL",py:"Python",php:"PHP",java:"Java",xml:"XML",yaml:"YAML",yml:"YAML"};
    function filas(el, pares) {
        el.replaceChildren();
        const max = Math.max(1,...pares.map(p=>p[1]));
        for (const [nombre,n] of pares) {
            const fila=document.createElement("div"), info=document.createElement("div"), texto=document.createElement("strong"), numero=document.createElement("b"), barra=document.createElement("div"), valor=document.createElement("div");
            fila.className="estadisticas-barra-fila"; info.className="estadisticas-barra-info"; barra.className="estadisticas-barra"; valor.className="estadisticas-barra-valor";
            texto.textContent=nombre; numero.textContent=n; valor.style.width=(100*n/max)+"%"; valor.classList.add("pw-analitica-animar"); barra.setAttribute("aria-hidden","true"); info.append(texto,numero); barra.append(valor); fila.append(info,barra); el.append(fila);
        }
        if (!pares.length) el.textContent="Sin archivos registrados.";
    }
    function contar(items, clave) { const m=new Map(); for(const x of items){const k=clave(x);if(k)m.set(k,(m.get(k)||0)+1);} return [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])); }
    async function iniciar(){
        if(!id("unidad"))return;
        try {
            const res=await fetch("data/unidades.json");if(!res.ok)throw Error("Catálogo no disponible");const datos=await res.json();if(!Array.isArray(datos.unidades))throw Error("Catálogo inválido");
            const mapa=new Map(), unidades=datos.unidades;
            function recorrer(x,u){if(!x||typeof x!=="object")return;if(Array.isArray(x)){x.forEach(y=>recorrer(y,u));return;}if(typeof x.ruta==="string") {try{const url=new URL(x.ruta,document.baseURI);if(url.origin===location.origin&&url.pathname.startsWith(new URL("../",document.baseURI).pathname)){const ruta=url.pathname;const ext=(ruta.split("/").pop().match(/\.([a-z0-9]+)$/i)||[])[1]?.toLowerCase()||"sin extensión";if(!mapa.has(ruta))mapa.set(ruta,{ext,url:url.href,unidades:new Set()});mapa.get(ruta).unidades.add(u);}}catch{ /* ruta inválida */ }}Object.values(x).forEach(y=>recorrer(y,u));}
            for(const u of unidades){const k=String(u.numero);const op=document.createElement("option");op.value=k;op.textContent="U"+k+" — "+u.titulo;id("unidad").append(op);recorrer(u.trabajos,k);recorrer(u.archivosUnidad,k);recorrer(u.proyectoFinal?.documentos,k);}
            recorrer(datos.proyectoFinal?.documentos,"5");const todos=[...mapa.values()]; window.dispatchEvent(new CustomEvent("pw-catalogo-recursos",{detail:todos.map(x=>({url:x.url,ext:x.ext,unidades:[...x.unidades]}))})); window.dispatchEvent(new CustomEvent("pw-catalogo-codigo",{detail:todos.filter(x=>lenguajes[x.ext]).map(x=>({url:x.url,ext:x.ext,unidades:[...x.unidades]}))}));
            function pintar(){const k=id("unidad").value, lista=todos.filter(x=>!k||x.unidades.has(k));const actividades=unidades.filter(u=>!k||String(u.numero)===k).reduce((n,u)=>n+(u.trabajos||[]).length,0);id("resumen").textContent=`${actividades} actividades · ${lista.length} rutas únicas registradas`;filas(id("formatos"),contar(lista,x=>x.ext));filas(id("lenguajes"),contar(lista,x=>lenguajes[x.ext]));filas(id("unidades"),unidades.filter(u=>!k||String(u.numero)===k).map(u=>["U"+u.numero,todos.filter(x=>x.unidades.has(String(u.numero))).length]));}
            if(typeof actualizarComboboxesHub==="function") actualizarComboboxesHub(); id("unidad").addEventListener("change",pintar);pintar();
        }catch(e){id("resumen").textContent="No fue posible consultar el catálogo académico.";}
    }
    document.addEventListener("DOMContentLoaded",iniciar);
})();

(() => {
    const id = x => document.getElementById('pw-integridad-'+x);
    let catalogo=[], operacion=null;
    window.addEventListener('pw-catalogo-recursos', e=>{catalogo=e.detail.filter(x=>{try{const u=new URL(x.url);return u.origin===location.origin && /^U[1-5]\//.test(decodeURIComponent(u.pathname.slice(new URL('../',document.baseURI).pathname.length))) && !/\/02 - Video\//i.test(decodeURIComponent(u.pathname));}catch{return false;}});});
    document.addEventListener('DOMContentLoaded',()=>{
        if(!id('iniciar'))return;
        id('cancelar').onclick=()=>operacion?.abort();
        id('iniciar').onclick=async()=>{
            if(operacion)return;
            if(!catalogo.length){id('estado').textContent='Catálogo aún no disponible.';return;}
            const c=new AbortController();operacion=c; const lista=[...catalogo];let n=0,ok=0,errores=0,inciertos=0,bytes=0,desconocidos=0;const inicio=performance.now();
            id('iniciar').disabled=true;id('cancelar').disabled=false;id('resultados').replaceChildren();id('progreso').max=lista.length;id('progreso').value=0;
            const pintar=()=>{id('progreso').value=n;id('estado').textContent=`${n}/${lista.length} · ${ok} disponibles · ${errores} errores HTTP · ${inciertos} sin confirmar · ${(bytes/1048576).toFixed(2)} MiB declarados · ${desconocidos} sin tamaño · ${((performance.now()-inicio)/1000).toFixed(1)} s`;};
            pintar();try{for(const x of lista){if(c.signal.aborted)break;let nota='';const t=new AbortController();const abort=()=>t.abort();c.signal.addEventListener('abort',abort,{once:true});const timer=setTimeout(abort,8000);try{const res=await fetch(x.url,{method:'HEAD',cache:'no-store',redirect:'error',signal:t.signal});if(res.ok){ok++;const l=res.headers.get('Content-Length');if(l!==null&&/^\d+$/.test(l)&&Number.isSafeInteger(Number(l)))bytes+=Number(l);else desconocidos++;}else{errores++;nota='HTTP '+res.status;}}catch{if(c.signal.aborted)break;inciertos++;nota='Sin confirmar';}finally{clearTimeout(timer);c.signal.removeEventListener('abort',abort);}n++;if(nota){const li=document.createElement('li');li.textContent=nota+' — '+new URL(x.url).pathname;id('resultados').append(li);}pintar();}}finally{if(c.signal.aborted)id('estado').textContent+=' · Cancelado';operacion=null;id('iniciar').disabled=false;id('cancelar').disabled=true;}
        };
    });
})();
