/* PW Hub · Actividad del repositorio. Solo árboles completos de GitHub. */
(() => {
    "use strict";
    const $ = id => document.getElementById(id);
    const panel = $("diag-repo");
    if (!panel) return;
    const clave = "pw-hub-actividad-repo-v1";
    const prefijo = "23400614_Rodríguez_Magaña_Roberto_Carlos/";
    const hash = /^[a-f0-9]{40}$/i;
    const tipos = {alta:"Añadido", cambio:"Modificado", baja:"Retirado", renombre:"Posible renombre"};
    const MAX_ARCHIVOS = 5000, MAX_LOTES = 10, MAX_DETALLES = 300;
    let memoria = null, persistente = true, ocupado = false, ultimoIntento = 0, aviso = "";
    const texto = (id, valor) => { $(id).textContent = valor; };
    const nodo = (tag, valor, clase) => { const n = document.createElement(tag); if (valor != null) n.textContent = valor; if (clase) n.className = clase; return n; };
    const fecha = v => Number.isFinite(v) ? new Date(v).toLocaleString("es-MX") : "—";
    function rutaValida(p) { return typeof p === "string" && p.length > 0 && p.length <= 4096 && !p.startsWith("/") && !p.split("/").some(s => !s || s === "." || s === ".."); }
    function validarArchivos(a) {
        return Array.isArray(a) && a.length > 0 && a.length <= MAX_ARCHIVOS && a.every(x => Array.isArray(x) && x.length === 3 && rutaValida(x[0]) && hash.test(x[1]) && typeof x[2] === "string") && new Set(a.map(x => x[0])).size === a.length;
    }
    function validarLote(l) {
        return l && hash.test(l.desde) && hash.test(l.hasta) && Number.isFinite(l.fecha) && Object.keys(tipos).every(t => Number.isSafeInteger(l.conteos?.[t]) && l.conteos[t] >= 0) && Array.isArray(l.detalles) && l.detalles.length <= MAX_DETALLES && l.detalles.every(d => Object.hasOwn(tipos,d.tipo) && rutaValida(d.ruta) && (d.tipo !== "renombre" || rutaValida(d.anterior)));
    }
    function leer() {
        try {
            const raw = localStorage.getItem(clave);
            if (raw) {
                const v = JSON.parse(raw);
                if (v?.esquema === 1 && hash.test(v.actual?.sha) && Number.isFinite(v.actual?.fecha) && Number.isFinite(v.actual?.inicio) && validarArchivos(v.actual.archivos) && Array.isArray(v.lotes) && v.lotes.length <= MAX_LOTES && v.lotes.every(validarLote)) {
                    if (!memoria || v.actual.inicio >= memoria.actual.inicio) memoria = v;
                }
            }
        } catch { persistente = false; }
        return memoria;
    }
    function guardar(v) {
        memoria = v;
        try { localStorage.setItem(clave,JSON.stringify(v)); persistente = true; }
        catch { persistente = false; }
    }
    function extraer(arbol, inicio) {
        if (arbol?.truncated !== false || !hash.test(arbol.sha) || !Array.isArray(arbol.tree)) return null;
        const archivos = arbol.tree.filter(x => x?.type === "blob" && typeof x.path === "string" && x.path.startsWith(prefijo)).map(x => [x.path.slice(prefijo.length),x.sha,x.mode]);
        if (!validarArchivos(archivos)) return null;
        archivos.sort((a,b) => a[0].localeCompare(b[0],"es"));
        return {sha:arbol.sha,fecha:Date.now(),inicio,archivos};
    }
    function comparar(a,b) {
        const anteriores = new Map(a.archivos.map(x => [x[0],x]));
        const actuales = new Map(b.archivos.map(x => [x[0],x]));
        const altas = [], bajas = [], cambios = [], renombres = [];
        for (const [ruta,x] of actuales) {
            const previo = anteriores.get(ruta);
            if (!previo) altas.push(x);
            else if (previo[1] !== x[1] || previo[2] !== x[2]) cambios.push({tipo:"cambio",ruta});
        }
        for (const [ruta,x] of anteriores) if (!actuales.has(ruta)) bajas.push(x);
        const agrupar = lista => { const mapa = new Map(); for (const x of lista) { const k=x[1]+":"+x[2]; if (!mapa.has(k)) mapa.set(k,[]); mapa.get(k).push(x); } return mapa; };
        const am = agrupar(altas), bm = agrupar(bajas), usadasA = new Set(), usadasB = new Set();
        for (const [k,entradas] of am) {
            const salidas = bm.get(k);
            if (entradas.length === 1 && salidas?.length === 1) {
                const ruta=entradas[0][0], anterior=salidas[0][0]; usadasA.add(ruta); usadasB.add(anterior);
                renombres.push({tipo:"renombre",ruta,anterior});
            }
        }
        const detalles = [...altas.filter(x => !usadasA.has(x[0])).map(x => ({tipo:"alta",ruta:x[0]})),...cambios,...bajas.filter(x => !usadasB.has(x[0])).map(x => ({tipo:"baja",ruta:x[0]})),...renombres];
        const conteos = Object.fromEntries(Object.keys(tipos).map(t => [t,detalles.filter(d => d.tipo === t).length]));
        // Los totales son completos; solo se limita la lista persistida.
        return {desde:a.sha,hasta:b.sha,fecha:b.fecha,conteos,detalles:detalles.slice(0,MAX_DETALLES)};
    }
    function registrar(arbol, inicio=Date.now()) {
        const actual = extraer(arbol,inicio);
        if (!actual) { aviso="Árbol incompleto o inválido: se conserva el último snapshot."; pintar(); return false; }
        const previo = leer();
        if (previo && actual.inicio < previo.actual.inicio) return false;
        let lotes = previo?.lotes || [];
        if (!previo) aviso="Snapshot inicial guardado. No se inventan cambios anteriores.";
        else {
            const lote = comparar(previo.actual,actual);
            const total = Object.values(lote.conteos).reduce((a,b)=>a+b,0);
            if (total) { lotes = [lote,...lotes].slice(0,MAX_LOTES); aviso=`${total} cambios detectados en la carpeta del portafolio.`; }
            else aviso="Sin cambios en la carpeta desde el snapshot anterior.";
        }
        guardar({esquema:1,actual,lotes}); pintar(); return true;
    }
    function pintar() {
        const v = leer(), lote = v?.lotes[0];
        texto("diag-repo-total",v ? String(v.actual.archivos.length) : "—");
        texto("diag-repo-sha",v ? v.actual.sha.slice(0,7) : "—");
        texto("diag-repo-fecha",v ? fecha(v.actual.fecha) : "Sin snapshot");
        texto("diag-repo-estado",(aviso || (v ? "Último snapshot disponible. La consulta de GitHub se reutiliza durante la sincronización." : "Esperando un árbol completo de GitHub.")) + (!persistente ? " · Almacenamiento local no disponible; datos de esta sesión." : ""));
        for (const t of Object.keys(tipos)) texto("diag-repo-"+t,lote ? String(lote.conteos[t]) : "0");
        texto("diag-repo-comparacion",lote ? `Último lote con cambios · ${lote.desde.slice(0,7)} → ${lote.hasta.slice(0,7)} · observado ${fecha(lote.fecha)}` : "Todavía no se han detectado cambios entre snapshots.");
        const filtro = $("diag-repo-filtro").value;
        const frag = document.createDocumentFragment();
        for (const d of lote?.detalles || []) {
            if (filtro !== "todos" && filtro !== d.tipo) continue;
            const fila = nodo("article",null,"diag-ruta repo-cambio"); fila.dataset.tipo=d.tipo;
            const col=nodo("div"); col.append(nodo("strong",d.ruta));
            if(d.anterior) col.append(nodo("small","Antes: "+d.anterior));
            fila.append(col,nodo("span",tipos[d.tipo],"diag-etiqueta")); frag.append(fila);
        }
        if (!frag.childNodes.length) frag.append(nodo("p","No hay cambios registrados para este filtro.","diag-secundario"));
        if (lote && Object.values(lote.conteos).reduce((a,b)=>a+b,0)>lote.detalles.length) frag.append(nodo("p","Vista limitada a los primeros 300 cambios del lote; los totales incluyen todos.","diag-secundario"));
        $("diag-repo-lista").replaceChildren(frag);
        const h=document.createDocumentFragment();
        for (const l of v?.lotes || []) {
            const li=nodo("li"); li.append(nodo("strong",`${l.desde.slice(0,7)} → ${l.hasta.slice(0,7)} · ${fecha(l.fecha)}`),nodo("small",Object.entries(l.conteos).map(([t,n])=>`${tipos[t]}: ${n}`).join(" · ")));
            h.append(li);
        }
        if(!h.childNodes.length) h.append(nodo("li","Sin lotes anteriores registrados."));
        $("diag-repo-historial").replaceChildren(h);
    }
    async function consultar() {
        if (ocupado) return;
        if (navigator.onLine === false) { aviso="Sin conexión: se conserva el snapshot local."; pintar(); return; }
        const ultima=Math.max(ultimoIntento,leer()?.actual?.fecha || 0);
        if (Date.now()-ultima < 60000) { aviso="Consulta reciente: se reutiliza el snapshot. Puedes repetirla después de un minuto."; pintar(); return; }
        ocupado=true; ultimoIntento=Date.now(); $("diag-repo-consultar").disabled=true; aviso="Consultando el árbol público de GitHub…"; pintar();
        try { await window.PWHubSync.consultarArbolActividad(); }
        catch { aviso="No se pudo consultar GitHub. Se conserva el último snapshot; no se registran retiros."; pintar(); }
        finally { ocupado=false; $("diag-repo-consultar").disabled=false; }
    }
    window.PWHubActividadRepo = {registrar};
    $("diag-repo-consultar").addEventListener("click",consultar);
    $("diag-repo-filtro").addEventListener("change",pintar);
    window.addEventListener("storage",e => { if (e.key===clave) { aviso=""; pintar(); } });
    window.addEventListener("pw-hub:vista",e => { if(e.detail?.destino==="diagnostico") pintar(); });
    pintar();
})();
