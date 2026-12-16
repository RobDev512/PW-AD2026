/*
    =========================================================
    PW HUB - SERVICE WORKER
    =========================================================

    Objetivo:
    - mantener el portafolio como sitio web normal;
    - permitir una copia offline después de una visita online;
    - actualizar contenido desde red cuando exista conexión;
    - cachear los archivos de U1-U5 detectados por GitHub.

    No agrega instalación ni manifest de PWA.
*/

const VERSION_CACHE =
    "pw-hub-offline-v90";

const CACHE_SHELL =
    `${VERSION_CACHE}-shell`;

const CACHE_RUNTIME =
    `${VERSION_CACHE}-runtime`;

const CACHE_GITHUB =
    `${VERSION_CACHE}-github`;

const URL_MARKED =
    "https://cdn.jsdelivr.net/npm/marked/marked.min.js";


const ARCHIVOS_SHELL = [
    "hub/",
    "hub/index.html",
    "hub/vistas/offline.html",

    "hub/css/actividad.css",
    "hub/css/apariencia-avanzada.css?v=19",
    "hub/css/combobox.css",
    "hub/css/offline.css",
    "hub/css/parche-franja-visual.css?v=1.2.0",
    "hub/css/busqueda-global.css?v=1.2.0",
    "hub/css/microinteracciones.css?v=1.2.0",
    "hub/css/estadisticas.css",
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
    "hub/css/roadmap.css",
    "hub/css/trabajos.css",
    "hub/css/proyectos.css?v=1.3.0",
    "hub/css/proyectos.css?v=1.2.2",

    "hub/js/actividad.js",
    "hub/js/combobox.js",
    "hub/js/offline.js",
    "hub/js/estadisticas.js",
    "hub/js/historial.js",
    "hub/js/hub.js?v=1.1.1",
    "hub/js/navegacion.js?v=1.1.1",
    "hub/js/navegacion.js?v=1.3.0",
    "hub/js/personalizacion.js?v=1.1.1",
    "hub/js/roadmap.js",
    "hub/js/sincronizacion.js?v=1.1.1",
    "hub/js/sincronizacion.js?v=1.3.0",
    "hub/js/novedades.js?v=1.1.0",
    "hub/js/vistas-internas.js?v=1.1.1",
    "hub/js/vistas-internas.js?v=1.3.0",
    "hub/js/busqueda-global.js?v=1.2.0",
    "hub/js/busqueda-global.js?v=1.3.0",
    "hub/js/trabajos.js",
    "hub/js/proyectos.js?v=1.2.1-c6",
    "hub/js/proyectos.js?v=1.3.0",
    "hub/js/proyectos.js?v=1.2.2",
    "hub/js/visor-pptx.js",
    "hub/js/visor-pptx-ooxml.js",

    "hub/data/roadmap.json",
    "hub/data/unidades.json",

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
    "hub/assets/branding/isotipo-pwhub.png",
    "hub/assets/branding/logo-pwhub-horizontal.png",

    "Perfil.md",
    "Comandos_Git.md"
];


self.addEventListener(
    "install",
    (evento) => {
        evento.waitUntil(
            instalarCacheHub()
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
        const datos =
            evento.data;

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

    await Promise.allSettled(
        ARCHIVOS_SHELL.map(
            async (ruta) => {
                const url =
                    new URL(
                        ruta,
                        self.registration.scope
                    );

                const respuesta =
                    await descargarRecursoShellHub(url);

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

    await self.skipWaiting();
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

    await Promise.all(
        nombres
            .filter(
                (nombre) =>
                    nombre.startsWith(
                        "pw-hub-offline-"
                    ) &&
                    !cachesActuales.has(
                        nombre
                    )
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
    return (
        await caches.match(
            peticion,
            {
                ignoreSearch:
                    false
            }
        )
    );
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
