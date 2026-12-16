/* PW Hub — modo presentación e impresión, sin modificar navegación ni preferencias. */
(() => {
    "use strict";
    const basePublica = "https://robdev512.github.io/PW-AD2026/23400614_Rodr%C3%ADguez_Maga%C3%B1a_Roberto_Carlos/hub/";
    const dialogo = document.getElementById("pw-presentacion");
    if (!dialogo) return;
    const $ = id => document.getElementById(id);
    const imprimir = $("pw-pres-imprimir");
    const estado = $("pw-pres-estado");
    let activador = null;
    let peticion = 0;
    let escena = 0;
    let tituloAnterior = null;
    let vistaActiva = null;
    let peticionVista = null;
    let observadorVista = null;
    const tituloPDF = "PW Hub - Portafolio académico - Roberto Carlos Rodríguez Magaña";
    const escenas = ["pw-pres-portada", "pw-pres-destacados", "pw-pres-unidades"];
    const nombres = ["Resumen académico", "Trabajos destacados", "Índice de actividades"];
    const formatearNumero = n => String(n).padStart(2, "0");
    const movimiento = () => document.documentElement.dataset.movimiento !== "ninguno" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    function cambiarEscena(i, animar = true) {
        if (i < 0 || i >= escenas.length) return;
        const direccion = i < escena ? "atras" : "adelante";
        escena = i;
        dialogo.dataset.direccion = direccion;
        for (const [j, id] of escenas.entries()) {
            const el = $(id);
            el.classList.toggle("pw-pres-escena-inactiva", j !== i);
            el.inert = j !== i;
            el.classList.remove("pw-pres-entrada");
            if (j === i && animar && movimiento()) {
                void el.offsetWidth;
                el.classList.add("pw-pres-entrada");
            }
        }
        dialogo.querySelectorAll("[data-pw-pres-ir]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pwPresIr === escenas[i])));
        $("pw-pres-numero").textContent = `${formatearNumero(i + 1)} / ${formatearNumero(escenas.length)}`;
        $("pw-pres-escena").textContent = nombres[i];
        $("pw-pres-avance-barra").style.width = `${(i + 1) * 100 / escenas.length}%`;
        $("pw-pres-anterior").disabled = i === 0;
        $("pw-pres-siguiente").disabled = i === escenas.length - 1;
        if (!dialogo.contains(document.activeElement) || document.activeElement.disabled || document.activeElement.closest("[inert]")) {
            (dialogo.querySelector(`[data-pw-pres-ir="${escenas[i]}"]`) || $("pw-pres-unidades").closest("dialog").querySelector('[data-pw-pres-ir="pw-pres-unidades"]'))?.focus({preventScroll:true});
        }
        $("pw-pres-contenido").scrollTop = 0;
        mostrarVistaActividad($(escenas[i]));
    }
    // Congela el fondo de pantalla antes de que el navegador cambie a medios de impresión.
    // Los colores del tema y acento se heredan directamente de las variables del Hub.
    function capturarFondoPapel() {
        const fondo = getComputedStyle(document.body);
        const color = fondo.backgroundColor;
        const imagen = fondo.backgroundImage;
        document.documentElement.style.setProperty("--pw-pres-fondo-papel", imagen === "none" ? color : `${imagen}, ${color}`);
    }
    function restaurarTitulo() {
        if (tituloAnterior === null) return;
        if (document.title === tituloPDF) document.title = tituloAnterior;
        tituloAnterior = null;
    }
    window.addEventListener("beforeprint", () => { if (dialogo.open) escenas.forEach(id => { $(id).inert = false; }); });
    window.addEventListener("afterprint", () => { document.documentElement.style.removeProperty("--pw-pres-fondo-papel"); restaurarTitulo(); if (dialogo.open) escenas.forEach((id,i) => { $(id).inert = i !== escena; }); });
    function nodo(tag, texto, clase) {
        const el = document.createElement(tag);
        if (texto != null) el.textContent = texto;
        if (clase) el.className = clase;
        return el;
    }
    // Solo rutas de evidencias dentro del portafolio y enlaces HTTPS de su catálogo.
    function enlaces(texto, ruta, externo = false) {
        try {
            const local = new URL(ruta, document.baseURI);
            const publica = new URL(ruta, basePublica);
            const raiz = new URL("../", document.baseURI);
            const raizPublica = new URL("../", basePublica);
            if (externo ? local.protocol !== "https:" : local.origin !== raiz.origin || !local.pathname.startsWith(raiz.pathname) || !publica.href.startsWith(raizPublica.href)) return nodo("span", texto);
            const grupo = nodo("span", null, "pw-pres-enlace-grupo");
            for (const [url, clase] of [[local, "pw-pres-enlace-pantalla"], [publica, "pw-pres-enlace-papel"]]) {
                const a = nodo("a", texto, clase);
                a.href = url.href;
                a.target = "_blank";
                a.rel = "noopener noreferrer";
                grupo.append(a);
            }
            return grupo;
        } catch { return nodo("span", texto); }
    }
    function archivos(items) {
        return (items || []).reduce((total, item) => total + (Array.isArray(item.archivos) ? archivos(item.archivos) : item.ruta ? 1 : 0), 0);
    }
    // Solo se carga la evidencia visible. No ejecutamos código de trabajos dentro de la presentación.
    function liberarVistaActividad() {
        peticionVista?.abort(); peticionVista = null;
        observadorVista?.disconnect(); observadorVista = null;
        if (vistaActiva) {
            vistaActiva.querySelectorAll(".pw-pres-evidencia-marco,.pw-pres-evidencia-texto").forEach(el => el.remove());
            vistaActiva.querySelector(".pw-pres-evidencia-estado").textContent = "";
            delete vistaActiva.dataset.vista;
        }
        vistaActiva = null;
    }
    function rutaEvidencia(ruta) {
        const raiz = new URL("../", document.baseURI), url = new URL(ruta, document.baseURI);
        if (url.origin !== raiz.origin || !url.pathname.startsWith(raiz.pathname) || !/^https?:$/.test(url.protocol)) throw Error("Ruta no disponible");
        return url;
    }
    async function mostrarVistaActividad(seccion) {
        liberarVistaActividad();
        const visual = seccion?.querySelector(".pw-pres-actividad-visual");
        if (!visual || !dialogo.open) return;
        vistaActiva = visual;
        const estadoVista = visual.querySelector(".pw-pres-evidencia-estado");
        const tipo = visual.dataset.tipo;
        if (visual.querySelector(".pw-pres-actividad-miniatura")) {
            estadoVista.textContent = "Miniatura de la evidencia original";
            return;
        }
        if (!["html", "markdown", "js"].includes(tipo)) {
            estadoVista.textContent = "Abre la evidencia para consultar el documento completo.";
            return;
        }
        const solicitud = new AbortController(); peticionVista = solicitud;
        estadoVista.textContent = "Cargando vista previa…";
        try {
            const url = rutaEvidencia(visual.dataset.ruta);
            const respuesta = await fetch(url.href, {signal:solicitud.signal});
            if (!respuesta.ok) throw Error("Evidencia no disponible");
            const contenido = await respuesta.text();
            if (solicitud.signal.aborted || vistaActiva !== visual || !dialogo.open) return;
            if (tipo === "html") {
                // Una copia estática del HTML original conserva sus estilos y rutas relativas.
                // Se aísla el documento y se eliminan scripts, marcos y redirecciones automáticas.
                const doc = new DOMParser().parseFromString(contenido, "text/html");
                doc.querySelectorAll("script,iframe,frame,object,embed,base,meta[http-equiv]").forEach(el => el.remove());
                const base = doc.createElement("base"); base.href = url.href;
                const csp = doc.createElement("meta"); csp.httpEquiv = "Content-Security-Policy";
                csp.content = "script-src 'none'; connect-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'";
                doc.head.prepend(csp, base);
                const css = doc.createElement("style"); css.textContent = "html{overflow:hidden!important;scrollbar-width:none!important}body{scrollbar-width:none!important}"; doc.head.append(css);
                const marco = nodo("div", null, "pw-pres-evidencia-marco");
                const iframe = nodo("iframe"); iframe.title = "Vista previa estática de la actividad";
                iframe.setAttribute("sandbox", ""); iframe.setAttribute("scrolling", "no"); iframe.tabIndex = -1; iframe.inert = true;
                iframe.srcdoc = "<!doctype html>" + doc.documentElement.outerHTML;
                marco.append(iframe); visual.insertBefore(marco, estadoVista);
                const ajustar = () => { iframe.style.transform = `scale(${marco.clientWidth / 960})`; };
                ajustar(); if (typeof ResizeObserver !== "undefined") { observadorVista = new ResizeObserver(ajustar); observadorVista.observe(marco); }
                estadoVista.textContent = "Vista HTML original · estática, sin ejecución de scripts";
            } else {
                const lineas = contenido.replace(/\r\n/g, "\n").split("\n");
                const pre = nodo("pre", lineas.slice(0, 14).join("\n").slice(0, 2200) + (lineas.length > 14 || contenido.length > 2200 ? "\n…" : ""), "pw-pres-evidencia-texto");
                pre.dataset.tipo = tipo; visual.insertBefore(pre, estadoVista);
                estadoVista.textContent = tipo === "js" ? "Fragmento del código original · no ejecutado" : "Fragmento del documento Markdown original";
            }
            visual.dataset.vista = "real";
        } catch {
            if (!solicitud.signal.aborted && vistaActiva === visual) estadoVista.textContent = "Vista previa no disponible. Consulta la evidencia original.";
        }
    }
    function limpiarActividades() {
        liberarVistaActividad();
        dialogo.querySelectorAll(".pw-pres-actividad").forEach(el => el.remove());
        escenas.splice(3); nombres.splice(3);
    }
    function diapositivaActividad(u, t, posicion, total) {
        const id = `pw-pres-actividad-${escenas.length - 2}`;
        const seccion = nodo("section", null, "pw-pres-actividad pw-pres-escena-inactiva");
        seccion.id = id;
        seccion.inert = true;
        seccion.setAttribute("aria-labelledby", id + "-titulo");
        const tipo = String(t.tipo || "recurso").toLowerCase();
        const etiquetas = {markdown:"Markdown", html:"HTML", js:"JavaScript", pdf:"PDF"};
        const etiqueta = etiquetas[tipo] || tipo.toUpperCase();
        const texto = nodo("div", null, "pw-pres-actividad-texto");
        texto.append(nodo("p", `Unidad ${u.numero} · ${u.titulo}`, "pw-pres-kicker"));
        const titulo = nodo("h2", t.nombre); titulo.id = id + "-titulo";
        texto.append(titulo, nodo("p", t.descripcion || "Consulta la evidencia original de esta actividad.", "pw-pres-actividad-descripcion"));
        const meta = nodo("div", null, "pw-pres-actividad-meta");
        meta.append(nodo("span", etiqueta), nodo("span", `Trabajo ${posicion} de ${total} · U${u.numero}`));
        texto.append(meta);
        const links = nodo("div", null, "pw-pres-links pw-pres-actividad-links");
        if (/Filmoteca/i.test(t.nombre || "")) {
            links.append(enlaces("Abrir simulación de Filmoteca", "vistas/filmoteca-simulada.html"), enlaces("HTML original", t.ruta));
        } else links.append(enlaces("Abrir evidencia original", t.ruta));
        texto.append(links);
        const visual = nodo("div", null, "pw-pres-actividad-visual");
        visual.dataset.tipo = tipo; visual.dataset.ruta = t.ruta;
        // Ilustración de tipo de recurso, no una captura inventada del trabajo.
        const paths = {markdown:'<path d="M35 42h90M35 57h62M35 72h78M35 87h49"/>',html:'<path d="m66 43-22 24 22 24m28-48 22 24-22 24M88 37 73 97"/>',js:'<path d="M62 37c-14 0-14 9-14 17s-4 13-11 13c7 0 11 5 11 13s0 17 14 17m36-60c14 0 14 9 14 17s4 13 11 13c-7 0-11 5-11 13s0 17-14 17M78 53v28m-10-14h20"/>',pdf:'<path d="M57 31h36l15 15v57H57zM93 31v15h15M67 63h30M67 75h24M67 87h30"/>'};
        visual.innerHTML = '<svg viewBox="0 0 160 134" class="pw-pres-actividad-grafico" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="13" width="136" height="108" rx="15" opacity=".35"/><path d="M12 27h136" opacity=".35"/><circle cx="22" cy="20" r="1"/><circle cx="29" cy="20" r="1"/><circle cx="36" cy="20" r="1"/>'+(paths[tipo] || paths.markdown)+'</svg>';
        if (t.miniatura) {
            try {
                const url = new URL(t.miniatura, document.baseURI), raiz = new URL("../", document.baseURI);
                if (url.origin === raiz.origin && url.pathname.startsWith(raiz.pathname)) {
                    const img = nodo("img", null, "pw-pres-actividad-miniatura");
                    img.alt = "Miniatura de la evidencia original"; img.loading = "lazy";
                    img.addEventListener("error", () => { img.remove(); if (vistaActiva === visual) visual.querySelector(".pw-pres-evidencia-estado").textContent = "Miniatura no disponible. Abre la evidencia original."; }, {once:true}); img.src = url.href; visual.append(img);
                }
            } catch { /* la ilustración sigue disponible */ }
        }
        visual.append(nodo("p", "", "pw-pres-evidencia-estado"));
        visual.append(nodo("strong", etiqueta, "pw-pres-actividad-tipo"));
        visual.append(nodo("span", `U${u.numero} · Evidencia académica`, "pw-pres-secundario"));
        seccion.append(texto, visual);
        $("pw-pres-contenido").insertBefore(seccion, dialogo.querySelector(".pw-pres-nota"));
        escenas.push(id); nombres.push(t.nombre);
        return escenas.length - 1;
    }
    function agregarConclusion(calificacion, unidades, trabajos) {
        const id = "pw-pres-conclusion";
        const seccion = nodo("section", null, "pw-pres-actividad pw-pres-conclusion pw-pres-escena-inactiva");
        seccion.id = id; seccion.inert = true; seccion.setAttribute("aria-labelledby", id + "-titulo");
        const texto = nodo("div", null, "pw-pres-actividad-texto");
        const titulo = nodo("h2", "Conclusiones de Programación Web"); titulo.id = id + "-titulo";
        texto.append(nodo("p", "Cierre del recorrido académico", "pw-pres-kicker"), titulo,
            nodo("p", "El semestre permitió integrar los fundamentos de la Web con el desarrollo de interfaces, la programación del lado del cliente y la construcción de servicios REST. Git y GitHub dieron continuidad al trabajo y a su documentación.", "pw-pres-actividad-descripcion"),
            nodo("p", "CinePass y Filmoteca reúnen parte de estos aprendizajes en aplicaciones que conectan la interfaz con la lógica del servidor. PW Hub conserva las evidencias y facilita su consulta, presentación y preservación.", "pw-pres-actividad-descripcion"));
        const visual = nodo("div", null, "pw-pres-conclusion-visual");
        visual.innerHTML = '<svg viewBox="0 0 280 100" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="8" y="23" width="68" height="54" rx="10"/><path d="m29 40-10 10 10 10m26-20 10 10-10 10M47 35l-10 30M77 50h21m-6-6 6 6-6 6"/><rect x="100" y="23" width="68" height="54" rx="10"/><path d="M110 36h48m-48 14h48m-48 14h48M169 50h21m-6-6 6 6-6 6"/><rect x="192" y="23" width="80" height="54" rx="10"/><path d="m214 50 13 12 23-25"/></svg>';
        visual.append(nodo("strong", "Del código al proyecto", "pw-pres-actividad-tipo"));
        const chips = nodo("div", null, "pw-pres-conclusion-datos");
        for (const [valor, etiqueta] of [[calificacion,"Calificación"],[String(unidades),"Unidades"],[String(trabajos),"Trabajos"]]) { const el = nodo("div", null, "pw-pres-metrica"); el.append(nodo("strong", valor), nodo("span", etiqueta)); chips.append(el); }
        visual.append(chips, nodo("p", "Fin de la presentación · PW Hub", "pw-pres-secundario"));
        seccion.append(texto, visual); $("pw-pres-contenido").insertBefore(seccion, dialogo.querySelector(".pw-pres-nota"));
        escenas.push(id); nombres.push("Conclusiones");
        const salto = nodo("button", "Ir a conclusiones", "pw-pres-salto-actividad pw-pres-salto-conclusion"); salto.type = "button";
        salto.addEventListener("click", () => cambiarEscena(escenas.indexOf(id))); $("pw-pres-lista").append(salto);
    }
    function renderizar(datos) {
        const unidades = datos.unidades;
        const trabajos = unidades.flatMap(u => u.trabajos || []);
        const completadas = unidades.filter(u => u.estado === "completada").length;
        const cierre = datos.cierreAcademico;
        const nota = cierre?.calificacionFinal;
        const aprobada = cierre?.estado === "aprobada" && unidades.length > 0 && completadas === unidades.length;
        const calificacion = aprobada && Number.isFinite(nota?.valor) && Number.isFinite(nota?.maximo) && nota.maximo > 0 && nota.valor >= 0 && nota.valor <= nota.maximo ? `${nota.valor}/${nota.maximo}` : "—";
        const periodo = /^\d{4}-(0[1-9]|1[0-2])$/.test(cierre?.fecha || "")
            ? new Intl.DateTimeFormat("es-MX", {month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(cierre.fecha + "-01T00:00:00Z")) : "";
        estado.textContent = aprobada ? `Materia finalizada y aprobada${periodo ? " · " + periodo : ""}` : "Resumen del catálogo académico";
        const metricas = $("pw-pres-metricas");
        metricas.replaceChildren();
        for (const [valor, etiqueta] of [[calificacion,"Calificación final"],[`${completadas}/${unidades.length}`,"Unidades completadas"],[`${unidades.length ? Math.round(completadas / unidades.length * 100) : 0}%`,"Progreso"],[trabajos.length,"Trabajos registrados"]]) {
            const tarjeta = nodo("div", null, "pw-pres-metrica");
            tarjeta.append(nodo("strong", valor), nodo("span", etiqueta));
            metricas.append(tarjeta);
        }
        const distribucion = $("pw-pres-distribucion");
        distribucion.replaceChildren(nodo("h2", "Recorrido del semestre", "pw-pres-distribucion-titulo"));
        const totalRecursos = unidades.reduce((sum, u) => sum + archivos(u.archivosUnidad), 0);
        const resumen = nodo("p", `${totalRecursos} recursos de unidad · ${trabajos.length} trabajos`, "pw-pres-secundario");
        const barras = nodo("div", null, "pw-pres-barras");
        for (const u of unidades) {
            const total = archivos(u.archivosUnidad);
            const fila = nodo("div", null, "pw-pres-barra-unidad");
            const pista = nodo("span", null, "pw-pres-pista");
            const relleno = nodo("span");
            relleno.style.width = `${totalRecursos ? total * 100 / totalRecursos : 0}%`;
            pista.append(relleno);
            fila.append(nodo("strong", `U${u.numero}`), pista, nodo("span", String(total)));
            barras.append(fila);
        }
        distribucion.append(resumen, barras);
        const destacados = $("pw-pres-tarjetas");
        destacados.replaceChildren();
        const proyecto = datos.proyectoFinal;
        if (proyecto?.titulo) {
            const tarjeta = nodo("article", null, "pw-pres-destacado");
            const img = nodo("img", null, "pw-pres-portada-proyecto");
            img.src = "assets/cinepass/diapositiva-1.png";
            img.alt = "Portada de la presentación final de CinePass";
            img.width = 1440; img.height = 810;
            tarjeta.append(img, nodo("p", "Proyecto final · " + (proyecto.version || ""), "pw-pres-kicker"), nodo("h3", proyecto.titulo), nodo("p", proyecto.descripcion));
            const links = nodo("div", null, "pw-pres-links");
            for (const doc of proyecto.documentos || []) links.append(enlaces(doc.nombre, doc.ruta));
            for (const e of (proyecto.enlaces || []).filter(e => !e.vistaInterna)) links.append(enlaces(e.nombre, e.url, true));
            tarjeta.append(links); destacados.append(tarjeta);
        }
        const filmoteca = trabajos.find(t => /Filmoteca/i.test(t.nombre || ""));
        if (filmoteca) {
            const tarjeta = nodo("article", null, "pw-pres-destacado");
            const icono = nodo("div", null, "pw-pres-filmoteca");
            icono.innerHTML = '<svg viewBox="0 0 120 72" width="120" height="72" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="8" y="8" width="104" height="56" rx="7"/><path d="M8 22h104M24 8l10 14m16-14 10 14m16-14 10 14M23 38h20v15H23zm27 0h20v15H50zm27 0h20v15H77z"/></svg>';
            tarjeta.append(icono, nodo("p", "Unidad 5 · API REST", "pw-pres-kicker"), nodo("h3", "Filmoteca"), nodo("p", filmoteca.descripcion));
            const links = nodo("div", null, "pw-pres-links");
            links.append(enlaces("Simulación local", "vistas/filmoteca-simulada.html"), enlaces("Código de la API", "../U5/ApiPeliculas/index.js"));
            tarjeta.append(links); destacados.append(tarjeta);
        }
        limpiarActividades();
        const lista = $("pw-pres-lista"); lista.replaceChildren();
        for (const u of unidades) {
            const bloque = nodo("article", null, "pw-pres-unidad");
            bloque.append(nodo("h3", `U${u.numero} · ${u.titulo}`), nodo("p", `${(u.trabajos || []).length} trabajos · ${archivos(u.archivosUnidad)} recursos · ${u.estado === "completada" ? "Completada" : "Registrada"}`, "pw-pres-secundario"));
            const ul = nodo("ul");
            for (const [posicion, t] of (u.trabajos || []).entries()) {
                const li = nodo("li");
                const destino = diapositivaActividad(u, t, posicion + 1, u.trabajos.length);
                const grupo = enlaces(t.nombre, t.ruta);
                const salto = nodo("button", t.nombre, "pw-pres-salto-actividad"); salto.type = "button";
                salto.addEventListener("click", () => cambiarEscena(destino));
                li.append(salto, grupo);
                ul.append(li);
            }
            bloque.append(ul); lista.append(bloque);
        }
        agregarConclusion(calificacion, unidades.length, trabajos.length);
    }
    async function abrir(evento) {
        if (dialogo.open) return;
        activador = evento.currentTarget.closest(".nav-desplegable")?.querySelector(".nav-desplegable-boton") || evento.currentTarget;
        if (typeof cerrarTodosLosMenus === "function") cerrarTodosLosMenus();
        imprimir.disabled = true;
        limpiarActividades();
        estado.textContent = "Preparando el resumen académico…";
        for (const id of ["pw-pres-metricas", "pw-pres-distribucion", "pw-pres-tarjetas", "pw-pres-lista"]) $(id).replaceChildren();
        dialogo.showModal();
        cambiarEscena(0);
        document.body.classList.add("pw-pres-activa");
        const actual = ++peticion;
        try {
            const datos = typeof datosHub !== "undefined" && datosHub?.unidades ? datosHub : await fetch("data/unidades.json").then(r => { if (!r.ok) throw Error("Catálogo no disponible"); return r.json(); });
            if (!dialogo.open || actual !== peticion) return;
            if (!Array.isArray(datos.unidades) || !datos.unidades.length) throw Error("Catálogo no disponible");
            renderizar(datos);
            imprimir.disabled = false;
            cambiarEscena(escena);
        } catch {
            if (dialogo.open && actual === peticion) estado.textContent = "No se pudo cargar el catálogo. Cierra y vuelve a abrir la presentación cuando esté disponible.";
        }
    }
    document.querySelectorAll("[data-pw-presentar]").forEach(b => b.addEventListener("click", abrir));
    dialogo.querySelectorAll("[data-pw-pres-ir]").forEach(b => b.addEventListener("click", () => cambiarEscena(escenas.indexOf(b.dataset.pwPresIr))));
    $("pw-pres-anterior").addEventListener("click", () => cambiarEscena(escena - 1));
    $("pw-pres-siguiente").addEventListener("click", () => cambiarEscena(escena + 1));
    dialogo.addEventListener("keydown", e => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest("input, textarea, select, [contenteditable]")) return;
        const i = e.key === "ArrowRight" ? escena + 1 : e.key === "ArrowLeft" ? escena - 1 : e.key === "Home" ? 0 : e.key === "End" ? escenas.length - 1 : null;
        if (i !== null) { e.preventDefault(); cambiarEscena(i); }
    });
    const pantalla = $("pw-pres-pantalla");
    // Fullscreen del documento completo, de forma opcional y por gesto del usuario.
    pantalla.hidden = !document.fullscreenEnabled || !document.documentElement.requestFullscreen;
    let pantallaPropia = false;
    pantalla.addEventListener("click", async () => {
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else { await document.documentElement.requestFullscreen(); pantallaPropia = true; }
        } catch { pantalla.title = "Pantalla completa no disponible"; }
    });
    document.addEventListener("fullscreenchange", () => {
        if (!document.fullscreenElement) pantallaPropia = false;
        pantalla.setAttribute("aria-pressed", String(!!document.fullscreenElement));
        pantalla.title = document.fullscreenElement ? "Salir de pantalla completa" : "Pantalla completa";
        pantalla.setAttribute("aria-label", pantalla.title);
    });
    $("pw-pres-salir").addEventListener("click", () => dialogo.close());
    imprimir.addEventListener("click", () => {
        if (!dialogo.open || imprimir.disabled) return;
        restaurarTitulo();
        capturarFondoPapel();
        tituloAnterior = document.title;
        document.title = tituloPDF;
        try { window.print(); }
        catch { document.documentElement.style.removeProperty("--pw-pres-fondo-papel"); restaurarTitulo(); }
    });
    dialogo.addEventListener("close", () => {
        ++peticion;
        liberarVistaActividad();
        document.documentElement.style.removeProperty("--pw-pres-fondo-papel");
        restaurarTitulo();
        if (pantallaPropia && document.fullscreenElement) document.exitFullscreen().catch(() => {});
        document.body.classList.remove("pw-pres-activa");
        activador?.focus({preventScroll:true});
        activador = null;
    });
})();
