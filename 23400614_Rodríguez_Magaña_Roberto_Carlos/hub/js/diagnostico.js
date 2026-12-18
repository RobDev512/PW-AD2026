/* PW Hub · diagnóstico de solo lectura. No borra cachés ni modifica evidencias. */
(() => {
    "use strict";
    const $ = id => document.getElementById(id);
    const panel = $("diagnostico");
    if (!panel) return;
    const raiz = new URL("../", document.baseURI);
    const version = $("pw-upd-version")?.textContent.trim() || "Desconocida";
    const consultar = typeof PW_HUB_FETCH_ORIGINAL === "function" ? PW_HUB_FETCH_ORIGINAL : window.fetch.bind(window);
    let ejecucion = null, resultados = [], inspeccion = 0;
    const texto = (id, valor) => { $(id).textContent = valor; };
    const nodo = (tag, valor, clase) => { const n = document.createElement(tag); if (valor != null) n.textContent = valor; if (clase) n.className = clase; return n; };
    function fecha(valor) { const d = new Date(valor); return valor && !Number.isNaN(d.getTime()) ? d.toLocaleString("es-MX") : "Sin fecha registrada"; }
    function actualizarSync() {
        const s = window.PWHubSync?.obtenerEstado?.();
        const estados = {sincronizado:"Sincronizado", sincronizando:"Consultando", cache:"Snapshot local", offline:"Sin conexión / respaldo"};
        texto("diag-sync", estados[s?.estado] || "No disponible");
        texto("diag-sync-fecha", fecha(s?.ultimaSincronizacion));
    }
    function versionWorker(worker) {
        return new Promise(resolve => {
            if (!worker || typeof MessageChannel === "undefined") return resolve(null);
            const canal = new MessageChannel();
            let timer;
            const terminar = info => { clearTimeout(timer); canal.port1.close(); resolve(info); };
            timer = setTimeout(() => terminar(null), 1800);
            canal.port1.onmessage = e => terminar(e.data);
            try { worker.postMessage({tipo:"VERSION_HUB"}, [canal.port2]); } catch { terminar(null); }
        });
    }
    function dentro(url) { return url.origin === raiz.origin && url.pathname.startsWith(raiz.pathname) && /^https?:$/.test(url.protocol); }
    async function inspeccionar() {
        const id = ++inspeccion;
        texto("diag-version", version); actualizarSync();
        const sw = navigator.serviceWorker;
        let controlador = sw?.controller || null, registro = null;
        try { registro = await sw?.getRegistration?.(document.baseURI); } catch { /* contexto no compatible */ }
        const info = await versionWorker(controlador);
        const activa = /^pw-hub-offline-v\d+$/.test(info?.cache || "") ? info.cache : null;
        const urls = new Set(), detalle = [];
        let cacheDisponible = false;
        try {
            const nombres = (await window.caches.keys()).filter(n => /^pw-hub-offline-v\d+-(shell|runtime|github)$/.test(n));
            for (const nombre of nombres) {
                // No abrir nombres que ya hayan desaparecido de la lista.
                if (!(await window.caches.has(nombre))) continue;
                const claves = (await (await window.caches.open(nombre)).keys()).filter(k => dentro(new URL(k.url)));
                if (!claves.length) continue;
                const vigente = activa && nombre.startsWith(activa + "-");
                if (vigente) claves.forEach(k => urls.add(k.url));
                detalle.push({nombre, cantidad:claves.length, vigente});
            }
            cacheDisponible = true;
        } catch { /* Cache Storage puede no estar disponible */ }
        if (id === inspeccion) {
            texto("diag-worker", controlador ? "Controlando" : registro?.active ? "Activo sin control" : registro?.installing ? "Instalando" : "Sin controlador");
            texto("diag-worker-version", info?.version ? `Controlador: v${info.version}${version === `v${info.version}` ? " · coincide" : " · versión distinta"}` : "Controlador: versión no confirmada");
            texto("diag-cache-version", activa ? `Caché activa: ${activa.replace("pw-hub-offline-", "")}${registro?.waiting ? " · actualización en espera" : ""}` : "Caché activa: no confirmada");
            texto("diag-cache-total", cacheDisponible && activa ? String(urls.size) : "—");
            texto("diag-cache-nota", cacheDisponible && activa ? "Entradas únicas de la versión activa" : "Inventario activo no confirmado");
            $("diag-caches").replaceChildren(...(detalle.length ? detalle.map(d => nodo("li", `${d.nombre} · ${d.cantidad} entradas${d.vigente ? " · activa" : " · no confirmada como activa"}`)) : [nodo("li",cacheDisponible ? "No hay entradas del portafolio." : "Cache Storage no disponible.")]));
        }
        return {urls, confirmado: Boolean(cacheDisponible && activa)};
    }
    function catalogar(datos) {
        const rutas = new Map();
        const agregar = item => {
            if (!item?.ruta || typeof item.ruta !== "string") return;
            try {
                const url = new URL(item.ruta, document.baseURI); url.hash = "";
                if (!dentro(url) || url.search || /\/Complementos\//i.test(url.pathname)) return;
                if (!rutas.has(url.href)) rutas.set(url.href, {url:url.href, ruta:decodeURIComponent(url.pathname.slice(raiz.pathname.length))});
            } catch { /* rutas no válidas no se solicitan */ }
        };
        const recorrer = lista => { for (const item of lista || []) { agregar(item); if (Array.isArray(item.archivos)) recorrer(item.archivos); } };
        if (!Array.isArray(datos?.unidades)) throw Error("Catálogo inválido");
        for (const u of datos.unidades) { recorrer(u.trabajos); recorrer(u.archivosUnidad); }
        recorrer(datos.proyectoFinal?.documentos);
        // Solo la copia web publicada, nunca el video local ni complementos.
        agregar({ruta:datos.proyectoFinal?.videoFinal?.rutaWeb});
        return [...rutas.values()].sort((a,b) => a.ruta.localeCompare(b.ruta,"es",{numeric:true}));
    }
    async function conLimite(url, opciones, cancelacion, ms=6000) {
        const c = new AbortController();
        const cancelar = () => c.abort();
        if (cancelacion.aborted) c.abort(); else cancelacion.addEventListener("abort", cancelar, {once:true});
        const t = setTimeout(cancelar, ms);
        try { return await consultar(url, {...opciones, signal:c.signal}); }
        finally { clearTimeout(t); cancelacion.removeEventListener("abort", cancelar); }
    }
    async function comprobar(item, signal, cache) {
        const almacenado = cache.confirmado ? cache.urls.has(item.url) ? "En caché" : "Sin copia en caché activa" : "Caché no confirmada";
        if (signal.aborted || navigator.onLine === false) return {...item, estado:"incierto", detalle:signal.aborted ? "Cancelado" : "Sin conexión · servidor sin comprobar", almacenado};
        try {
            const r = await conLimite(item.url, {method:"HEAD", cache:"no-store", redirect:"manual"}, signal);
            if (r.type === "opaqueredirect" || r.status === 0 || r.status === 405 || r.status === 501) return {...item,estado:"incierto",detalle:r.status ? `HEAD no admitido (HTTP ${r.status})` : "Redirección no verificada", almacenado};
            return {...item, estado:r.ok ? "ok" : "error", detalle:`HTTP ${r.status}`, almacenado};
        } catch { return {...item,estado:"incierto",detalle:signal.aborted ? "Cancelado" : "Red o tiempo de espera", almacenado}; }
    }
    function pintar() {
        for (const [id,estado] of [["diag-ok","ok"],["diag-error","error"],["diag-incierto","incierto"]]) texto(id,resultados.filter(r => r.estado === estado).length);
        const filtro = $("diag-filtro").value;
        const visibles = resultados.filter(r => filtro === "todos" || r.estado === filtro);
        const frag = document.createDocumentFragment();
        for (const r of visibles) {
            const fila = nodo("article",null,"diag-ruta"); fila.dataset.estado = r.estado;
            const col = nodo("div"); col.append(nodo("strong",r.ruta),nodo("small",r.almacenado));
            fila.append(col,nodo("span",r.detalle,"diag-etiqueta")); frag.append(fila);
        }
        if (!visibles.length) frag.append(nodo("p",resultados.length ? "No hay resultados para este filtro." : "Sin resultados todavía.","diag-secundario"));
        $("diag-rutas").replaceChildren(frag);
    }
    async function ejecutar() {
        if (ejecucion) return;
        const control = new AbortController(); ejecucion = control;
        $("diag-ejecutar").disabled = true; $("diag-cancelar").disabled = false;
        resultados = []; pintar(); $("diag-progreso").max = 1; $("diag-progreso").value = 0;
        texto("diag-estado","Preparando catálogo e inventario de caché…");
        try {
            // Catálogo editorial, no la versión fusionada que puede ocultar rutas retiradas.
            const res = await conLimite(new URL("data/unidades.json",document.baseURI),{},control.signal);
            if (!res.ok) throw Error("Catálogo no disponible");
            const rutas = catalogar(await res.json());
            const cache = await inspeccionar();
            if (control.signal.aborted) return;
            $("diag-progreso").max = Math.max(1,rutas.length);
            let siguiente=0, terminadas=0;
            const ordenados = new Array(rutas.length);
            async function lote() {
                while (!control.signal.aborted && siguiente < rutas.length) {
                    const i = siguiente++;
                    const r = await comprobar(rutas[i],control.signal,cache);
                    if (control.signal.aborted) break;
                    ordenados[i] = r; terminadas++;
                    $("diag-progreso").value = terminadas;
                    texto("diag-estado",`Comprobadas ${terminadas} de ${rutas.length} rutas…`);
                    // Actualizar por lotes pequeños, sin recrear toda la lista por cada respuesta.
                    if (terminadas % 8 === 0 || terminadas === rutas.length) { resultados = ordenados.filter(Boolean); pintar(); }
                }
            }
            await Promise.all(Array.from({length:Math.min(4,rutas.length)},lote));
            resultados = ordenados.filter(Boolean); pintar();
            texto("diag-estado",control.signal.aborted ? `Cancelado · ${terminadas} de ${rutas.length} rutas comprobadas.` : `Comprobación terminada · ${terminadas} rutas · ${fecha(new Date().toISOString())}.`);
            if (!control.signal.aborted) {
                const ok = resultados.filter(r=>r.estado==="ok").length, error = resultados.filter(r=>r.estado==="error").length, incierto = resultados.filter(r=>r.estado==="incierto").length;
                window.PWHubNotificaciones?.registrar({clave:`diagnostico:${ok}:${error}:${incierto}`,categoria:"diagnostico",titulo:"Diagnóstico terminado",detalle:`${ok} rutas correctas · ${error} con error HTTP · ${incierto} sin confirmación. Consulta Diagnóstico para los detalles.`});
            }
        } catch {
            texto("diag-estado",control.signal.aborted ? "Comprobación cancelada." : "No se pudo leer el catálogo. No se han confirmado las rutas.");
            if (!control.signal.aborted) window.PWHubNotificaciones?.registrar({clave:"diagnostico:catalogo",categoria:"diagnostico",titulo:"Diagnóstico no disponible",detalle:"No se pudo leer el catálogo. No se han confirmado las rutas."});
        }
        finally { if (control.signal.aborted && !resultados.length) texto("diag-estado","Comprobación cancelada."); ejecucion=null; $("diag-ejecutar").disabled=false; $("diag-cancelar").disabled=true; }
    }
    $("diag-ejecutar").addEventListener("click",ejecutar);
    $("diag-cancelar").addEventListener("click",() => ejecucion?.abort());
    $("diag-filtro").addEventListener("change",pintar);
    window.addEventListener("pw-hub:sincronizacion",actualizarSync);
    window.addEventListener("pw-hub:vista",e => { if (e.detail?.destino === "diagnostico") inspeccionar(); else ejecucion?.abort(); });
    navigator.serviceWorker?.addEventListener("controllerchange",() => { if (document.body.dataset.hubDestino === "diagnostico") inspeccionar(); });
    texto("diag-version",version); actualizarSync();
    if (document.body.dataset.hubDestino === "diagnostico") inspeccionar();
})();
