/* Control selectivo de Cache Storage mediante el worker activo. */
(() => {
    "use strict";
    const $ = id => document.getElementById(id), panel = $("pw-config-almacenamiento");
    if (!panel) return;
    const version = "2.2.0-beta.1", raiz = new URL("../",document.baseURI);
    let ocupado=false, rutas={}, inventario=null, catalogoDisponible=false;
    const estadoTexto = () => $("pw-alm-estado").textContent;
    const estado = texto => $("pw-alm-estado").textContent=texto;
    const nodo = (tag,texto,clase) => {const n=document.createElement(tag);n.textContent=texto;if(clase)n.className=clase;return n;};
    const tam = n => `${(n/1048576).toLocaleString("es-MX",{maximumFractionDigits:2})} MiB`;
    async function catalogo() {
        const datos = await window.obtenerDatosHubSincronizados();
        const salida = Object.fromEntries(["U1","U2","U3","U4","U5"].map(u=>[u,new Set()]));
        function recorrer(lista) { for(const item of lista||[]) {
            if (typeof item?.ruta === "string") try {
                const url=new URL(item.ruta,document.baseURI);url.hash="";
                const relativa=decodeURIComponent(url.pathname.slice(raiz.pathname.length));
                const u=/^(U[1-5])\//.exec(relativa)?.[1];
                if(u && url.origin===raiz.origin && url.pathname.startsWith(raiz.pathname) && !url.search && !/\.(mp4|webm|mov|mp3|wav|mkv|avi|m4a)$/i.test(relativa) && !(/^(U5\/CinePass\/)/i.test(relativa) && !/\/01 - Presentación\/5_CinePass\.(pdf|pptx)$/.test(relativa))) salida[u].add(url.href);
            } catch { /* Ruta no válida. */ }
            if(Array.isArray(item?.archivos)) recorrer(item.archivos);
        }}
        for(const u of datos.unidades||[]){recorrer(u.trabajos);recorrer(u.archivosUnidad);}
        recorrer(datos.proyectoFinal?.documentos);
        catalogoDisponible=true;
        rutas=Object.fromEntries(Object.entries(salida).map(([k,v])=>[k,[...v]]));
    }
    function mensaje(accion,unidad) {
        return new Promise((resolve,reject)=>{
            const worker=navigator.serviceWorker?.controller;
            if(!worker) return reject(Error("No hay controlador activo. Recarga o activa la actualización."));
            const canal=new MessageChannel();let timer;
            const cerrar=()=>{clearTimeout(timer);canal.port1.close();};
            const esperar=()=>{clearTimeout(timer);timer=setTimeout(()=>{cerrar();reject(Error("Sin respuesta del controlador. Comprueba el inventario antes de repetir."));},60000);};
            canal.port1.onmessage=e=>{if(e.data?.progreso){estado(e.data.progreso);esperar();return;}cerrar();if(e.data?.error)reject(Error(e.data.error));else resolve(e.data);};
            esperar();try{worker.postMessage({tipo:"ALMACENAMIENTO_HUB",version,accion,unidad,rutas:rutas[unidad]||[]},[canal.port2]);}catch(e){cerrar();reject(e);}
        });
    }
    function pintar(){
        if(!inventario)return;
        const presentes=new Set(inventario.presentes), cont=$("pw-alm-grupos");cont.replaceChildren();
        for(const [k,g] of Object.entries(inventario.grupos)){
            const caja=nodo("article","","pw-alm-grupo");
            caja.append(nodo("h4",k==="shell"?"Interfaz y recursos protegidos":k==="otros"?"Otros recursos":`Unidad ${k.slice(1)}`),nodo("p",`${g.cantidad} entradas · ${tam(g.bytes)} conocidos${g.desconocidos?` · ${g.desconocidos} sin tamaño informado`:""}`));
            if(k==="shell")caja.append(nodo("p",`${inventario.shell.presentes}/${inventario.shell.total} entradas obligatorias de interfaz`));
            if(/^U[1-5]$/.test(k)){
                const lista=rutas[k]||[], n=lista.filter(r=>presentes.has(r)).length;
                caja.append(nodo("p",catalogoDisponible?`${n} de ${lista.length} archivos disponibles sin conexión · ${g.liberables} copias liberables`:`Catálogo no disponible · ${g.liberables} copias liberables`));
                if(catalogoDisponible && lista.length){const barra=document.createElement("progress");barra.max=lista.length;barra.value=n;barra.setAttribute("aria-label",`Disponibilidad offline de ${k}: ${n} de ${lista.length}`);caja.append(barra);caja.append(nodo("p",n===lista.length?"Catálogo preparado":n===0?"Sin archivos preparados":"Disponibilidad parcial"));}
                const acciones=nodo("div","","pw-alm-acciones");
                for(const [a,t,d] of [["preparar","Preparar offline",!lista.length||n===lista.length],["liberar","Liberar unidad",!g.liberables]]){
                    const b=nodo("button",t);b.type="button";b.disabled=ocupado||d;b.addEventListener("click",()=>ejecutar(a,k));acciones.append(b);
                }caja.append(acciones);
            }cont.append(caja);
        }
    }
    async function ejecutar(accion,unidad){
        if(ocupado)return;
        if(accion==="liberar"&&!confirm(`¿Liberar las copias no protegidas de ${unidad}? No se borran los originales ni las preferencias.`))return;
        if(accion==="preparar"&&!confirm(`¿Descargar los recursos elegibles de ${unidad}? Puede consumir datos y espacio.`))return;
        ocupado=true;$("pw-alm-refrescar").disabled=$("pw-alm-reparar").disabled=true;pintar();estado("Consultando…");
        try{
            if(accion==="inventario") {try{await catalogo();}catch{rutas={};catalogoDisponible=false;}}
            const r=await mensaje(accion,unidad);inventario=r.inventario;
            const resultado=r.resultado;
            estado(resultado?`${resultado.ok} ${accion==="liberar"?"eliminados":accion==="reparar"?"reparados":"guardados"} · ${resultado.fallos} fallidos · ${resultado.omitidos} omitidos`:`Inventario activo · ${inventario.cache}`);
            if(resultado)window.PWHubNotificaciones?.registrar({clave:`alm:${accion}:${unidad||"shell"}:${resultado.ok}:${resultado.fallos}`,categoria:"almacenamiento",titulo:`${accion==="liberar"?"Liberación":accion==="reparar"?"Reparación de interfaz":"Preparación offline"}${unidad?` · ${unidad}`:""}`,detalle:$("pw-alm-estado").textContent});
            try{const e=await navigator.storage.estimate();$("pw-alm-cuota").textContent=`Origen completo: ${tam(e.usage||0)} utilizados de una cuota estimada de ${tam(e.quota||0)}.`;}catch{$("pw-alm-cuota").textContent="Estimación del origen no disponible.";}
        }catch(e){estado(e.message||"No se pudo consultar el almacenamiento.");if(accion!=="inventario")window.PWHubNotificaciones?.registrar({clave:`alm:error:${accion}:${unidad||"shell"}:${e.message}`,categoria:"almacenamiento",titulo:"Operación no completada",detalle:estadoTexto()});}
        finally{ocupado=false;$("pw-alm-refrescar").disabled=$("pw-alm-reparar").disabled=false;pintar();}
    }
    $("pw-alm-refrescar").addEventListener("click",()=>ejecutar("inventario"));
    $("pw-alm-reparar").addEventListener("click",()=>ejecutar("reparar"));
    $("pw-config-tab-almacenamiento").addEventListener("click",()=>ejecutar("inventario"));
})();
