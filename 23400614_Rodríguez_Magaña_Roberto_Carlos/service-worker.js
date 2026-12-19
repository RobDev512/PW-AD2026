/*
    =========================================================
    PW HUB - SERVICE WORKER
    =========================================================

    Objetivo:
    - mantener el portafolio como sitio web normal;
    - permitir una copia offline después de una visita online;
    - actualizar contenido desde red cuando exista conexión;
    - cachear los archivos de U1-U5 detectados por GitHub.

    Comparte su ciclo offline con la instalación opcional de PW Hub.
*/

const VERSION_HUB = "3.0.0";
const VERSION_CACHE =
    "pw-hub-offline-v169";

const CACHE_SHELL =
    `${VERSION_CACHE}-shell`;

const CACHE_RUNTIME =
    `${VERSION_CACHE}-runtime`;

const CACHE_GITHUB =
    `${VERSION_CACHE}-github`;

const URL_MARKED =
    "https://cdn.jsdelivr.net/npm/marked/marked.min.js";


const ARCHIVOS_SHELL = [
    "hub/js/preservacion.js?v=3.0.0",
    "hub/css/preservacion.css?v=3.0.0",
    "hub/css/movimiento-final.css?v=3.0.0",
    "hub/js/movimiento-final.js?v=3.0.0",
    "hub/js/documentos-pdf.js?v=3.0.0",
    "hub/data/indice-pdf.json",
    "hub/css/alpha2.css?v=3.0.0",
    "hub/js/modo-color.js?v=3.0.0",
    "hub/js/explorador-codigo.js?v=3.0.0",
    "hub/css/almacenamiento.css?v=3.0.0",
    "hub/js/almacenamiento.js?v=3.0.0",
    "hub/",
    "hub/index.html",
    "hub/vistas/offline.html",
    "hub/manifest.webmanifest",
    "hub/css/instalacion.css?v=3.0.0",
    "hub/js/instalacion.js?v=3.0.0",

    "hub/css/accesibilidad.css?v=3.0.0",
    "hub/css/configuracion-portatil.css?v=3.0.0",
    "hub/css/acerca.css?v=3.0.0",
    "hub/js/accesibilidad.js?v=3.0.0",
    "hub/css/actividad.css",

    "hub/css/apariencia-avanzada.css?v=3.0.0",
    "hub/css/combobox.css?v=3.0.0",
    "hub/css/offline.css",
    "hub/css/actualizaciones.css?v=3.0.0",

    "hub/css/parche-franja-visual.css?v=3.0.0",
    "hub/css/busqueda-global.css?v=1.2.0",
    "hub/css/microinteracciones.css?v=1.2.0",
    "hub/css/estadisticas.css",
    "hub/css/diagnostico.css?v=3.0.0",
    "hub/js/diagnostico.js?v=3.0.0",
    "hub/js/actividad-repo.js?v=3.0.0",
    "hub/css/estilos.css",
    "hub/css/hero-codigo.css?v=18",
    "hub/css/hero-movil-fix.css",
    "hub/css/historial.css",
    "hub/css/markdown-oscuro.css?v=1",
    "hub/css/novedades.css?v=1.1.0",
    "hub/css/vistas-internas.css?v=1.1.1",
    "hub/css/navegacion.css",
    "hub/css/personalizacion.css",
    "hub/css/refinamiento-final.css",
    "hub/css/roadmap.css?v=3.0.0",
    "hub/css/trabajos.css",
    "hub/css/presentacion.css?v=3.0.0",

    "hub/css/proyectos.css?v=3.0.0",


    "hub/js/actividad.js",
    "hub/js/combobox.js",
    "hub/js/offline.js",
    "hub/js/actualizaciones.js?v=3.0.0",
    "hub/js/sincronizacion.js?v=3.0.0",
    "hub/js/estadisticas.js",
    "hub/js/analitica.js?v=3.0.0",
    "hub/js/recursos-avanzados.js?v=3.0.0",
    "hub/js/historial.js",
    "hub/js/hub.js?v=1.1.1",

    "hub/js/navegacion.js?v=3.0.0",

    "hub/js/personalizacion.js?v=3.0.0",
    "hub/js/centro-configuracion.js?v=3.0.0",
    "hub/css/centro-configuracion.css?v=3.0.0",
    "hub/css/notificaciones.css?v=3.0.0",
    "hub/js/notificaciones.js?v=3.0.0",
    "hub/css/liquid-glass.css?v=3.0.0",
    "hub/js/liquid-glass.js?v=3.0.0",
    "hub/js/configuracion-portatil.js?v=3.0.0",
    "hub/js/perfiles.js?v=3.0.0",
    "hub/css/perfiles.css?v=3.0.0",
    "hub/js/roadmap.js?v=3.0.0",

    "hub/js/novedades.js?v=1.1.0",

    "hub/js/vistas-internas.js?v=3.0.0",

    "hub/js/busqueda-global.js?v=3.0.0",

    "hub/js/trabajos.js?v=3.0.0",
    "hub/js/exploracion.js?v=3.0.0",
    "hub/css/exploracion.css?v=3.0.0",
    "hub/js/presentacion.js?v=3.0.0",
    "hub/js/proyectos.js?v=1.2.1-c6",

    "hub/js/visor-pptx.js",
    "hub/js/visor-pptx-ooxml.js",

    "hub/data/roadmap.json",
    "hub/data/unidades.json",
    "hub/data/hub.json",

    "hub/docs/CHANGELOG.md",
    "hub/docs/HISTORIAL.md",
    "hub/docs/README.md",
    "hub/docs/ROADMAP.md",
    "hub/docs/MANTENIMIENTO-U5.md",
    "hub/docs/CIERRE-ACADEMICO.md",

    "hub/vistas/trabajo.html",
    "hub/vistas/laboratorio-u5.html",
    "hub/vistas/filmoteca-simulada.html",
    "hub/js/filmoteca-simulada.mjs",
    "hub/css/laboratorio-u5.css",
    "hub/js/laboratorio-u5.mjs",
    "hub/js/simulador-express.mjs",
    "hub/js/previews-cinepass.mjs",
    "hub/css/previews-cinepass.css",
    "hub/css/cinepass-documentos.css",
    "hub/vistas/cinepass-arquitectura.html",
    "hub/vistas/cinepass-release.html",
    "hub/assets/cinepass/diapositiva-1.png",
    "hub/assets/cinepass/diapositiva-2.png",
    "hub/assets/cinepass/diapositiva-3.png",
    "hub/assets/cinepass/diapositiva-4.png",
    "hub/assets/cinepass/diapositiva-5.png",
    "hub/assets/cinepass/diapositiva-6.png",
    "U4/U4. A4. Ejercicio.js",
    "U4/U4 Examen Ej1.js",
    "U4/U4 Examen Ej2.js",
    "U5/proyectoBase/index.js",
    "U5/proyectoBase/package.json",
    "U5/proyectoBase/package-lock.json",
    "U5/ApiPeliculas/index.js",
    "U5/ApiPeliculas/package.json",
    "U5/ApiPeliculas/package-lock.json",
    "U5/ApiPeliculas/postman/PW/-peliculas.request.yaml",
    "U5/ApiPeliculas/postman/PW/-peliculas-id.request.yaml",
    "U5/ApiPeliculas/postman/PW/-peliculas-.request.yaml",
    "U5/ApiPeliculas/postman/PW/-peliculas-id-1.request.yaml",
    "U5/ApiPeliculas/postman/PW/-peliculas-id-2.request.yaml",
    "U5/ApiPeliculas/postman/PW/.resources/definition.yaml",
    "U5/ApiPeliculas/public/catalogo.html",
    "U5/ApiPeliculas/public/catalogo.js",
    "U5/ApiPeliculas/public/estilos.css",
    "U5/ApiPeliculas/public/img/inception.jpg",
    "U5/ApiPeliculas/public/img/interestelar.jpg",

    "U5/CinePass/Entrega final/01 - Presentación/5_CinePass.pdf",
    "U5/CinePass/Entrega final/01 - Presentación/5_CinePass.pptx",

    "hub/assets/branding/favicon-16.png",
    "hub/assets/branding/favicon-32.png",
    "hub/assets/branding/favicon-192.png",
    "hub/assets/branding/favicon-512.png",
    "hub/assets/branding/pwa-maskable-512.png",
    "hub/assets/branding/isotipo-pwhub.png",
    "hub/assets/branding/logo-pwhub-horizontal.png",

    "Perfil.md",
    "Comandos_Git.md"
];


self.addEventListener(
    "install",
    (evento) => {
        evento.waitUntil(
            instalarCacheHub().catch(async error => {
                await caches.delete(CACHE_SHELL).catch(() => {});
                throw error;
            })
        );
    }
);


self.addEventListener(
    "activate",
    (evento) => {
        evento.waitUntil(
            activarCacheHub()
        );
    }
);


self.addEventListener(
    "fetch",
    (evento) => {
        const peticion =
            evento.request;

        if (
            peticion.method !==
            "GET"
        ) {
            return;
        }

        const url =
            new URL(
                peticion.url
            );

        // Verificación explícita: no sustituir bytes de red por copias offline.
        if (url.origin === self.location.origin && url.href.startsWith(self.registration.scope) && url.searchParams.get("pw-verificar") === "1") return;

        // Compatibilidad con enlaces antiguos de U5 y búsqueda global.
        // Solo se redirigen los recursos conocidos de los laboratorios U5.
        if (peticion.mode === "navigate") {
            const destinoU5 = obtenerDestinoLaboratorioU5(url);
            if (destinoU5) {
                evento.respondWith(Promise.resolve(Response.redirect(destinoU5, 302)));
                return;
            }
        }

        /*
           La consulta del árbol de GitHub se deja pasar directamente
           a la red. sincronizacion.js ya controla su timeout y fallback
           local; no conviene que el Service Worker pueda prolongarla.
        */
        if (
            esConsultaArbolGitHubHub(
                url
            )
        ) {
            return;
        }

        const dentroDelPortafolio =
            peticion.url.startsWith(
                self.registration.scope
            );

        const esMarked =
            peticion.url ===
            URL_MARKED;

        if (esMaterialPrivadoCinePassHub(url)) return;

        // El visor PDF puede solicitar segmentos. Cache Storage no acepta 206;
        // derivamos la respuesta de la copia completa, sin cachear fragmentos.
        if (dentroDelPortafolio && /\.pdf$/i.test(url.pathname) && peticion.headers.has("Range")) {
            evento.respondWith(responderRangoPdfHub(peticion));
            return;
        }

        if (
            !dentroDelPortafolio &&
            !esMarked
        ) {
            return;
        }

        // La interfaz instalada se conserva íntegra hasta aceptar otra versión.
        // Los recursos académicos y las consultas dinámicas mantienen su estrategia previa.
        const rutaShell = obtenerRutaShellVersionHub(url);
        if (rutaShell && !peticion.headers.has("Range")) {
            evento.respondWith(responderShellVersionHub(peticion, rutaShell));
            return;
        }

        if (
            peticion.mode ===
                "navigate" ||
            peticion.destination ===
                "document" ||
            /\.(?:html?|md|json)$/i.test(
                url.pathname
            )
        ) {
            evento.respondWith(
                redPrimeroHub(
                    peticion,
                    CACHE_RUNTIME
                )
            );

            return;
        }

        evento.respondWith(
            cachePrimeroHub(
                peticion
            )
        );
    }
);


self.addEventListener(
    "message",
    (evento) => {
        const datos = evento.data;
        if (datos?.tipo === "ALMACENAMIENTO_HUB") {
            if (evento.source?.url?.startsWith(self.registration.scope) && evento.ports[0]) {
                evento.waitUntil(gestionarAlmacenamientoHub(datos, evento.ports[0]));
            }
            return;
        }
        if (datos?.tipo === "VERSION_HUB") {
            evento.ports[0]?.postMessage({ version: VERSION_HUB, cache: VERSION_CACHE });
            return;
        }
        if (datos?.tipo === "ESTADO_INSTALACION_HUB") {
            if (evento.source?.url?.startsWith(self.registration.scope) && evento.ports[0]) {
                evento.waitUntil(estadoCopiaInstalacionHub().then(info => evento.ports[0].postMessage(info)).catch(() => evento.ports[0].postMessage(null)));
            }
            return;
        }
        if (datos?.tipo === "ACTIVAR_ACTUALIZACION_HUB") {
            evento.waitUntil(autorizarActivacionHub(evento));
            return;
        }

        if (
            !datos ||
            datos.tipo !==
                "CACHEAR_PORTAFOLIO" ||
            !Array.isArray(
                datos.rutas
            )
        ) {
            return;
        }

        evento.waitUntil(
            cachearArchivosPortafolioHub(
                datos.rutas
            )
        );
    }
);


// Comprueba exclusivamente las entradas obligatorias del shell de este worker.
// CacheStorage.match con cacheName no crea cachés ni descarga recursos.
async function estadoCopiaInstalacionHub() {
    const rutas = ARCHIVOS_SHELL.filter(r => r.startsWith("hub/"));
    const resultados = await Promise.all(rutas.map(async r => {
        const respuesta = await caches.match(new URL(r, self.registration.scope), { cacheName: CACHE_SHELL });
        return Boolean(respuesta?.ok);
    }));
    return { version: VERSION_HUB, total: rutas.length, presentes: resultados.filter(Boolean).length };
}

// Un cliente solicita activar el worker que está esperando, no el activo.
// Evitamos cambiar el controlador de otras pestañas del portafolio a sus espaldas.
async function autorizarActivacionHub(evento) {
    const puerto = evento.ports[0];
    const responder = (datos) => puerto?.postMessage(datos);
    try {
        const origen = evento.source;
        const scope = self.registration.scope;
        if (!origen?.id || !origen.url?.startsWith(scope)) {
            responder({ ok: false, motivo: "cliente" });
            return;
        }
        // Solo una versión realmente en espera puede aceptar esta petición.
        // En un evento message al worker waiting, registration.waiting debe existir.
        if (!self.registration.waiting) {
            responder({ ok: false, motivo: "estado" });
            return;
        }
        const ventanas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        if (ventanas.some(c => c.id !== origen.id && c.url.startsWith(scope) && c.frameType !== "nested")) {
            responder({ ok: false, motivo: "pestanas" });
            return;
        }
        await self.skipWaiting();
        responder({ ok: true });
    } catch {
        responder({ ok: false, motivo: "error" });
    }
}

// Las rutas del shell se sirven de su caché de versión, nunca de una caché futura.
function obtenerRutaShellVersionHub(url) {
    const scope = self.registration.scope;
    if (!url.href.startsWith(scope)) return null;
    const exacta = ARCHIVOS_SHELL.find(r => new URL(r, scope).href === url.href && r.startsWith("hub/"));
    if (exacta) return new URL(exacta, scope);
    // Alias de versiones anteriores: solo recursos estáticos conocidos y parámetro v.
    if ([...url.searchParams.keys()].every(k => k === "v")) {
        const recurso = ARCHIVOS_SHELL.find(r => /^hub\/(?:js|css)\/.*\.(?:js|css)(?:\?|$)/.test(r) && new URL(r, scope).pathname === url.pathname);
        if (recurso) return new URL(recurso, scope);
    }
    // Los visores y el índice usan parámetros de navegación que no cambian su HTML.
    const html = ARCHIVOS_SHELL.find(r => r.startsWith("hub/") && (r.endsWith(".html") || r === "hub/") && new URL(r, scope).pathname === url.pathname);
    return html ? new URL(html, scope) : null;
}

async function responderShellVersionHub(peticion, ruta) {
    const cache = await caches.open(CACHE_SHELL);
    const guardada = await cache.match(ruta);
    if (guardada) return guardada;
    return redPrimeroHub(peticion, CACHE_RUNTIME);
}

// Pages puede omitir la carpeta oculta .resources. Se conserva el archivo
// original consultando solo esta ruta conocida, en el commit académico revisado.
async function descargarRecursoShellHub(url) {
    const definicion = new URL("U5/ApiPeliculas/postman/PW/.resources/definition.yaml", self.registration.scope);
    try {
        const respuesta = await fetch(url, { cache: "reload" });
        if (respuesta.ok || url.href !== definicion.href) return respuesta;
    } catch (error) {
        if (url.href !== definicion.href) throw error;
    }
    return fetch("https://raw.githubusercontent.com/RobDev512/PW-AD2026/446610226884271254a41e66b1b73d55febbe98e/23400614_Rodr%C3%ADguez_Maga%C3%B1a_Roberto_Carlos/U5/ApiPeliculas/postman/PW/.resources/definition.yaml", { mode: "cors", cache: "no-cache" });
}

async function instalarCacheHub() {
    const cache =
        await caches.open(
            CACHE_SHELL
        );

    const resultados = [];
    for (let i = 0; i < ARCHIVOS_SHELL.length; i += 8) {
        resultados.push(...await Promise.allSettled(
        ARCHIVOS_SHELL.slice(i, i + 8).map(
            async (ruta) => {
                const url =
                    new URL(
                        ruta,
                        self.registration.scope
                    );

                const respuesta =
                    await descargarRecursoShellHub(url);

                if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}: ${ruta}`);
                if (ruta === "hub/" || ruta === "hub/index.html") {
                    const html = await respuesta.clone().text();
                    if (!html.includes(`src="js/actualizaciones.js?v=${VERSION_HUB}"`)) {
                        throw new Error(`Versión de interfaz incoherente: ${ruta}`);
                    }
                }
                if (ruta === `hub/js/actualizaciones.js?v=${VERSION_HUB}`) {
                    const codigo = await respuesta.clone().text();
                    if (!codigo.includes(`const VERSION_PAGINA = "${VERSION_HUB}";`)) {
                        throw new Error(`Motor de actualización incoherente: ${ruta}`);
                    }
                }
                await cache.put(url, respuesta);
            }
        )
    ));
    }
    // Una versión incompleta de la interfaz no debe desplazar a la anterior.
    const faltantes = ARCHIVOS_SHELL.filter((ruta, i) => ruta.startsWith("hub/") && resultados[i].status === "rejected");
    if (faltantes.length) {
        throw new Error(`PW Hub: instalación incompleta: ${faltantes.join(", ")}`);
    }

    try {
        const respuesta =
            await fetch(
                URL_MARKED,
                {
                    mode:
                        "cors"
                }
            );

        if (
            respuesta.ok
        ) {
            await cache.put(
                URL_MARKED,
                respuesta
            );
        }
    } catch {
        // Opcional.
    }

    // Sin skipWaiting automático: una actualización instalada permanece en espera.
    // En la primera visita el navegador activa el worker de forma natural.
}


function esCacheAnteriorHub(nombre) {
    const anterior = /^pw-hub-offline-v(\d+)(?:-|$)/.exec(nombre);
    const actual = /^pw-hub-offline-v(\d+)$/.exec(VERSION_CACHE);
    return !!(anterior && actual && Number(anterior[1]) < Number(actual[1]));
}

// Migración limitada a recursos académicos ya guardados. La interfaz nueva
// siempre conserva sus propias copias; no se importan documentos privados,
// videos ni respuestas parciales. No se hacen descargas durante la activación.
function esRecursoAcademicoMigrableHub(peticion) {
    try {
        const url = new URL(peticion.url || peticion.href || peticion);
        const base = new URL(self.registration.scope);
        if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || url.search || esMaterialPrivadoCinePassHub(url)) return false;
        const ruta = decodeURIComponent(url.pathname.slice(base.pathname.length));
        return /^(?:U[1-5]\/|Perfil\.md$|Comandos_Git\.md$|foto\.jpg$)/.test(ruta) &&
            !/\.(?:mp4|webm|mov|m4a|mp3|wav|avi|mkv)$/i.test(ruta);
    } catch { return false; }
}

async function conservarRecursosAcademicosHub(nombres) {
    const destino = await caches.open(CACHE_RUNTIME);
    const shell = await caches.open(CACHE_SHELL);
    const anteriores = nombres.filter(esCacheAnteriorHub)
        .sort((a,b) => Number(b.match(/v(\d+)/)[1]) - Number(a.match(/v(\d+)/)[1]));
    for (const nombre of anteriores) {
        const anterior = await caches.open(nombre);
        for (const peticion of await anterior.keys()) {
            if (!esRecursoAcademicoMigrableHub(peticion)) continue;
            if (await shell.match(peticion) || await destino.match(peticion)) continue;
            const respuesta = await anterior.match(peticion);
            if (respuesta?.status === 200 && !respuesta.headers.has("Content-Range")) {
                await destino.put(peticion, respuesta);
            }
        }
    }
}

async function activarCacheHub() {
    const cachesActuales =
        new Set([
            CACHE_SHELL,
            CACHE_RUNTIME,
            CACHE_GITHUB
        ]);

    const nombres =
        await caches.keys();

    let migracionCompleta = true;
    try {
        await conservarRecursosAcademicosHub(nombres);
    } catch (error) {
        // Un fallo de cuota no impide usar la interfaz nueva. Conservamos las
        // cachés anteriores para no destruir las copias que no se pudieron migrar.
        migracionCompleta = false;
        console.warn("PW Hub: no se pudieron conservar todos los recursos offline", error);
    }
    if (migracionCompleta) await Promise.all(
        nombres
            .filter(
                (nombre) =>
                    nombre.startsWith(
                        "pw-hub-offline-"
                    ) &&
                    !cachesActuales.has(nombre) &&
                    esCacheAnteriorHub(nombre)
            )
            .map(
                (nombre) =>
                    caches.delete(
                        nombre
                    )
            )
    );

    await self.clients.claim();
}


async function redPrimeroHub(
    peticion,
    nombreCache
) {
    const cache =
        await caches.open(
            nombreCache
        );

    try {
        const respuesta =
            await fetch(
                peticion
            );

        if (
            respuesta &&
            (
                respuesta.ok ||
                respuesta.type ===
                    "opaque"
            )
        ) {
            await cache.put(
                peticion,
                respuesta.clone()
            );
        }

        return respuesta;
    } catch {
        const guardada =
            await buscarEnCachesHub(
                peticion
            );

        if (guardada) {
            return guardada;
        }

        if (
            peticion.mode ===
            "navigate"
        ) {
            const laboratorio = new URL("hub/vistas/laboratorio-u5.html", self.registration.scope);
            if (new URL(peticion.url).pathname === laboratorio.pathname) {
                const copiaLaboratorio = await buscarEnCachesHub(laboratorio);
                if (copiaLaboratorio) return copiaLaboratorio;
            }

            // El visor genérico puede abrir por primera vez los recursos conocidos
            // de Filmoteca, CinePass y los ejercicios JavaScript de U4 sin red.
            const visorOffline = obtenerVisorAcademicoOfflineHub(new URL(peticion.url));
            if (visorOffline) {
                const copiaVisor = await buscarEnCachesHub(visorOffline);
                if (copiaVisor) return copiaVisor;
            }

            const offline =
                new URL(
                    "hub/vistas/offline.html",
                    self.registration.scope
                );

            const fallback =
                await buscarEnCachesHub(
                    offline
                );

            if (fallback) {
                return fallback;
            }
        }

        throw new Error(
            "Recurso no disponible sin conexión."
        );
    }
}


async function cachePrimeroHub(
    peticion
) {
    const guardada =
        await buscarEnCachesHub(
            peticion
        );

    if (guardada) {
        actualizarEnSegundoPlanoHub(
            peticion
        );

        return guardada;
    }

    const respuesta =
        await fetch(
            peticion
        );

    if (
        respuesta &&
        (
            respuesta.ok ||
            respuesta.type ===
                "opaque"
        )
    ) {
        const cache =
            await caches.open(
                CACHE_RUNTIME
            );

        await cache.put(
            peticion,
            respuesta.clone()
        );
    }

    return respuesta;
}


async function actualizarEnSegundoPlanoHub(
    peticion
) {
    try {
        const respuesta =
            await fetch(
                peticion
            );

        if (
            respuesta &&
            (
                respuesta.ok ||
                respuesta.type ===
                    "opaque"
            )
        ) {
            const cache =
                await caches.open(
                    CACHE_RUNTIME
                );

            await cache.put(
                peticion,
                respuesta
            );
        }
    } catch {
        // Offline: conservamos la copia existente.
    }
}


async function buscarEnCachesHub(
    peticion
) {
    // No consultar todas las cachés del origen: una versión en espera también
    // puede haber preparado su shell, pero aún no debe servir solicitudes.
    for (const cacheName of [CACHE_SHELL, CACHE_RUNTIME, CACHE_GITHUB]) {
        const copia = await caches.match(peticion, { cacheName, ignoreSearch: false });
        if (copia) return copia;
    }
    return undefined;
}


async function cachearArchivosPortafolioHub(
    rutas
) {
    const cache =
        await caches.open(
            CACHE_RUNTIME
        );

    const unicas = [
        ...new Set(
            rutas.filter(
                (ruta) =>
                    typeof ruta ===
                        "string" &&
                    ruta.length > 0
            )
        )
    ];

    const tamanoLote =
        6;

    for (
        let indice = 0;
        indice < unicas.length;
        indice += tamanoLote
    ) {
        const lote =
            unicas.slice(
                indice,
                indice + tamanoLote
            );

        await Promise.allSettled(
            lote.map(
                async (ruta) => {
                    const url =
                        new URL(
                            ruta,
                            self.registration.scope
                        );

                    const base = new URL(self.registration.scope);
                    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || esMaterialPrivadoCinePassHub(url)) return;
                    const respuesta =
                        await fetch(
                            url,
                            {
                                cache:
                                    "reload"
                            }
                        );

                    if (
                        respuesta.ok
                    ) {
                        await cache.put(
                            url,
                            respuesta
                        );
                    }
                }
            )
        );
    }
}


function esConsultaArbolGitHubHub(
    url
) {
    return (
        url.hostname ===
            "api.github.com" &&
        url.pathname.includes(
            "/RobDev512/PW-AD2026/" +
            "git/trees/"
        )
    );
}

function obtenerDestinoLaboratorioU5(url) {
    try {
        const anterior = new URL("hub/vistas/trabajo.html", self.registration.scope);
        if (url.origin !== anterior.origin || url.pathname !== anterior.pathname) return null;
        const valor = url.searchParams.get("archivo");
        if (!valor) return null;
        const archivo = new URL(valor, anterior);
        const base = new URL(self.registration.scope);
        if (archivo.origin !== base.origin || !archivo.pathname.startsWith(base.pathname)) return null;
        const relativa = decodeURIComponent(archivo.pathname.slice(base.pathname.length));
        if (!/^U5\/(proyectoBase|ApiPeliculas)\/(index\.js|package\.json|package-lock\.json)$/.test(relativa) && !["U5/ApiPeliculas/postman/PW/-peliculas.request.yaml", "U5/ApiPeliculas/postman/PW/-peliculas-id.request.yaml", "U5/ApiPeliculas/postman/PW/-peliculas-.request.yaml", "U5/ApiPeliculas/postman/PW/-peliculas-id-1.request.yaml", "U5/ApiPeliculas/postman/PW/-peliculas-id-2.request.yaml", "U5/ApiPeliculas/postman/PW/.resources/definition.yaml"].includes(relativa)) return null;
        const destino = new URL("hub/vistas/laboratorio-u5.html", base);
        destino.search = url.search;
        destino.searchParams.set("archivo", archivo.href);
        return destino.href;
    } catch { return null; }
}

function obtenerVisorAcademicoOfflineHub(url) {
    try {
        const base = new URL(self.registration.scope);
        const visor = new URL("hub/vistas/trabajo.html", base);
        if (url.origin !== visor.origin || url.pathname !== visor.pathname) return null;
        const valor = url.searchParams.get("archivo");
        if (!valor) return null;
        const archivo = new URL(valor, visor);
        if (archivo.origin !== base.origin || !archivo.pathname.startsWith(base.pathname)) return null;
        const relativa = decodeURIComponent(archivo.pathname.slice(base.pathname.length));
        const filmoteca = ["catalogo.html", "catalogo.js", "estilos.css", "img/inception.jpg", "img/interestelar.jpg"].some(nombre =>
            relativa === `U5/ApiPeliculas/public/${nombre}`);
        const evidenciaCinePass = ["U5/CinePass/Entrega final/01 - Presentación/5_CinePass.pdf", "U5/CinePass/Entrega final/01 - Presentación/5_CinePass.pptx"].includes(relativa);
        const documentoCinePass = ["hub/vistas/cinepass-arquitectura.html", "hub/vistas/cinepass-release.html"].includes(relativa);
        const ejercicioU4 = ["U4/U4. A2. Ejercicios.js", "U4/U4. A3. Ejercicios.js", "U4/U4. A4. Ejercicio.js", "U4/U4 Examen Ej1.js", "U4/U4 Examen Ej2.js"].includes(relativa);
        if (!filmoteca && !evidenciaCinePass && !documentoCinePass && !ejercicioU4) return null;
        return visor;
    } catch { return null; }
}

// Solo PDF y PPTX de CinePass entran en Cache Storage; videos y complementos se sirven por red.
// Esta regla limita el almacenamiento automático, no controla el acceso ni las exclusiones de Git.
function esMaterialPrivadoCinePassHub(url) {
    try {
        const base = new URL(self.registration.scope);
        if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return false;
        const relativa = decodeURIComponent(url.pathname.slice(base.pathname.length));
        return /^U5\/CinePass(?:\/|$)/i.test(relativa) && ![
            "U5/CinePass/Entrega final/01 - Presentación/5_CinePass.pdf",
            "U5/CinePass/Entrega final/01 - Presentación/5_CinePass.pptx"
        ].includes(relativa);
    } catch { return true; }
}

async function responderRangoPdfHub(peticion) {
    const rango = /^bytes=(\d*)-(\d*)$/i.exec(peticion.headers.get("Range") || "");
    const completa = await buscarEnCachesHub(peticion.url);
    if (!rango || (!rango[1] && !rango[2]) || !completa || completa.status !== 200) return fetch(peticion);
    const condicion = peticion.headers.get("If-Range");
    if (condicion && condicion !== completa.headers.get("ETag") && condicion !== completa.headers.get("Last-Modified")) return completa;
    const datos = await completa.arrayBuffer();
    const total = datos.byteLength;
    const inicio = rango[1] ? Number(rango[1]) : Math.max(0, total - Number(rango[2]));
    const fin = rango[1] && rango[2] ? Math.min(total - 1, Number(rango[2])) : total - 1;
    if (!Number.isSafeInteger(inicio) || !Number.isSafeInteger(fin) || inicio >= total || inicio > fin) {
        return new Response(null, {status: 416, headers: {"Content-Range": `bytes */${total}`, "Accept-Ranges": "bytes"}});
    }
    const headers = new Headers(completa.headers);
    headers.delete("Content-Encoding");
    headers.set("Content-Range", `bytes ${inicio}-${fin}/${total}`);
    headers.set("Content-Length", String(fin - inicio + 1));
    headers.set("Accept-Ranges", "bytes");
    return new Response(datos.slice(inicio, fin + 1), {status: 206, headers});
}

// Administrador: solo opera sobre las cachés de esta versión y su ámbito.
// Nunca elimina el shell, ni toca localStorage, ni cachés de otros sitios.
let operacionAlmacenamientoHub = false;
function unidadAlmacenamientoHub(url) {
    try {
        const base = new URL(self.registration.scope), u = new URL(url);
        if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname) || u.search || esMaterialPrivadoCinePassHub(u)) return null;
        return /^(U[1-5])\//.exec(decodeURIComponent(u.pathname.slice(base.pathname.length)))?.[1] || null;
    } catch { return null; }
}
function protegidaAlmacenamientoHub(url) {
    const u = new URL(url);
    return ARCHIVOS_SHELL.some(r => new URL(r, self.registration.scope).pathname === u.pathname) || u.href === URL_MARKED;
}
async function inventarioAlmacenamientoHub() {
    const grupos = Object.fromEntries(["shell","U1","U2","U3","U4","U5","otros"].map(k=>[k,{cantidad:0,bytes:0,desconocidos:0,liberables:0}]));
    const presentes = new Set();
    for (const nombre of [CACHE_SHELL,CACHE_RUNTIME,CACHE_GITHUB]) {
        if (!await caches.has(nombre)) continue;
        const cache = await caches.open(nombre);
        for (const req of await cache.keys()) {
            if (!req.url.startsWith(self.registration.scope) && req.url !== URL_MARKED) continue;
            const r = await cache.match(req); if (!r) continue;
            const protegido = nombre === CACHE_SHELL || protegidaAlmacenamientoHub(req.url);
            const g = grupos[protegido ? "shell" : unidadAlmacenamientoHub(req.url) || "otros"];
            g.cantidad++;
            if (!protegido && nombre === CACHE_RUNTIME && unidadAlmacenamientoHub(req.url)) g.liberables++;
            const longitud = r.headers.get("Content-Length");
            if (longitud !== null && /^\d+$/.test(longitud)) g.bytes += Number(longitud); else g.desconocidos++;
            if (r.status === 200 && !r.headers.has("Content-Range")) presentes.add(req.url);
        }
    }
    return {grupos,presentes:[...presentes],shell:await estadoCopiaInstalacionHub(),cache:VERSION_CACHE};
}
async function gestionarAlmacenamientoHub(datos, puerto) {
    const enviar = x => puerto.postMessage(x);
    if (operacionAlmacenamientoHub) { enviar({error:"Hay otra operación en curso."}); return; }
    operacionAlmacenamientoHub = true;
    try {
        if (datos.version !== VERSION_HUB) throw Error("Activa primero la actualización de la interfaz.");
        let resultado = null;
        if (datos.accion === "preparar" || datos.accion === "liberar") {
            if (!/^U[1-5]$/.test(datos.unidad)) throw Error("Unidad inválida.");
            const cache = await caches.open(CACHE_RUNTIME);
            let ok=0, fallos=0, omitidos=0;
            if (datos.accion === "liberar") {
                for (const req of await cache.keys()) {
                    if (unidadAlmacenamientoHub(req.url) !== datos.unidad || protegidaAlmacenamientoHub(req.url)) continue;
                    if (await cache.delete(req)) ok++;
                }
            } else {
                const rutas = [...new Set(Array.isArray(datos.rutas) ? datos.rutas : [])].slice(0,500);
                for (const ruta of rutas) {
                    if (typeof ruta !== "string" || unidadAlmacenamientoHub(ruta) !== datos.unidad || /\.(mp4|webm|mov|mp3|wav|mkv|avi|m4a)$/i.test(new URL(ruta).pathname)) { omitidos++; continue; }
                    const existente = await buscarEnCachesHub(ruta);
                    if (existente?.status === 200 && !existente.headers.has("Content-Range")) { omitidos++; enviar({progreso:`${ok} guardados · ${fallos} fallidos · ${omitidos} omitidos`}); continue; }
                    try {
                        const r = await fetch(ruta,{cache:"reload",redirect:"error",signal:AbortSignal.timeout(20000)});
                        if (r.status !== 200 || r.headers.has("Content-Range")) throw Error("Respuesta incompleta");
                        await cache.put(ruta,r); ok++;
                    } catch { fallos++; }
                    enviar({progreso:`${ok} guardados · ${fallos} fallidos · ${omitidos} omitidos`});
                }
            }
            resultado={ok,fallos,omitidos};
        } else if (datos.accion === "reparar") {
            // No mezclar archivos de una versión publicada más reciente.
            const indice = await fetch(new URL("hub/index.html",self.registration.scope),{cache:"reload",signal:AbortSignal.timeout(15000)});
            if (!indice.ok || !(await indice.text()).includes(`src="js/actualizaciones.js?v=${VERSION_HUB}"`)) throw Error("La versión de red no coincide. Actualiza el Hub primero.");
            const cache = await caches.open(CACHE_SHELL); let ok=0,fallos=0;
            for (const ruta of ARCHIVOS_SHELL.filter(r=>r.startsWith("hub/"))) {
                const url = new URL(ruta,self.registration.scope);
                const existente = await cache.match(url);
                if (existente?.status === 200 && !existente.headers.has("Content-Range")) continue;
                try { const r=await fetch(url,{cache:"reload",signal:AbortSignal.timeout(15000)}); if (r.status !== 200 || r.headers.has("Content-Range")) throw Error(); await cache.put(url,r); ok++; } catch { fallos++; }
                enviar({progreso:`${ok} reparados · ${fallos} fallidos`});
            }
            resultado={ok,fallos,omitidos:0};
        } else if (datos.accion !== "inventario") throw Error("Operación desconocida.");
        enviar({inventario:await inventarioAlmacenamientoHub(),resultado});
    } catch(e) { enviar({error:e.message || "No se pudo completar la operación."}); }
    finally { operacionAlmacenamientoHub=false; }
}

// Avisos locales: abrir el historial, sin suscripción Web Push.
self.addEventListener("notificationclick", evento => {
    if(evento.notification.data?.pwHub !== true) return;
    evento.notification.close();
    evento.waitUntil((async()=>{
        const destino=new URL("hub/",self.registration.scope);
        const ventanas=await self.clients.matchAll({type:"window",includeUncontrolled:true});
        const existente=ventanas.find(c=>{const u=new URL(c.url);return u.origin===destino.origin && (u.pathname===destino.pathname || u.pathname===destino.pathname+"index.html");});
        if(existente){await existente.focus();existente.postMessage({tipo:"ABRIR_NOTIFICACIONES_HUB"});return;}
        destino.searchParams.set("pw-notificaciones","1");await self.clients.openWindow(destino.href);
    })());
});
