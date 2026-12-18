/* PW Hub: historial técnico local. Entrega local opcional; sin Web Push ni servicios externos. */
(() => {
    "use strict";
    const CLAVE = "pw-hub-notificaciones-v1";
    const MAX = 60, MAX_VISTOS = 120;
    const categorias = {actualizaciones:"Actualizaciones", sincronizacion:"Sincronización", diagnostico:"Diagnóstico", almacenamiento:"Almacenamiento", acciones:"Acciones del Hub", novedades:"Novedades académicas"};
    const $ = id => document.getElementById(id);
    const lista = $("pw-notif-lista");
    if (!lista) return;
    const base = () => ({esquema:1, habilitado:true, avisos:[], vistos:[], estados:{}, entrega:{toast:true,native:false,duracion:5,categorias:Object.keys(categorias)}});
    let datos = base(), persistente = true;
    const cadena = (v, n) => typeof v === "string" ? v.slice(0,n) : "";
    function leer() {
        try {
            const raw = localStorage.getItem(CLAVE);
            if (!raw) return base();
            const obj = JSON.parse(raw);
            if (obj?.esquema !== 1) return base();
            return {esquema:1, habilitado:obj.habilitado !== false,
                entrega:{categoriasMigradas:true,toast:obj.entrega?.toast!==false,native:obj.entrega?.native===true,duracion:[0,5,10].includes(obj.entrega?.duracion)?obj.entrega.duracion:5,categorias:Array.isArray(obj.entrega?.categorias)?Object.keys(categorias).filter(k=>obj.entrega.categorias.includes(k)||(!obj.entrega.categoriasMigradas && ["acciones","novedades"].includes(k))):Object.keys(categorias)},
                avisos:(Array.isArray(obj.avisos) ? obj.avisos : []).filter(a => a && Object.hasOwn(categorias,a.categoria) && typeof a.id === "string" && typeof a.titulo === "string" && typeof a.detalle === "string" && Number.isFinite(a.fecha)).slice(0,MAX).map(a => ({id:cadena(a.id,200),categoria:a.categoria,titulo:cadena(a.titulo,120),detalle:cadena(a.detalle,400),fecha:a.fecha,leido:a.leido===true})),
                vistos:(Array.isArray(obj.vistos) ? obj.vistos : []).filter(a => a && typeof a.clave === "string" && Number.isFinite(a.fecha)).slice(0,MAX_VISTOS).map(a=>({clave:cadena(a.clave,200),fecha:a.fecha})),
                estados:Object.fromEntries(["sync","shell"].filter(k=>typeof obj.estados?.[k] === "string").map(k=>[k,cadena(obj.estados[k],40)]))};
        } catch { persistente = false; return datos; }
    }
    function guardar() {
        try { localStorage.setItem(CLAVE, JSON.stringify(datos)); persistente = true; }
        catch { persistente = false; }
        pintar();
    }
    function refrescar() { if (persistente) datos = leer(); }
    datos = leer();
    const crear = (tag, texto, clase) => { const n = document.createElement(tag); if (texto != null) n.textContent = texto; if (clase) n.className = clase; return n; };
    const fecha = ms => new Date(ms).toLocaleString("es-MX", {dateStyle:"short",timeStyle:"short"});
    // Una clave representa un hecho real. Se limita el historial y se evita repetir
    // el mismo aviso durante consultas automáticas o después de limpiar la lista.
    function agregar(aviso, ahora = Date.now()) {
        if (!aviso || !Object.hasOwn(categorias,aviso.categoria)) return false;
        const clave = cadena(aviso.clave,200), titulo = cadena(aviso.titulo,120), detalle = cadena(aviso.detalle,400);
        if (!clave || !titulo) return false;
        const anterior = datos.vistos.find(v=>v.clave===clave);
        const intervalo = aviso.unica ? Infinity : 30*60*1000;
        if (anterior && ahora-anterior.fecha < intervalo) return false;
        datos.vistos = [{clave,fecha:ahora},...datos.vistos.filter(v=>v.clave!==clave)].slice(0,MAX_VISTOS);
        datos.avisos.unshift({id:`${ahora}-${Math.random().toString(36).slice(2)}`,categoria:aviso.categoria,titulo,detalle,fecha:ahora,leido:false});
        datos.avisos = datos.avisos.slice(0,MAX);
        return true;
    }
    function registrar(aviso) { refrescar(); if (!aviso || !Object.hasOwn(categorias,aviso.categoria)) return; if (datos.habilitado) {if (agregar(aviso)) {guardar(); entregar(datos.avisos[0]);}} else {const clave=aviso.clave; if(!clave || datos.vistos.some(v=>v.clave===clave && Date.now()-v.fecha<(aviso.unica?Infinity:1800000)))return; datos.vistos=[{clave,fecha:Date.now()},...datos.vistos].slice(0,MAX_VISTOS);guardar();entregar({...aviso,id:String(Date.now())});} }
    function accion(titulo,detalle){refrescar();if(datos.entrega.toast && datos.entrega.categorias.includes("acciones") && document.visibilityState==="visible")toast({categoria:"acciones",titulo,detalle,efimero:true});}
    // Solo se registra una recuperación si antes hubo un fallo real observado.
    function transicion(clave, estado, aviso, inicial = false) {
        if (!["sync","shell"].includes(clave)) return;
        refrescar();
        const anterior = datos.estados[clave];
        if (anterior === estado) return;
        datos.estados[clave] = estado;
        if ((anterior || inicial) && aviso) {
            // Un nuevo cambio de estado es un episodio diferente, no un duplicado.
            datos.vistos = datos.vistos.filter(v=>v.clave!==aviso.clave);
            registrar(aviso); datos.estados[clave]=estado; guardar(); return;
        }
        guardar();
    }
    function pintar() {
        const n = datos.avisos.filter(a=>!a.leido).length;
        for (const id of ["pw-notif-tab-contador","pw-notif-flotante-contador"]) {
            const b = $(id); b.hidden = !n; b.textContent = String(n);
        }
        $("pw-config-tab-notificaciones").setAttribute("aria-label", `Notificaciones${n ? `, ${n} sin leer` : ""}`);
        const engranaje = $("abrir-personalizacion");
        engranaje.setAttribute("aria-label", `Personalizar Hub${n ? `, ${n} avisos sin leer` : ""}`);
        $("pw-notif-resumen").textContent = `${datos.avisos.length} avisos · ${n} sin leer`;
        $("pw-notif-habilitado").checked = datos.habilitado;
        pintarEntrega();
        $("pw-notif-marcar").disabled = !n;
        $("pw-notif-limpiar").disabled = !datos.avisos.length;
        $("pw-notif-persistencia").textContent = persistente ? "Historial local · máximo 60 avisos. No se incluye en los perfiles ni en la exportación de preferencias." : "El almacenamiento local no está disponible. Los avisos se mantienen solo en esta sesión.";
        const filtro = $("pw-notif-filtro").value;
        const sinLeer = $("pw-notif-sin-leer").checked;
        const visibles = datos.avisos.filter(a=>(filtro==="todos"||a.categoria===filtro)&&(!sinLeer||!a.leido));
        const foco = document.activeElement?.dataset?.avisoId;
        lista.replaceChildren();
        if (!visibles.length) lista.append(crear("li", datos.avisos.length ? "No hay avisos para este filtro." : "Todavía no hay avisos técnicos. Se mostrarán cuando el Hub detecte un evento relevante.","pw-notif-vacio"));
        for (const a of visibles) {
            const fila = crear("li",null,"pw-notif-item"); fila.dataset.leido=String(a.leido);
            const meta = crear("p",`${categorias[a.categoria]} · ${fecha(a.fecha)} · ${a.leido ? "Leído" : "Sin leer"}`,"pw-notif-meta");
            const titulo = crear("h4",a.titulo), detalle = crear("p",a.detalle,"pw-notif-detalle");
            const boton = crear("button",a.leido ? "Marcar sin leer" : "Marcar leído"); boton.type="button"; boton.dataset.avisoId=a.id;
            boton.setAttribute("aria-label",`${boton.textContent}: ${a.titulo}`);
            boton.addEventListener("click",()=>{refrescar(); const item=datos.avisos.find(x=>x.id===a.id); if(item) {item.leido=!item.leido; guardar();}});
            fila.append(meta,titulo,detalle,boton); lista.append(fila);
        }
        // No dejar el foco perdido cuando un aviso desaparece del filtro Sin leer.
        if (foco) ([...lista.querySelectorAll("button")].find(b=>b.dataset.avisoId===foco)||$("pw-notif-sin-leer")).focus({preventScroll:true});
    }
    const zona = crear("div",null,"pw-notif-toasts");
    zona.setAttribute("aria-label","Avisos emergentes"); document.body.append(zona);
    const anuncio = crear("div",null,"pw-notif-anuncio"); anuncio.setAttribute("role","status"); anuncio.setAttribute("aria-live","polite"); zona.append(anuncio);
    const opciones = $("pw-notif-categorias");
    for (const [k,nombre] of Object.entries(categorias)) {
        const label=crear("label"), input=crear("input"); input.type="checkbox"; input.value=k; label.append(input,document.createTextNode(nombre)); opciones.append(label);
        input.addEventListener("change",()=>{refrescar(); datos.entrega.categorias=Object.keys(categorias).filter(c=>c===k?input.checked:datos.entrega.categorias.includes(c)); guardar();});
    }
    const permiso=()=>typeof Notification!=="undefined" && navigator.serviceWorker && window.isSecureContext ? Notification.permission : "no disponible";
    function pintarEntrega() {
        const p=permiso(); $("pw-notif-toast").checked=datos.entrega.toast; $("pw-notif-native").checked=datos.entrega.native;
        $("pw-notif-duracion").value=String(datos.entrega.duracion); window.actualizarComboboxesHub?.();
        opciones.querySelectorAll("input").forEach(i=>i.checked=datos.entrega.categorias.includes(i.value));
        $("pw-notif-permiso").textContent="Permiso del sistema: "+({granted:"concedido",denied:"bloqueado (cámbialo en el navegador)",default:"sin solicitar"}[p]||p);
        $("pw-notif-permitir").disabled=p!=="default"; $("pw-notif-prueba").disabled=p==="denied"||p==="no disponible";
        $("pw-notif-native").disabled=p!=="granted";
    }
    function toast(a) {
        const tarjeta=crear("article",null,"pw-notif-toast");
        const cerrar=crear("button","×","pw-notif-cerrar"); cerrar.type="button"; cerrar.setAttribute("aria-label","Cerrar aviso");
        const ver=crear("button","Ver historial"); ver.type="button";
        const total=datos.entrega.duracion*1000; let timer, restante=total, inicio;
        const pista=crear("div",null,"pw-notif-tiempo"), relleno=crear("div",null,"pw-notif-tiempo-relleno"); pista.setAttribute("aria-hidden","true"); pista.append(relleno); let animacion;
        const quitar=()=>{clearTimeout(timer); if(tarjeta.contains(document.activeElement)) ($("panel-personalizacion").classList.contains("abierto") ? $("pw-notif-prueba-toast") : $("abrir-personalizacion")).focus(); tarjeta.remove();};
        const pausa=()=>{if(timer){clearTimeout(timer);animacion?.pause();timer=null;restante=Math.max(0,restante-(performance.now()-inicio));}};
        const seguir=()=>{if(!total||timer||tarjeta.matches(":hover")||tarjeta.contains(document.activeElement))return; inicio=performance.now(); if(!animacion && relleno.animate) animacion=relleno.animate([{transform:"scaleX(1)"},{transform:"scaleX(0)"}],{duration:total,fill:"forwards",easing:"linear"}); else animacion?.play(); timer=setTimeout(quitar,restante);};
        cerrar.onclick=quitar; ver.onclick=()=>{quitar(); if(typeof abrirPanelPersonalizacion==="function") abrirPanelPersonalizacion("notificaciones",$("abrir-personalizacion"));};
        tarjeta.append(cerrar,crear("small",categorias[a.categoria]),crear("strong",a.titulo),crear("p",a.detalle)); if(!a.efimero) tarjeta.append(ver);
        if(total) tarjeta.append(pista);
        const prev=zona.querySelectorAll("article"); if(prev.length>=3){const libre=[...prev].find(t=>!t.contains(document.activeElement)&&!t.matches(":hover"));if(!libre)return;libre.querySelector(".pw-notif-cerrar").click();}
        zona.append(tarjeta); anuncio.textContent=a.titulo+". "+a.detalle;
        tarjeta.addEventListener("mouseenter",pausa);tarjeta.addEventListener("mouseleave",seguir);tarjeta.addEventListener("focusin",pausa);tarjeta.addEventListener("focusout",()=>setTimeout(seguir,0)); seguir();
    }
    async function nativa(a) {
        if(permiso()!=="granted") throw Error("Permiso no concedido");
        const reg=await navigator.serviceWorker.getRegistration(new URL("../",document.baseURI).href); if(!reg?.active) throw Error("Service Worker no activo");
        await reg.showNotification(a.titulo,{body:a.detalle,icon:new URL("assets/branding/favicon-192.png",document.baseURI).href,tag:"pw-hub-"+a.id,renotify:false,data:{pwHub:true}});
    }
    function entregar(a) {
        if(!datos.entrega.categorias.includes(a.categoria))return;
        if(document.visibilityState==="visible" && document.hasFocus()){if(datos.entrega.toast)toast(a);}
        else if(datos.entrega.native && permiso()==="granted") nativa(a).catch(()=>{});
    }
    for(const [id,k] of [["pw-notif-toast","toast"],["pw-notif-native","native"],["pw-notif-duracion","duracion"]]) $(id).addEventListener("change",e=>{refrescar();datos.entrega[k]=k==="duracion"?Number(e.target.value):e.target.checked;guardar();});
    $("pw-notif-permitir").onclick=async()=>{try{await Notification.requestPermission();}catch{} pintarEntrega();};
    const prueba=()=>({id:"prueba-"+Date.now(),categoria:"diagnostico",titulo:"PW Hub · Aviso de prueba",detalle:"La entrega de notificaciones está disponible."});
    $("pw-notif-prueba").onclick=async()=>{try{if(permiso()==="default") await Notification.requestPermission(); pintarEntrega(); await nativa(prueba());$("pw-notif-resultado").textContent="Aviso entregado al sistema. Si no aparece, revisa los avisos del navegador y No molestar.";}catch(e){$("pw-notif-resultado").textContent="No se pudo enviar: "+e.message;}};
    $("pw-notif-prueba-toast").onclick=()=>toast(prueba());
    window.addEventListener("focus",pintarEntrega);
    function abrirDesdeAviso(){if(typeof abrirPanelPersonalizacion==="function") abrirPanelPersonalizacion("notificaciones",$("abrir-personalizacion"));}
    navigator.serviceWorker?.addEventListener("message",e=>{if(e.data?.tipo==="ABRIR_NOTIFICACIONES_HUB")abrirDesdeAviso();});
    if(new URL(location.href).searchParams.get("pw-notificaciones")==="1") window.addEventListener("load",()=>{abrirDesdeAviso();const u=new URL(location.href);u.searchParams.delete("pw-notificaciones");history.replaceState(history.state,"",u);},{once:true});
    $("pw-notif-habilitado").addEventListener("change",e=>{refrescar();datos.habilitado=e.target.checked;guardar();});
    $("pw-notif-filtro").addEventListener("change",pintar);
    $("pw-notif-sin-leer").addEventListener("change",pintar);
    $("pw-notif-marcar").addEventListener("click",()=>{refrescar();datos.avisos.forEach(a=>a.leido=true);guardar();$("pw-notif-sin-leer").focus();});
    $("pw-notif-limpiar").addEventListener("click",()=>{if(!confirm("¿Eliminar el historial de avisos técnicos? No se borrarán preferencias, perfiles ni archivos.")) return;refrescar();datos.avisos=[];guardar();$("pw-notif-sin-leer").focus();});
    $("pw-notif-acceso").addEventListener("click",()=>window.PWHubCentroConfiguracion?.seleccionar("notificaciones",true));
    window.addEventListener("storage",e=>{if(e.key===CLAVE || e.key===null){datos=leer();pintar();}});
    window.PWHubNotificaciones = {registrar,transicion,accion};
    window.addEventListener("offline",()=>registrar({clave:"red:offline:"+Date.now(),categoria:"sincronizacion",titulo:"Conexión perdida",detalle:"Puedes seguir usando los recursos disponibles sin conexión."}));
    window.addEventListener("online",()=>accion("Conexión recuperada","El Hub vuelve a tener acceso a la red."));
    pintar();
})();
