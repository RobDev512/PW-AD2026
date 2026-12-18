/* PW Hub · actualizaciones controladas. No modifica preferencias ni datos académicos. */
(() => {
    "use strict";
    const VERSION_PAGINA = "2.3.0";
    const sw = navigator.serviceWorker;
    const $ = id => document.getElementById(`pw-upd-${id}`);
    const ui = { buscar: $("buscar"), estado: $("estado"), aviso: $("aviso"), titulo: $("titulo"), detalle: $("detalle"), aplicar: $("aplicar"), posponer: $("posponer") };
    if (Object.values(ui).some(x => !x)) return;
    let registro, pendiente, pospuesto, solicitado, recargaPendiente = false, comprobando = false, recargando = false;
    let controlador = sw?.controller || null;
    let ultimaConsulta = 0;
    let versionControlador = null;
    let falloInstalacion = false;
    let temporizadorActivacion;
    let infoPendiente = null, consultaAnuncio = 0;
    const extra = { versiones: $("versiones"), desde: $("desde"), hacia: $("hacia"), consulta: $("consulta") };
    function actualizarVersiones(info) {
        if (!extra.versiones || !extra.desde || !extra.hacia) return;
        extra.versiones.hidden = !info?.version;
        extra.desde.textContent = `v${VERSION_PAGINA}`;
        extra.hacia.textContent = info?.version ? `v${info.version}` : "";
    }
    function registrarConsulta() {
        if (!extra.consulta) return;
        extra.consulta.textContent = `Última consulta: ${new Date().toLocaleTimeString("es-MX", {hour:"2-digit", minute:"2-digit"})}`;
        extra.consulta.hidden = false;
        const consultaConfig = $("config-consulta");
        if (consultaConfig) { consultaConfig.textContent = extra.consulta.textContent; consultaConfig.hidden = false; }
    }
    const observados = new WeakSet();
    const respuestaManual = $("respuesta");
    let temporizadorRespuesta;
    function feedback(texto) {
        if (!respuestaManual) return;
        clearTimeout(temporizadorRespuesta);
        respuestaManual.textContent = texto;
        respuestaManual.hidden = false;
        temporizadorRespuesta = setTimeout(() => { respuestaManual.hidden = true; }, 5000);
    }
    const estado = texto => {
        ui.estado.textContent = texto;
        const estadoConfig = $("config-estado");
        if (estadoConfig) estadoConfig.textContent = texto;
        ui.buscar.title = `Buscar actualizaciones · ${texto}`;
        ui.buscar.dataset.estado = /Actualización disponible|Recarga pendiente/.test(texto) ? "pendiente" : "";
        const accesoConfig = document.getElementById("abrir-personalizacion");
        if (accesoConfig) accesoConfig.dataset.actualizacion = ui.buscar.dataset.estado;
    };
    const mostrar = (titulo, texto, accion = "Actualizar ahora") => {
        ui.titulo.textContent = titulo;
        ui.detalle.textContent = texto;
        ui.aplicar.textContent = accion;
        ui.aplicar.disabled = false;
        ui.posponer.disabled = false;
        ui.aviso.hidden = false;
        if (respuestaManual) respuestaManual.hidden = true;
    };
    function mensaje(worker, tipo, limite = 1800) {
        return new Promise(resolve => {
            if (!worker) return resolve(null);
            const canal = new MessageChannel();
            const terminar = dato => { clearTimeout(t); canal.port1.close(); resolve(dato); };
            const t = setTimeout(() => terminar(null), limite);
            canal.port1.onmessage = e => terminar(e.data);
            try { worker.postMessage({ tipo }, [canal.port2]); }
            catch { terminar(null); }
        });
    }
    async function anunciar(worker, forzar = false) {
        if (!worker || solicitado || recargaPendiente) return;
        if (pendiente !== worker) infoPendiente = null;
        pendiente = worker;
        if (pospuesto === worker && !forzar) {
            estado("Actualización disponible · pospuesta");
            return;
        }
        estado("Actualización disponible");
        const turno = ++consultaAnuncio;
        const info = await mensaje(worker, "VERSION_HUB");
        if (turno !== consultaAnuncio || pendiente !== worker || solicitado || recargaPendiente || (pospuesto === worker && !forzar)) return;
        infoPendiente = info;
        if (registro?.waiting !== worker) { revisar(); return; }
        if (info?.version && info?.cache) window.PWHubNotificaciones?.registrar({
            clave:`actualizacion:${info.cache}`, categoria:"actualizaciones", unica:true,
            titulo:"Actualización disponible", detalle:`PW Hub v${info.version} está listo (${info.cache.replace("pw-hub-offline-", "")}). Puedes activarlo desde General.`
        });
        actualizarVersiones(info);
        mostrar("Actualización disponible", `${info?.version ? `PW Hub v${info.version} está listo.` : "Una versión nueva está lista."} Puedes continuar y actualizar cuando termines.`);
    }
    function revisar(forzar = false) {
        if (!registro || solicitado || recargaPendiente) return;
        if (registro.waiting && registro.active) { observarWorker(registro.waiting); anunciar(registro.waiting, forzar); return; }
        pendiente = null;
        infoPendiente = null;
        ++consultaAnuncio;
        actualizarVersiones(null);
        ui.aviso.hidden = true;
        if (registro.installing) estado("Preparando recursos…");
        else if (falloInstalacion) estado("No se pudo preparar la actualización. Puedes reintentar.");
        else if (!navigator.onLine) estado("Sin conexión · versión instalada disponible");
        else if (registro.active) estado("Sin actualizaciones pendientes");
    }
    function observarWorker(worker) {
        if (!worker || observados.has(worker)) return;
        observados.add(worker);
        worker.addEventListener("statechange", () => {
            if (worker.state === "redundant" && !registro.waiting && !solicitado && !recargaPendiente) {
                falloInstalacion = true;
                window.PWHubNotificaciones?.registrar({clave:"actualizacion:fallo",categoria:"actualizaciones",titulo:"Preparación de actualización fallida",detalle:"El navegador no pudo preparar una copia nueva. Puedes reintentar desde General."});
                estado("No se pudo preparar la actualización. Puedes reintentar.");
                if (respuestaManual && !respuestaManual.hidden) feedback(ui.estado.textContent);
                return;
            }
            revisar();
        });
    }
    function observar(r) {
        if (registro === r) return;
        registro = r;
        ui.buscar.disabled = false;
        registro.addEventListener("updatefound", () => { falloInstalacion = false; observarWorker(registro.installing); revisar(); });
        observarWorker(registro.installing);
        observarWorker(registro.waiting);
        revisar();
        comprobarControlador();
    }
    async function comprobarControlador() {
        const actual = controlador;
        if (!actual) return;
        const info = await mensaje(actual, "VERSION_HUB");
        if (actual !== controlador || recargando) return;
        versionControlador = info?.version || null;
        if(versionControlador===VERSION_PAGINA){try{const anterior=sessionStorage.getItem("pw-hub-actualizacion-pendiente");if(anterior && anterior!==VERSION_PAGINA && window.PWHubNotificaciones){sessionStorage.removeItem("pw-hub-actualizacion-pendiente");window.PWHubNotificaciones.registrar({clave:"instalada:"+VERSION_PAGINA,categoria:"actualizaciones",titulo:"Actualización instalada",detalle:"PW Hub v"+VERSION_PAGINA+" está activo.",unica:true});}}catch{}}
        if (versionControlador && versionControlador !== VERSION_PAGINA && !solicitado) {
            recargaPendiente = true;
            estado("Recarga pendiente");
            mostrarRecarga();
        }
    }
    async function buscar(manual = false) {
        if (!registro || comprobando || solicitado) return;
        if (recargaPendiente) { mostrarRecarga(); return; }
        if (registro.waiting && registro.active) {
            if (manual) { pospuesto = null; registrarConsulta(); }
            revisar(manual);
            return;
        }
        if (!navigator.onLine) { if (manual) { estado("Sin conexión. Intenta cuando vuelva la red."); feedback(ui.estado.textContent); } return; }
        if (!manual && Date.now() - ultimaConsulta < 300000) return;
        ultimaConsulta = Date.now(); comprobando = true; falloInstalacion = false; ui.buscar.disabled = true;
        if (manual) { estado("Buscando actualizaciones…"); feedback(ui.estado.textContent); }
        ui.buscar.setAttribute("aria-busy", "true");
        try { await registro.update(); registrarConsulta(); revisar(manual); }
        catch { estado("No se pudo consultar la actualización. Reintenta más tarde.");
            if (manual) window.PWHubNotificaciones?.registrar({clave:"actualizacion:consulta",categoria:"actualizaciones",titulo:"Consulta de actualización fallida",detalle:"No se pudo consultar el Service Worker. Reintenta cuando haya conexión."});
        }
        finally {
            comprobando = false; ui.buscar.disabled = false;
            ui.buscar.removeAttribute("aria-busy");
            if (manual && ui.aviso.hidden) feedback(ui.estado.textContent);
        }
    }
    function mostrarRecarga() {
        actualizarVersiones(versionControlador ? { version: versionControlador } : null);
        mostrar("Versión activada", "El controlador cambió. Recarga esta pestaña cuando termines para usar la interfaz nueva.", "Recargar ahora");
    }
    function recargar() {
        if (recargando) return;
        recargando = true;
        try {sessionStorage.setItem("pw-hub-actualizacion-pendiente",VERSION_PAGINA);} catch {}
        window.location.reload();
    }
    ui.buscar.addEventListener("click", () => buscar(true));
    ui.posponer.addEventListener("click", () => {
        if (solicitado) return;
        pospuesto = pendiente;
        ui.aviso.hidden = true;
        estado(recargaPendiente ? "Recarga pendiente" : "Actualización disponible · pospuesta");
    });
    ui.aplicar.addEventListener("click", async () => {
        if (recargaPendiente) { recargar(); return; }
        const worker = registro?.waiting;
        if (!worker || solicitado) { revisar(); return; }
        solicitado = worker;
        ++consultaAnuncio;
        ui.aplicar.disabled = ui.posponer.disabled = true;
        ui.detalle.textContent = "Activando la actualización…";
        const respuesta = await mensaje(worker, "ACTIVAR_ACTUALIZACION_HUB", 5000);
        if (recargando || solicitado !== worker) return;
        if (!respuesta?.ok) {
            solicitado = null;
            if (registro.waiting !== worker) { revisar(); return; }
            actualizarVersiones(infoPendiente);
            mostrar("Actualización disponible", respuesta?.motivo === "pestanas" ? "Cierra las demás ventanas (incluida la aplicación instalada), pestañas y visores de PW Hub para actualizar sin interrumpirlos." : "No se pudo activar todavía. Puedes reintentar o continuar.");
            return;
        }
        temporizadorActivacion = setTimeout(() => {
            if (solicitado === worker && !recargando) {
                solicitado = null;
                if (!registro.waiting) { recargaPendiente = true; mostrarRecarga(); }
                else mostrar("Actualización disponible", "La activación está tardando. Puedes reintentar.");
            }
        }, 15000);
    });
    if (!sw) { estado("Actualizaciones no disponibles en este navegador"); return; }
    sw.addEventListener("controllerchange", () => {
        const anterior = controlador;
        controlador = sw.controller;
        if (!controlador || anterior === controlador) return;
        if (solicitado && controlador === solicitado) {
            clearTimeout(temporizadorActivacion); recargar(); return;
        }
        versionControlador = null;
        if (anterior) {
            solicitado = null; clearTimeout(temporizadorActivacion);
            recargaPendiente = true; estado("Recarga pendiente"); mostrarRecarga();
        } else { revisar(); }
        comprobarControlador();
    });
    window.addEventListener("offline", () => { if (!solicitado && !recargaPendiente) revisar(); });
    window.addEventListener("online", () => { ultimaConsulta = 0; buscar(); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") buscar(); });
    window.PWHubActualizaciones = { observar, errorRegistro: () => estado("Modo offline no disponible. El Hub sigue funcionando.") };
})();
