/* =========================================================
   PW HUB v1.2.0 - NAVEGACIÓN Y BÚSQUEDA GLOBAL
   Candidato 12
   ========================================================= */

(() => {
    "use strict";

    const VERSION = "1.2.0";
    const MAX_RESULTADOS = 14;
    const RETARDO_URL = 180;

    const SECCIONES = [
        { titulo: "Inicio", detalle: "Resumen académico", destino: "inicio", secciones: [] },
        { titulo: "Progreso general", detalle: "Curso y avance de unidades", destino: "progreso", secciones: ["progreso"] },
        { titulo: "Actividad reciente", detalle: "Últimos cambios del portafolio", destino: "actividad", secciones: ["actividad"] },
        { titulo: "Todos los trabajos", detalle: "Explorador, búsqueda y filtros", destino: "trabajos", secciones: ["trabajos"] },
        { titulo: "Estadísticas", detalle: "Datos calculados del portafolio", destino: "estadisticas", secciones: ["estadisticas"] },
        { titulo: "Historial", detalle: "Cronología académica y técnica", destino: "historial", secciones: ["historial"] },
        { titulo: "Roadmap", detalle: "Versiones publicadas y planeadas", destino: "roadmap", secciones: ["roadmap"] },
        { titulo: "Diagnóstico", detalle: "Estado técnico, Service Worker, caché y rutas de evidencias", destino: "diagnostico", secciones: ["diagnostico"] },
        { titulo: "Acerca de PW Hub", detalle: "Configuración · identidad técnica, versión, arquitectura, tecnologías y créditos", destino: "acerca", secciones: [] },
        { titulo: "Documentación", detalle: "README, Historial y Roadmap Markdown", destino: "documentacion", secciones: ["documentacion"] }
    ];

    const PARAMETROS_CONTEXTO = {
        trabajos: ["trabajos-q", "trabajos-unidad", "trabajos-tipo", "trabajos-orden", "trabajos-tecnologia", "trabajos-actividad", "trabajos-vista"],
        historial: ["historial-q", "historial-unidad", "historial-tipo", "historial-vista"],
        roadmap: ["roadmap-filtro", "roadmap-vista", "roadmap-item"],
        documentacion: ["doc", "doc-seccion"]
    };

    let indice = [];
    let resultados = [];
    let seleccionado = 0;
    let abierto = false;
    let construccionIndice = null;
    let temporizadorURL = null;
    let restaurando = false;
    let ultimoActivador = null;
    let observadorFondo = null;
    const fondoInerte = new Set();
    let navegacionTeclado = false;
    function visibleFoco(el) {
        return !!el?.isConnected && !!el.getClientRects().length && !el.closest('[hidden],[inert],[aria-hidden="true"]') && getComputedStyle(el).visibility === 'visible';
    }
    function bloquearFondoPaleta() {
        const paleta = document.getElementById("pw-paleta-comandos");
        if (!abierto || !paleta) return;
        for (const el of document.body.children) {
            if (el === paleta || el.matches('script,style,svg') || el.inert) continue;
            el.inert = true; fondoInerte.add(el);
        }
    }
    function liberarFondoPaleta() {
        observadorFondo?.disconnect(); observadorFondo = null;
        for (const el of fondoInerte) el.inert = false;
        fondoInerte.clear();
    }
    function actualizarActivadores() {
        for (const id of ["pw-busqueda-nav", "pw-busqueda-flotante"]) {
            document.getElementById(id)?.setAttribute("aria-expanded", String(abierto));
        }
    }
    let rafMenusNavegacion = 0;

    window.PWHubBusquedaGlobal = {
        version: VERSION,
        abrir: abrirPaleta,
        cerrar: cerrarPaleta,
        reconstruir: reconstruirIndice,
        restaurarURL: aplicarEstadoDesdeURL
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar, { once: true });
    } else {
        iniciar();
    }

    function iniciar() {
        crearBotonesBusqueda();
        crearPaleta();
        registrarBloqueoInterfaz();
        registrarAtajos();
        registrarVisibilidadBusqueda();
        registrarEstadoCompartible();
        registrarAjusteDesplegablesNavegacion();
        reconstruirIndice();

        window.setTimeout(() => aplicarEstadoDesdeURL(), 120);
        window.setTimeout(() => aplicarEstadoDesdeURL(), 700);
        window.setTimeout(() => aplicarEstadoDesdeURL(), 1600);

        window.addEventListener("popstate", () => {
            window.setTimeout(() => aplicarEstadoDesdeURL(), 40);
        });

        window.addEventListener("hashchange", () => {
            window.setTimeout(() => aplicarEstadoDesdeURL(), 40);
        });

        window.addEventListener("pw-hub-catalogo-actualizado", () => {
            reconstruirIndice(true);
        });
    }

    function crearBotonesBusqueda() {
        crearBotonNavegacion();
        crearBotonFlotanteMovil();
    }

    function crearBotonNavegacion() {
        if (document.getElementById("pw-busqueda-nav")) return;

        const interior = document.querySelector(".navegacion-interior");
        if (!interior) return;

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "pw-busqueda-nav";
        boton.id = "pw-busqueda-nav";
        boton.setAttribute("aria-label", "Abrir búsqueda global");
        boton.setAttribute("aria-haspopup", "dialog");
        boton.setAttribute("aria-controls", "pw-paleta-comandos");
        boton.setAttribute("aria-expanded", "false");
        boton.setAttribute("aria-keyshortcuts", "Control+K Meta+K");
        boton.title = "Buscar en PW Hub · Ctrl/Cmd + K";
        boton.innerHTML = `
            <svg class="pw-busqueda-nav-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5"></circle>
                <path d="m16 16 4.2 4.2"></path>
            </svg>
            <span class="pw-busqueda-nav-texto">Buscar</span>
            <span class="pw-busqueda-nav-atajo">Ctrl K</span>
        `;
        boton.addEventListener("click", abrirPaleta);

        const github = interior.querySelector(".nav-github");
        interior.insertBefore(boton, github || null);
    }

    function crearBotonFlotanteMovil() {
        if (document.getElementById("pw-busqueda-flotante")) return;

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "nav-configuracion configuracion-flotante pw-busqueda-flotante";
        boton.id = "pw-busqueda-flotante";
        boton.setAttribute("aria-label", "Abrir búsqueda global");
        boton.setAttribute("aria-haspopup", "dialog");
        boton.setAttribute("aria-controls", "pw-paleta-comandos");
        boton.setAttribute("aria-expanded", "false");
        boton.setAttribute("aria-keyshortcuts", "Control+K Meta+K");
        boton.title = "Buscar en PW Hub";
        boton.innerHTML = `
            <span class="nav-configuracion-icono pw-busqueda-flotante-icono" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="11" cy="11" r="6.5"></circle>
                    <path d="m16 16 4.2 4.2"></path>
                </svg>
            </span>
        `;
        boton.addEventListener("click", abrirPaleta);
        document.body.appendChild(boton);
    }

    function crearPaleta() {
        if (document.getElementById("pw-paleta-comandos")) return;

        const paleta = document.createElement("div");
        paleta.className = "pw-paleta";
        paleta.id = "pw-paleta-comandos";
        paleta.hidden = true;
        paleta.setAttribute("role", "dialog");
        paleta.setAttribute("aria-modal", "true");
        paleta.setAttribute("aria-label", "Búsqueda global de PW Hub");
        paleta.innerHTML = `
            <div class="pw-paleta-panel">
                <div class="pw-paleta-cabecera">
                    <svg class="pw-paleta-lupa" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                        <circle cx="11" cy="11" r="6.5"></circle>
                        <path d="m16 16 4.2 4.2"></path>
                    </svg>
                    <input
                        id="pw-paleta-busqueda"
                        class="pw-paleta-input"
                        type="search"
                        autocomplete="off"
                        spellcheck="false"
                        placeholder="Buscar unidades, trabajos, CinePass, historial..."
                        aria-label="Buscar en PW Hub"
                        role="combobox" aria-autocomplete="list"
                        aria-controls="pw-paleta-resultados" aria-expanded="false"
                        aria-describedby="pw-paleta-instrucciones"
                    >
                    <button type="button" class="pw-paleta-cerrar" id="pw-paleta-cerrar" aria-label="Cerrar búsqueda global">Esc</button>
                </div>
                <div class="pw-paleta-meta">
                    <span id="pw-paleta-estado" role="status" aria-live="polite" aria-atomic="true">Escribe para buscar en todo el Hub</span>
                    <span>Ctrl/Cmd + K</span>
                </div>
                <div class="pw-paleta-resultados" id="pw-paleta-resultados" role="listbox" aria-label="Resultados de búsqueda"></div>
                <p id="pw-paleta-vacio" class="pw-paleta-vacio" hidden>No se encontraron coincidencias entre las secciones visibles. Puedes activar más contenido desde Configuración.</p>
                <div class="pw-paleta-pie" id="pw-paleta-instrucciones">
                    <span><kbd>↑</kbd><kbd>↓</kbd> navegar</span>
                    <span><kbd>Enter</kbd> abrir</span>
                    <span><kbd>Esc</kbd> cerrar</span>
                </div>
            </div>
        `;

        document.body.appendChild(paleta);

        const input = paleta.querySelector("#pw-paleta-busqueda");
        const cerrar = paleta.querySelector("#pw-paleta-cerrar");

        input.addEventListener("input", () => { seleccionado = 0; renderizarResultados(); });
        input.addEventListener("keydown", manejarTecladoPaleta);
        cerrar.addEventListener("click", cerrarPaleta);

        paleta.addEventListener("keydown", evento => {
            if (!abierto || evento.key !== "Tab") return;
            // El único orden de Tab de este diálogo es campo y botón Cerrar;
            // las opciones se recorren con las flechas desde el campo.
            evento.preventDefault();
            (document.activeElement === input ? cerrar : input).focus();
        });
        document.addEventListener("focusin", evento => {
            if (abierto && !paleta.contains(evento.target)) input.focus({preventScroll:true});
        });
        paleta.addEventListener("mousedown", (evento) => {
            if (evento.target === paleta) cerrarPaleta();
        });
    }

    function registrarBloqueoInterfaz() {
        if (!document.body || document.body.dataset.pwBloqueoRegistrado === "true") {
            actualizarBloqueoInterfaz();
            return;
        }

        document.body.dataset.pwBloqueoRegistrado = "true";

        const observador = new MutationObserver(() => {
            actualizarBloqueoInterfaz();
        });

        observador.observe(document.body, {
            attributes: true,
            attributeFilter: ["class"]
        });

        actualizarBloqueoInterfaz();
    }

    function actualizarBloqueoInterfaz() {
        if (!document.body) return;

        const bloquear =
            abierto ||
            document.body.classList.contains("personalizacion-abierta");

        document.documentElement.classList.toggle(
            "pw-scroll-bloqueado",
            bloquear
        );

        document.body.classList.toggle(
            "pw-scroll-bloqueado",
            bloquear
        );
    }

    function registrarAjusteDesplegablesNavegacion() {
        const navegacion = document.querySelector(".navegacion-hub");
        if (!navegacion) return;

        const programar = () => {
            window.cancelAnimationFrame(rafMenusNavegacion);
            rafMenusNavegacion = window.requestAnimationFrame(
                ajustarDesplegablesNavegacion
            );
        };

        navegacion.addEventListener("click", (evento) => {
            if (evento.target.closest(".nav-desplegable-boton")) {
                window.setTimeout(programar, 0);
            }
        });

        window.addEventListener("resize", programar, { passive: true });
        window.addEventListener("scroll", programar, { passive: true });

        const observador = new MutationObserver(programar);
        observador.observe(navegacion, {
            subtree: true,
            attributes: true,
            attributeFilter: ["hidden"]
        });
    }

    function ajustarDesplegablesNavegacion() {
        const menus = document.querySelectorAll(
            ".navegacion-hub .nav-desplegable-menu"
        );

        menus.forEach((menu) => {
            if (window.innerWidth <= 650 || menu.hidden) {
                menu.classList.remove("pw-menu-ajustado-v12");
                menu.style.removeProperty("max-height");
                menu.style.removeProperty("--pw-menu-ajuste-x");
                return;
            }

            menu.style.removeProperty("max-height");
            menu.style.setProperty("--pw-menu-ajuste-x", "0px");
            menu.classList.add("pw-menu-ajustado-v12");

            let rect = menu.getBoundingClientRect();
            const margenHorizontal = 14;
            const limiteDerecho = window.innerWidth - margenHorizontal;
            let ajusteX = 0;

            if (rect.left < margenHorizontal) {
                ajusteX += margenHorizontal - rect.left;
            }

            if (rect.right + ajusteX > limiteDerecho) {
                ajusteX += limiteDerecho - (rect.right + ajusteX);
            }

            menu.style.setProperty(
                "--pw-menu-ajuste-x",
                `${Math.round(ajusteX)}px`
            );

            rect = menu.getBoundingClientRect();
            const disponible = Math.floor(
                window.innerHeight - rect.top - 14
            );
            const limite = Math.min(520, Math.max(80, disponible));

            menu.style.maxHeight = `${limite}px`;
        });
    }

    function registrarAtajos() {
        document.addEventListener("keydown", (evento) => {
            if (document.getElementById("pw-presentacion")?.open || document.body.classList.contains("personalizacion-abierta")) return;
            if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "k") {
                evento.preventDefault();
                evento.stopPropagation();
                abierto ? cerrarPaleta() : abrirPaleta();
                return;
            }

            if (evento.key === "Escape" && abierto) {
                evento.preventDefault();
                evento.stopPropagation();
                cerrarPaleta();
            }
        }, true);
    }

    async function abrirPaleta(evento) {
        if (abierto || document.getElementById("pw-presentacion")?.open || document.body.classList.contains("personalizacion-abierta")) return;
        const paleta = document.getElementById("pw-paleta-comandos");
        const input = document.getElementById("pw-paleta-busqueda");
        if (!paleta || !input) return;
        ultimoActivador = evento?.currentTarget instanceof HTMLElement ? evento.currentTarget : document.activeElement;
        paleta.hidden = false;
        abierto = true;
        document.body.dataset.pwPaletaAbierta = "true";
        actualizarActivadores();
        actualizarBloqueoInterfaz();
        input.value = "";
        seleccionado = 0;
        renderizarResultados();
        bloquearFondoPaleta();
        observadorFondo = new MutationObserver(bloquearFondoPaleta);
        observadorFondo.observe(document.body, {childList:true});
        input.focus({preventScroll:true});
        await reconstruirIndice();
        if (abierto) renderizarResultados();
    }

    function cerrarPaleta() {
        const paleta = document.getElementById("pw-paleta-comandos");
        if (!paleta || !abierto) return;
        abierto = false;
        paleta.hidden = true;
        const input = document.getElementById("pw-paleta-busqueda");
        input?.removeAttribute("aria-activedescendant");
        input?.setAttribute("aria-expanded", "false");
        delete document.body.dataset.pwPaletaAbierta;
        liberarFondoPaleta();
        actualizarActivadores();
        actualizarBloqueoInterfaz();
        const destinoFoco = [ultimoActivador, document.getElementById("pw-busqueda-nav"), document.getElementById("pw-busqueda-flotante")].find(visibleFoco);
        destinoFoco?.focus({preventScroll:true});
        ultimoActivador = null;
    }

    async function reconstruirIndice(forzar = false) {
        if (construccionIndice && !forzar) return construccionIndice;

        construccionIndice = (async () => {
            const nuevoIndice = [];

            SECCIONES.forEach((seccion) => {
                nuevoIndice.push(crearResultado({
                    tipo: "Sección",
                    titulo: seccion.titulo,
                    detalle: seccion.detalle,
                    buscar: `${seccion.titulo} ${seccion.detalle}`,
                    secciones: seccion.secciones,
                    accion: () => navegar(seccion.destino)
                }));
            });

            try {
                const datos = typeof window.obtenerDatosHubSincronizados === "function"
                    ? await window.obtenerDatosHubSincronizados()
                    : await fetch("data/unidades.json").then(respuesta => {
                        if (!respuesta.ok) throw new Error("Catálogo no disponible");
                        return respuesta.json();
                    });
                agregarUnidadesYTrabajos(nuevoIndice, datos);
                agregarProyectoFinal(nuevoIndice, datos?.proyectoFinal);
            } catch (error) {
                console.warn("PW Hub: búsqueda global usará el DOM para trabajos.", error);
                agregarUnidadesYTrabajosDesdeDOM(nuevoIndice);
            }

            await Promise.all([
                agregarHistorial(nuevoIndice),
                agregarRoadmap(nuevoIndice),
                agregarDocumentacion(nuevoIndice)
            ]);

            indice = deduplicarResultados(nuevoIndice);
            return indice;
        })().finally(() => {
            construccionIndice = null;
        });

        return construccionIndice;
    }

    function agregarUnidadesYTrabajos(destino, datos) {
        const unidades = Array.isArray(datos?.unidades) ? datos.unidades : [];

        unidades.forEach((unidad) => {
            const numero = String(unidad.numero || "").trim();
            const titulo = unidad.titulo || `Unidad ${numero}`;
            const temas = Array.isArray(unidad.temas) ? unidad.temas.join(" · ") : "";

            destino.push(crearResultado({
                tipo: "Unidad",
                titulo: `U${numero} · ${titulo}`,
                detalle: temas || unidad.descripcion || "Unidad del curso",
                buscar: `${titulo} ${unidad.descripcion || ""} ${temas} U${numero}`,
                secciones: ["unidades"],
                accion: () => navegar(`unidad${numero}`)
            }));

            (unidad.trabajos || []).forEach((trabajo) => {
                destino.push(crearResultado({
                    tipo: "Trabajo",
                    titulo: trabajo.nombre || "Trabajo",
                    detalle: `U${numero} · ${trabajo.descripcion || formatearTipo(trabajo.tipo)}`,
                    buscar: `${trabajo.nombre || ""} ${trabajo.descripcion || ""} ${trabajo.tipo || ""} U${numero} ${titulo}`,
                    secciones: ["unidades", "trabajos"],
                    accion: () => abrirTrabajo(trabajo, numero)
                }));
            });
        });
    }

    // CinePass es un proyecto transversal: se indexa aparte, sin aumentar
    // el número de trabajos de U5 ni reintroducir recursos provisionales.
    function agregarProyectoFinal(destino, proyecto) {
        if (!proyecto?.titulo) return;
        const contexto = `${proyecto.titulo} ${proyecto.version || ""} ${proyecto.etapa || ""}`;
        const agregar = (tipo, titulo, detalle, palabras, accion) => destino.push(crearResultado({
            tipo, titulo, detalle, buscar: `${contexto} ${palabras || ""}`,
            secciones: ["unidades"], accion
        }));
        agregar("Proyecto", `${proyecto.titulo} · Proyecto final`,
            [proyecto.version, proyecto.etapa, proyecto.estado === "completado" ? "Terminado y presentado" : ""].filter(Boolean).join(" · "),
            `${proyecto.descripcion || ""} ${(proyecto.tecnologias || []).join(" ")} ${proyecto.equipo || ""}`,
            () => navegar("proyecto-final"));
        if (proyecto.videoFinal?.estado === "entregado" && proyecto.videoFinal.rutaLocal === "../U5/CinePass/Entrega final/02 - Video/5_CinePass.mp4" && proyecto.videoFinal.rutaWeb === "../U5/CinePass/Entrega final/02 - Video/5_CinePass-web.mp4") {
            agregar("Evidencia", "Video funcional final", "CinePass · Demostración entregada al profesor",
                "MP4 video demostración audiovisual entrega final", () => navegar("proyecto-final"));
        }
        const internas = new Map([
            ["arquitectura", "vistas/cinepass-arquitectura.html"],
            ["release", "vistas/cinepass-release.html"]
        ]);
        const externos = new Set(["https://cinepass-zeta.vercel.app/", "https://github.com/RobDev512/CinePass"]);
        const vistos = new Set();
        for (const item of proyecto.enlaces || []) {
            if (!item?.nombre) continue;
            const ruta = internas.get(item.vistaInterna);
            const clave = ruta || item.url;
            if (vistos.has(clave)) continue;
            if (ruta) {
                agregar("Documento", item.nombre, `CinePass · ${item.detalle || "Vista renderizada"}`,
                    `${item.detalle || ""} ${item.vistaInterna === "arquitectura" ? "Markdown temario API REST Express Vercel Blob" : "publicación versión changelog"}`,
                    () => abrirTrabajo({nombre: item.nombre, ruta, tipo: "html"}, 5));
            } else if (externos.has(item.url)) {
                agregar("Proyecto", item.nombre, `CinePass · ${item.detalle || "Recurso externo"}`,
                    item.detalle, () => window.open(item.url, "_blank", "noopener,noreferrer"));
            } else continue;
            vistos.add(clave);
        }
        const permitidos = new Map([
            ["../U5/CinePass/Entrega final/01 - Presentación/5_CinePass.pdf", "pdf"],
            ["../U5/CinePass/Entrega final/01 - Presentación/5_CinePass.pptx", "pptx"]
        ]);
        for (const item of proyecto.documentos || []) {
            if (!item?.nombre || permitidos.get(item.ruta) !== item.tipo || !permitidos.has(item.ruta) || vistos.has(item.ruta)) continue;
            vistos.add(item.ruta);
            agregar("Evidencia", item.nombre, `CinePass · ${item.detalle || "Entrega final"}`,
                `${item.tipo} 5_CinePass presentación diapositivas entrega final`, () => abrirTrabajo(item, 5));
        }
    }

    function agregarUnidadesYTrabajosDesdeDOM(destino) {
        document.querySelectorAll(".unidad-card").forEach((unidad) => {
            const id = unidad.id || "";
            const numero = id.replace(/\D/g, "");
            const titulo = unidad.querySelector("h3")?.textContent?.trim() || `Unidad ${numero}`;
            destino.push(crearResultado({
                tipo: "Unidad",
                titulo: `U${numero} · ${titulo}`,
                detalle: "Unidad del curso",
                buscar: `${titulo} U${numero}`,
                secciones: ["unidades"],
                accion: () => navegar(id)
            }));
        });

        document.querySelectorAll(".unidad-trabajo").forEach((tarjeta) => {
            const titulo = tarjeta.querySelector("h5")?.textContent?.trim();
            const enlace = tarjeta.querySelector("a[href]")?.href;
            if (!titulo) return;
            destino.push(crearResultado({
                tipo: "Trabajo",
                titulo,
                detalle: tarjeta.querySelector("p:not(.unidad-trabajo-tipo)")?.textContent?.trim() || "Trabajo del curso",
                buscar: tarjeta.textContent,
                secciones: ["unidades", "trabajos"],
                accion: () => enlace ? (window.location.href = enlace) : navegar("trabajos")
            }));
        });
    }

    async function agregarHistorial(destino) {
        try {
            const markdown = await obtenerTexto("docs/HISTORIAL.md");
            const encabezados = extraerEncabezados(markdown, /^###\s+(.+)$/gm);
            encabezados.forEach((titulo) => {
                destino.push(crearResultado({
                    tipo: "Historial",
                    titulo,
                    detalle: "Evento del historial del portafolio",
                    buscar: titulo,
                    secciones: ["historial"],
                    accion: () => abrirHistorial(titulo)
                }));
            });
        } catch (error) {
            console.warn("PW Hub: no fue posible indexar HISTORIAL.md", error);
        }
    }

    async function agregarRoadmap(destino) {
        try {
            const markdown = await obtenerTexto("docs/ROADMAP.md");
            const encabezados = extraerEncabezados(markdown, /^#\s+(v\d+\.\d+\.\d+\s+-\s+.+)$/gm);
            encabezados.forEach((titulo) => {
                destino.push(crearResultado({
                    tipo: "Roadmap",
                    titulo,
                    detalle: "Versión del roadmap de PW Hub",
                    buscar: titulo,
                    secciones: ["roadmap"],
                    accion: () => abrirRoadmap(titulo)
                }));
            });
        } catch (error) {
            console.warn("PW Hub: no fue posible indexar ROADMAP.md", error);
        }
    }

    async function agregarDocumentacion(destino) {
        const documentos = [
            { archivo: "README.md", etiqueta: "README" },
            { archivo: "HISTORIAL.md", etiqueta: "Historial Markdown" },
            { archivo: "ROADMAP.md", etiqueta: "Roadmap Markdown" },
            { archivo: "CIERRE-ACADEMICO.md", etiqueta: "Cierre académico · PW Hub v1.3.0" }
        ];

        for (const documento of documentos) {
            destino.push(crearResultado({
                tipo: "Documento",
                titulo: documento.etiqueta,
                detalle: documento.archivo,
                buscar: `${documento.etiqueta} ${documento.archivo}`,
                secciones: ["documentacion"],
                accion: () => abrirDocumento(documento.archivo)
            }));
        }

        try {
            const markdown = await obtenerTexto("docs/README.md");
            const encabezados = extraerEncabezados(markdown, /^##\s+(.+)$/gm).slice(0, 40);
            encabezados.forEach((titulo) => {
                destino.push(crearResultado({
                    tipo: "Documento",
                    titulo,
                    detalle: "Sección de README.md",
                    buscar: `${titulo} README documentación`,
                    secciones: ["documentacion"],
                    accion: () => abrirDocumento("README.md", titulo)
                }));
            });
        } catch (error) {
            console.warn("PW Hub: no fue posible indexar README.md", error);
        }
    }

    function registrarVisibilidadBusqueda() {
        document.addEventListener("change", (evento) => {
            const control = evento.target;
            if (!(control instanceof HTMLInputElement)) return;
            if (!control.matches("[data-seccion-visible]")) return;

            if (abierto) {
                renderizarResultados();
            }
        });
    }

    function resultadoVisiblePorConfiguracion(resultado) {
        const claves = Array.isArray(resultado.secciones)
            ? resultado.secciones
            : [];

        // Inicio / Resumen académico es estructural desde v1.1.1.
        if (!claves.length) return true;

        // Un trabajo puede seguir siendo visible si está activa la vista de
        // Unidades o el explorador Todos los trabajos.
        return claves.some((clave) => seccionActivaEnConfiguracion(clave));
    }

    function seccionActivaEnConfiguracion(clave) {
        const control = document.querySelector(
            `[data-seccion-visible="${clave}"]`
        );

        if (control instanceof HTMLInputElement) {
            return control.checked;
        }

        const selectores = {
            progreso: "#progreso",
            actividad: "#actividad",
            unidades: ".seccion-portafolio",
            trabajos: "#trabajos",
            estadisticas: "#estadisticas",
            historial: "#historial",
            roadmap: "#roadmap",
            diagnostico: "#diagnostico",
            documentacion: "#documentacion"
        };

        const elemento = document.querySelector(selectores[clave] || "");
        return elemento
            ? !elemento.classList.contains("seccion-oculta-config")
            : true;
    }

    function crearResultado(configuracion) {
        return {
            ...configuracion,
            secciones: Array.isArray(configuracion.secciones)
                ? configuracion.secciones
                : [],
            clave: normalizar(`${configuracion.tipo} ${configuracion.titulo} ${configuracion.buscar || ""}`)
        };
    }

    function deduplicarResultados(lista) {
        const vistos = new Set();
        return lista.filter((resultado) => {
            const clave = `${resultado.tipo}|${normalizar(resultado.titulo)}`;
            if (vistos.has(clave)) return false;
            vistos.add(clave);
            return true;
        });
    }

    function renderizarResultados() {
        const contenedor = document.getElementById("pw-paleta-resultados");
        const input = document.getElementById("pw-paleta-busqueda");
        const estado = document.getElementById("pw-paleta-estado");
        if (!contenedor || !input) return;

        const consulta = normalizar(input.value);
        resultados = buscar(consulta).slice(0, MAX_RESULTADOS);
        seleccionado = Math.min(seleccionado, Math.max(0, resultados.length - 1));

        const mensaje = `${resultados.length} resultado${resultados.length === 1 ? "" : "s"} visible${resultados.length === 1 ? "" : "s"}${consulta ? "" : " · Accesos rápidos"}`;
        if (estado && estado.textContent !== mensaje) estado.textContent = mensaje;
        input.removeAttribute("aria-activedescendant");
        input.setAttribute("aria-expanded", String(abierto && resultados.length > 0));
        document.getElementById("pw-paleta-vacio").hidden = resultados.length > 0;
        contenedor.hidden = !resultados.length;

        if (!resultados.length) {
            contenedor.replaceChildren();
            return;
        }

        contenedor.innerHTML = resultados.map((resultado, indiceResultado) => `
            <button
                type="button"
                class="pw-paleta-resultado${indiceResultado === seleccionado ? " activo" : ""}"
                id="pw-paleta-opcion-${indiceResultado}" tabindex="-1"
                data-indice="${indiceResultado}"
                data-tipo="${escapar(resultado.tipo)}"
                role="option"
                aria-selected="${indiceResultado === seleccionado ? "true" : "false"}"
            >
                <span class="pw-paleta-tipo">${escapar(resultado.tipo)}</span>
                <span class="pw-paleta-textos">
                    <span class="pw-paleta-titulo">${escapar(resultado.titulo)}</span>
                    <span class="pw-paleta-detalle">${escapar(resultado.detalle || "")}</span>
                </span>
                <span class="pw-paleta-ir" aria-hidden="true">↵</span>
            </button>
        `).join("");

        contenedor.querySelectorAll(".pw-paleta-resultado").forEach((boton) => {
            boton.addEventListener("mouseenter", () => {
                seleccionado = Number(boton.dataset.indice || 0);
                actualizarSeleccionVisual();
            });
            // No trasladar el foco al botón de opción al hacer clic con el mouse.
            boton.addEventListener("mousedown", e => e.preventDefault());
            boton.addEventListener("click", () => ejecutarResultado(Number(boton.dataset.indice || 0)));
        });
        actualizarSeleccionVisual();
    }

    function buscar(consulta) {
        const indiceVisible = indice.filter(resultadoVisiblePorConfiguracion);

        if (!consulta) {
            const preferidos = ["Sección", "Unidad", "Trabajo", "Proyecto", "Evidencia", "Roadmap", "Documento"];
            return [...indiceVisible].sort((a, b) => preferidos.indexOf(a.tipo) - preferidos.indexOf(b.tipo));
        }

        const tokens = consulta.split(/\s+/).filter(Boolean);
        return indiceVisible
            .map((resultado) => ({ resultado, puntuacion: puntuar(resultado, consulta, tokens) }))
            .filter((item) => item.puntuacion > 0)
            .sort((a, b) => b.puntuacion - a.puntuacion || a.resultado.titulo.localeCompare(b.resultado.titulo, "es"))
            .map((item) => item.resultado);
    }

    function puntuar(resultado, consulta, tokens) {
        const titulo = normalizar(resultado.titulo);
        const clave = resultado.clave;
        let puntos = 0;

        if (titulo === consulta) puntos += 120;
        if (titulo.startsWith(consulta)) puntos += 65;
        if (titulo.includes(consulta)) puntos += 40;
        if (clave.includes(consulta)) puntos += 26;

        for (const token of tokens) {
            if (!clave.includes(token)) return 0;
            puntos += titulo.includes(token) ? 12 : 5;
        }

        return puntos;
    }

    function manejarTecladoPaleta(evento) {
        if (evento.isComposing || evento.keyCode === 229 || evento.ctrlKey || evento.metaKey || evento.altKey) return;
        if (evento.key === "ArrowDown") {
            evento.preventDefault();
            if (resultados.length) seleccionado = (seleccionado + 1) % resultados.length;
            actualizarSeleccionVisual(true);
        } else if (evento.key === "ArrowUp") {
            evento.preventDefault();
            if (resultados.length) seleccionado = (seleccionado - 1 + resultados.length) % resultados.length;
            actualizarSeleccionVisual(true);
        } else if (evento.key === "Enter") {
            evento.preventDefault();
            ejecutarResultado(seleccionado, true);
        } else if (evento.key === "Escape") {
            evento.preventDefault();
            cerrarPaleta();
        }
    }

    function actualizarSeleccionVisual(asegurarVisible = false) {
        const botones = [...document.querySelectorAll(".pw-paleta-resultado")];
        const input = document.getElementById("pw-paleta-busqueda");
        const opcion = botones[seleccionado];
        if (abierto && opcion) input?.setAttribute("aria-activedescendant", opcion.id);
        else input?.removeAttribute("aria-activedescendant");
        botones.forEach((boton, indiceBoton) => {
            const activo = indiceBoton === seleccionado;
            boton.classList.toggle("activo", activo);
            boton.setAttribute("aria-selected", activo ? "true" : "false");
            if (activo && asegurarVisible) boton.scrollIntoView({ block: "nearest" });
        });
    }

    function ejecutarResultado(indiceResultado, teclado = false) {
        const resultado = resultados[indiceResultado];
        if (!resultado) return;
        cerrarPaleta();
        navegacionTeclado = teclado;
        try { resultado.accion?.(); } finally { navegacionTeclado = false; }
    }

    function navegar(destino) {
        if (window.PWHubVistasInternas?.navegar) {
            window.PWHubVistasInternas.navegar(destino);
            if (navegacionTeclado && destino !== "acerca") window.PWHubAccesibilidad?.enfocarDestino(document.body.dataset.hubDestino || destino);
        } else {
            window.location.hash = `#${destino}`;
        }
    }

    function abrirTrabajo(trabajo, unidad) {
        if (trabajo?.ruta) {
            const rutaAbsoluta = new URL(trabajo.ruta, window.location.href).href;
            const parametros = new URLSearchParams({
                archivo: rutaAbsoluta,
                tipo: String(trabajo.tipo || "archivo").toLowerCase(),
                titulo: trabajo.nombre || "Trabajo"
            });
            window.location.href = `vistas/trabajo.html?${parametros.toString()}`;
            return;
        }

        navegar(`unidad${unidad}`);
    }

    function abrirHistorial(titulo) {
        actualizarURL({
            hash: "historial",
            parametros: { "historial-q": titulo }
        }, true);
        navegar("historial");
        window.setTimeout(() => aplicarEstadoDesdeURL(), 80);
        window.setTimeout(() => resaltarCoincidencia("#historial-timeline > *, #historial-unidades-contenedor > *", titulo), 450);
    }

    function abrirRoadmap(titulo) {
        const version = (titulo.match(/v\d+\.\d+\.\d+/i) || [titulo])[0];
        actualizarURL({
            hash: "roadmap",
            parametros: { "roadmap-item": version, "roadmap-filtro": null }
        }, true);
        navegar("roadmap");
        window.setTimeout(() => aplicarEstadoDesdeURL(), 120);

    }

    async function abrirDocumento(archivo, seccion = "") {
        actualizarURL({
            hash: "documentacion",
            parametros: { doc: archivo, "doc-seccion": seccion || null }
        }, true);
        navegar("documentacion");
        window.setTimeout(() => restaurarDocumentoDesdeURL(), 120);
    }

    function registrarEstadoCompartible() {
        const registrarInput = (selector, parametro, evento = "input") => {
            const elemento = document.querySelector(selector);
            if (!elemento) return;
            elemento.addEventListener(evento, () => {
                if (restaurando) return;
                if (parametro.startsWith("trabajos-")) actualizarURL({parametros:{[parametro]:elemento.value}},false);
                else programarURL(parametro, elemento.value);
            });
        };

        registrarInput("#trabajos-busqueda", "trabajos-q");
        registrarInput("#trabajos-tipo", "trabajos-tipo", "change");
        registrarInput("#trabajos-orden", "trabajos-orden", "change");
        registrarInput("#trabajos-tecnologia", "trabajos-tecnologia", "change");
        registrarInput("#trabajos-actividad", "trabajos-actividad", "change");
        registrarInput("#historial-busqueda", "historial-q");
        registrarInput("#historial-tipo", "historial-tipo", "change");

        document.addEventListener("click", (evento) => {
            if (evento.target.closest("#trabajos-limpiar") && !restaurando) {
                actualizarURL({parametros:Object.fromEntries(PARAMETROS_CONTEXTO.trabajos.map(k=>[k,null]))},false); return;
            }
            const trabajoVista = evento.target.closest("[data-trabajos-vista]");
            if (trabajoVista && !restaurando) { actualizarURL({parametros:{"trabajos-vista":trabajoVista.dataset.trabajosVista}},false); return; }
            const trabajoUnidad = evento.target.closest("[data-trabajos-unidad]");
            if (trabajoUnidad && !restaurando) {
                actualizarURL({parametros:{"trabajos-unidad":trabajoUnidad.dataset.trabajosUnidad}},false);
                return;
            }

            const historialUnidad = evento.target.closest("[data-historial-unidad]");
            if (historialUnidad && !restaurando) {
                programarURL("historial-unidad", historialUnidad.dataset.historialUnidad);
                return;
            }

            const historialVista = evento.target.closest("[data-historial-vista]");
            if (historialVista && !restaurando) {
                programarURL("historial-vista", historialVista.dataset.historialVista);
                return;
            }

            const roadmapFiltro = evento.target.closest("[data-roadmap-filtro]");
            if (roadmapFiltro && !restaurando) {
                actualizarURL({ parametros: { "roadmap-item": null, "roadmap-filtro": roadmapFiltro.dataset.roadmapFiltro } }, false);
                return;
            }

            const roadmapVista = evento.target.closest("[data-roadmap-vista]");
            if (roadmapVista && !restaurando) {
                programarURL("roadmap-vista", roadmapVista.dataset.roadmapVista);
            }
        });
    }

    function programarURL(parametro, valor) {
        window.clearTimeout(temporizadorURL);
        temporizadorURL = window.setTimeout(() => {
            actualizarURL({ parametros: { [parametro]: valor } }, false);
        }, RETARDO_URL);
    }

    function actualizarURL({ hash = null, parametros = {} }, crearEntrada = false) {
        const url = new URL(window.location.href);

        Object.entries(parametros).forEach(([clave, valor]) => {
            const limpio = String(valor ?? "").trim();
            const esDefault = esValorPredeterminado(clave, limpio);
            if (!limpio || esDefault) url.searchParams.delete(clave);
            else url.searchParams.set(clave, limpio);
        });

        if (hash) url.hash = `#${hash.replace(/^#/, "")}`;

        try {
            history[crearEntrada ? "pushState" : "replaceState"](history.state, "", url);
        } catch {
            // Si history falla, no se interrumpe el Hub.
        }
    }

    function esValorPredeterminado(clave, valor) {
        const defaults = {
            "trabajos-unidad": "todas",
            "trabajos-tipo": "todos",
            "trabajos-orden": "curso",
            "trabajos-tecnologia": "todos",
            "trabajos-actividad": "todos",
            "trabajos-vista": "todos",
            "historial-unidad": "todas",
            "historial-tipo": "todos",
            "historial-vista": "cronologia",
            "roadmap-filtro": "todos",
            "roadmap-vista": "mapa"
        };
        return defaults[clave] === valor;
    }

    function aplicarEstadoDesdeURL() {
        const url = new URL(window.location.href);
        restaurando = true;

        try {
            const enTrabajos = url.hash === "#trabajos";
            const valorTrabajo = (clave, defecto) => url.searchParams.get(clave) ?? (enTrabajos ? defecto : null);
            aplicarInput("#trabajos-busqueda", valorTrabajo("trabajos-q", ""), "input");
            aplicarInput("#trabajos-tipo", valorTrabajo("trabajos-tipo", "todos"), "change");
            aplicarInput("#trabajos-orden", valorTrabajo("trabajos-orden", "curso"), "change");
            aplicarInput("#trabajos-tecnologia", valorTrabajo("trabajos-tecnologia", "todos"), "change");
            aplicarInput("#trabajos-actividad", valorTrabajo("trabajos-actividad", "todos"), "change");
            aplicarBoton("[data-trabajos-unidad]", "trabajosUnidad", valorTrabajo("trabajos-unidad", "todas"));
            aplicarBoton("[data-trabajos-vista]", "trabajosVista", valorTrabajo("trabajos-vista", "todos"));
            window.actualizarComboboxesHub?.();

            aplicarInput("#historial-busqueda", url.searchParams.get("historial-q"), "input");
            aplicarInput("#historial-tipo", url.searchParams.get("historial-tipo"), "change");
            aplicarBoton("[data-historial-unidad]", "historialUnidad", url.searchParams.get("historial-unidad"));
            aplicarBoton("[data-historial-vista]", "historialVista", url.searchParams.get("historial-vista"));

            aplicarBoton("[data-roadmap-filtro]", "roadmapFiltro", url.searchParams.get("roadmap-filtro") || "todos");
            aplicarBoton("[data-roadmap-vista]", "roadmapVista", url.searchParams.get("roadmap-vista"));
        } finally {
            restaurando = false;
        }

        restaurarRoadmapItemDesdeURL();
        restaurarDocumentoDesdeURL();
    }

    function aplicarInput(selector, valor, evento) {
        if (valor === null) return;
        const elemento = document.querySelector(selector);
        if (!elemento) return;

        if (elemento.tagName === "SELECT" && ![...elemento.options].some((opcion) => opcion.value === valor)) return;
        if (elemento.value === valor) return;

        elemento.value = valor;
        elemento.dispatchEvent(new Event(evento, { bubbles: true }));
    }

    function aplicarBoton(selector, claveDataset, valor) {
        if (!valor) return;
        const botones = [...document.querySelectorAll(selector)];
        const boton = botones.find((item) => String(item.dataset[claveDataset]) === String(valor));
        if (boton && !boton.classList.contains("activo")) boton.click();
    }

    function restaurarRoadmapItemDesdeURL() {
        const url = new URL(window.location.href);
        const item = url.searchParams.get("roadmap-item");
        if (!item || window.location.hash !== "#roadmap") return;

        window.setTimeout(async () => {
            const vigente = () => window.location.hash === "#roadmap" && new URL(window.location.href).searchParams.get("roadmap-item") === item;
            if (!vigente()) return;
            try {
                const nodo = await window.PWHubRoadmap?.abrirVersion(item);
                if (!vigente() || !nodo) return;
                const filtro = document.querySelector("[data-roadmap-filtro].activo")?.dataset.roadmapFiltro;
                if (filtro) actualizarURL({ parametros: { "roadmap-filtro": filtro } }, false);
                resaltarElemento(nodo.querySelector(".roadmap-nodo-principal") || nodo);
            } catch (error) { console.warn("PW Hub: no fue posible abrir la versión del roadmap", error); }
        }, 420);
    }

    async function restaurarDocumentoDesdeURL() {
        const url = new URL(window.location.href);
        const archivo = url.searchParams.get("doc");
        const seccion = url.searchParams.get("doc-seccion") || "";
        if (!archivo || window.location.hash !== "#documentacion") return;
        if (typeof window.cargarDocumentoHub !== "function") return;

        await window.cargarDocumentoHub(archivo);

        if (seccion) {
            window.setTimeout(() => resaltarEncabezadoDocumento(seccion), 80);
        }
    }

    function resaltarEncabezadoDocumento(texto) {
        const contenedor = document.getElementById("contenido-markdown");
        if (!contenedor) return;
        const objetivo = [...contenedor.querySelectorAll("h1, h2, h3, h4")]
            .find((elemento) => normalizar(elemento.textContent).includes(normalizar(texto)));
        resaltarElemento(objetivo);
    }

    function resaltarCoincidencia(selector, texto) {
        const normalizado = normalizar(texto);
        const candidatos = [...document.querySelectorAll(selector)];
        const objetivo = candidatos.find((elemento) => normalizar(elemento.textContent).includes(normalizado));
        resaltarElemento(objetivo);
    }

    function resaltarElemento(elemento) {
        if (!elemento) return;
        elemento.classList.remove("pw-busqueda-destino");
        void elemento.offsetWidth;
        elemento.classList.add("pw-busqueda-destino");
        elemento.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => elemento.classList.remove("pw-busqueda-destino"), 1600);
    }

    async function obtenerTexto(ruta) {
        const respuesta = await fetch(ruta, { cache: "no-cache" });
        if (!respuesta.ok) throw new Error(`No fue posible cargar ${ruta}`);
        return respuesta.text();
    }

    function extraerEncabezados(markdown, expresion) {
        const resultados = [];
        let coincidencia;
        expresion.lastIndex = 0;
        while ((coincidencia = expresion.exec(markdown)) !== null) {
            resultados.push(coincidencia[1].trim());
        }
        return resultados;
    }

    function normalizar(valor) {
        return String(valor || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9ñáéíóúü\s.-]/gi, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function formatearTipo(tipo) {
        const limpio = String(tipo || "archivo").toLowerCase();
        const mapa = { html: "HTML", pdf: "PDF", markdown: "Markdown", md: "Markdown" };
        return mapa[limpio] || limpio.toUpperCase();
    }

    function escapar(valor) {
        return String(valor ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
})();
