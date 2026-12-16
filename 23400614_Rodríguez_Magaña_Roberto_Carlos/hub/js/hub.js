let datosHub = null;

document.addEventListener(
    "DOMContentLoaded",
    iniciarHub
);

async function iniciarHub() {
    try {
        const respuesta = await fetch(
            "data/unidades.json"
        );

        if (!respuesta.ok) {
            throw new Error(
                "No fue posible cargar unidades.json"
            );
        }

        const datosBase =
            await respuesta.json();

        /*
           sincronizacion.js intercepta únicamente la lectura de
           data/unidades.json y ya entrega el catálogo fusionado.
           Evitamos una segunda sincronización redundante para que
           el render inicial nunca quede esperando dos consultas.
        */
        datosHub = datosBase;

        renderizarProgresoHub(datosHub);
        renderizarResumenHub(datosHub);
        renderizarUnidadesHub(datosHub);
        configurarDocumentacionHub();
    } catch (error) {
        console.error(error);

        const unidades = document.getElementById(
            "contenedor-unidades"
        );

        if (unidades) {
            unidades.innerHTML =
                '<p class="error-carga">No fue posible cargar las unidades del Hub.</p>';
        }
    }
}

function renderizarProgresoHub(datos) {
    const contenedor = document.getElementById(
        "linea-progreso"
    );

    if (!contenedor) {
        return;
    }

    contenedor.innerHTML = "";

    datos.unidades.forEach((unidad) => {
        const tarjeta = document.createElement("a");

        tarjeta.href = `#unidad${unidad.numero}`;
        tarjeta.className =
            `progreso-unidad ${unidad.estado}`;

        tarjeta.innerHTML = `
            <span class="progreso-circulo">
                U${unidad.numero}
            </span>

            <p>${unidad.titulo}</p>
        `;

        contenedor.appendChild(tarjeta);
    });
}

// El resultado de la materia es independiente del avance y de la rúbrica de PF.
function obtenerCierreAcademicoHub(datos) {
    const cierre = datos?.cierreAcademico;
    const unidades = datos?.unidades || [];
    const completas = unidades.length > 0 &&
        unidades.every(unidad => unidad.estado === "completada");
    if (cierre?.estado !== "aprobada" || !completas) return null;

    const { valor, maximo } = cierre.calificacionFinal || {};
    const calificacion = Number.isFinite(valor) && Number.isFinite(maximo) &&
        maximo > 0 && valor >= 0 && valor <= maximo ? `${valor}/${maximo}` : null;
    const fecha = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(cierre.fecha || "");
    const periodo = fecha ? new Intl.DateTimeFormat("es-MX", {
        month: "long", year: "numeric", timeZone: "UTC"
    }).format(new Date(`${fecha[0]}-01T00:00:00Z`)) : "";
    return { calificacion, periodo };
}

function renderizarResumenHub(datos) {
    const totalTrabajos = datos.unidades.reduce(
        (total, unidad) =>
            total +
            (unidad.trabajos
                ? unidad.trabajos.length
                : 0),
        0
    );

    const unidadesConTrabajos =
        datos.unidades.filter(
            (unidad) =>
                (unidad.trabajos || []).length > 0
        ).length;

    const actual = datos.unidades.find(
        (unidad) =>
            unidad.estado === "actual"
    );

    asignarTextoHub(
        "total-trabajos",
        totalTrabajos
    );

    const cierre = obtenerCierreAcademicoHub(datos);
    const completadas = datos.unidades.filter(unidad => unidad.estado === "completada").length;
    const total = datos.unidades.length;
    const avance = total ? Math.round(completadas / total * 100) : 0;

    asignarTextoHub("total-unidades", cierre ? `${completadas}/${total}` : unidadesConTrabajos);
    asignarTextoHub("total-unidades-etiqueta", cierre
        ? `Unidades completadas · ${avance} %`
        : "Unidades con trabajos");
    asignarTextoHub("resultado-academico-resumen", cierre
        ? cierre.calificacion || "—"
        : actual ? `U${actual.numero}` : "—");
    asignarTextoHub("resultado-academico-etiqueta", cierre
        ? "Calificación final de la materia"
        : "Unidad actual");
    asignarTextoHub("hero-estado-academico", cierre ? ' "Aprobada"' : ' "Portafolio"');
    asignarTextoHub("progreso-descripcion", cierre
        ? `${completadas} de ${total} unidades completadas · ${avance} % de avance académico.`
        : "Consulta las unidades, actividades y tecnologías registradas durante el curso.");
    asignarTextoHub("resumen-academico-descripcion", cierre
        ? `Materia finalizada y aprobada${cierre.periodo ? ` · ${cierre.periodo}` : ""}. Calificación publicada en la plataforma académica, según lo informado por el autor.`
        : "Información general obtenida a partir de los datos registrados en el Hub.");
}

function renderizarUnidadesHub(datos) {
    const contenedor = document.getElementById(
        "contenedor-unidades"
    );

    if (!contenedor) {
        return;
    }

    contenedor.innerHTML = "";

    datos.unidades.forEach((unidad) => {
        const articulo = document.createElement(
            "article"
        );

        articulo.id = `unidad${unidad.numero}`;
        articulo.className =
            `unidad-card ${unidad.estado}`;

        articulo.innerHTML = `
            <div class="unidad-cabecera">
                <div>
                    <p class="unidad-numero">
                        Unidad ${unidad.numero}
                    </p>

                    <h3>${unidad.titulo}</h3>

                    <p class="unidad-descripcion">
                        ${unidad.descripcion}
                    </p>
                </div>

                <span class="unidad-estado ${unidad.estado}">
                    ${formatearEstadoUnidadHub(unidad.estado)}
                </span>
            </div>

            <div class="unidad-contenido">
                <aside class="unidad-temas">
                    <h4>Temas de la unidad</h4>

                    <ul>
                        ${unidad.temas
                            .map(
                                (tema) =>
                                    `<li>${tema}</li>`
                            )
                            .join("")}
                    </ul>
                </aside>

                <div class="unidad-trabajos">
                    <h4>Trabajos realizados</h4>

                    <div
                        class="unidad-trabajos-grid"
                        data-unidad-trabajos="${unidad.numero}"
                    >
                        ${
                            unidad.trabajos.length
                                ? ""
                                : `
                                    <p class="unidad-sin-trabajos">
                                        ${
                                            unidad.estado === "actual"
                                                ? "Los trabajos de esta unidad se agregarán conforme sean realizados."
                                                : "Esta unidad todavía no cuenta con trabajos registrados."
                                        }
                                    </p>
                                `
                        }
                    </div>
                </div>
            </div>
        `;

        contenedor.appendChild(articulo);
        renderizarTrabajosUnidadHub(unidad);
    });
}

function renderizarTrabajosUnidadHub(unidad) {
    const contenedor = document.querySelector(
        `[data-unidad-trabajos="${unidad.numero}"]`
    );

    if (
        !contenedor ||
        unidad.trabajos.length === 0
    ) {
        return;
    }

    unidad.trabajos.forEach((trabajo) => {
        const tarjeta = document.createElement(
            "article"
        );

        const trabajoCompleto = {
            ...trabajo,
            unidad: unidad.numero,
            unidadTitulo: unidad.titulo,
            unidadEstado: unidad.estado
        };

        tarjeta.className = "unidad-trabajo";

        tarjeta.innerHTML = `
            <div class="unidad-trabajo-preview">
                ${crearPreviewMiniHub(trabajo)}
            </div>

            <div class="unidad-trabajo-info">
                <p class="unidad-trabajo-tipo">
                    ${formatearTipoHub(trabajo.tipo)}
                </p>

                <h5>${trabajo.nombre}</h5>

                <p>${trabajo.descripcion}</p>

                <div class="unidad-trabajo-acciones">
                    <button
                        type="button"
                        class="unidad-trabajo-vista-previa"
                        data-unidad-vista-previa
                    >
                        Vista previa
                    </button>

                    <a
                        href="${generarRutaVisorTrabajoHub(trabajoCompleto)}"
                        data-unidad-abrir-trabajo
                    >
                        Abrir trabajo
                    </a>
                </div>
            </div>
        `;

        contenedor.appendChild(tarjeta);

        const botonVistaPrevia = tarjeta.querySelector(
            "[data-unidad-vista-previa]"
        );

        if (botonVistaPrevia) {
            botonVistaPrevia.addEventListener(
                "click",
                () => {
                    if (
                        typeof window
                            .mostrarVistaPreviaTrabajoHub ===
                        "function"
                    ) {
                        window
                            .mostrarVistaPreviaTrabajoHub(
                                trabajoCompleto
                            );
                    }
                }
            );
        }

        if (
            String(trabajo.tipo).toLowerCase() ===
            "markdown"
        ) {
            cargarMiniMarkdownHub(
                tarjeta,
                trabajo
            );

        }
    });
}

function generarRutaVisorTrabajoHub(trabajo) {
    const rutaAbsoluta = new URL(
        trabajo.ruta || "",
        window.location.href
    ).href;

    const parametros = new URLSearchParams({
        archivo: rutaAbsoluta,
        tipo: String(
            trabajo.tipo || "archivo"
        ).toLowerCase(),
        titulo: trabajo.nombre || "Trabajo"
    });

    return `vistas/trabajo.html?${parametros.toString()}`;
}

function crearPreviewMiniHub(trabajo) {
    if (String(trabajo.ruta || "").replace(/^(?:\.\.\/|\.\/)+/, "") === "U5/ApiPeliculas/public/catalogo.html") {
        return `<div class="pw-u5-mini"><span class="pw-u5-tag">FILMOTECA · SIMULACIÓN / VERCEL</span><strong>Catálogo web de películas</strong><code>Fetch · Express · Vercel</code></div>`;
    }

    const tipo = String(
        trabajo.tipo || ""
    ).toLowerCase();

    if (
        tipo === "html" ||
        tipo === "pdf"
    ) {
        return `
            <iframe
                src="${trabajo.ruta}"
                title="Vista previa de ${trabajo.nombre}"
                loading="lazy"
            ></iframe>
        `;
    }

    if (tipo === "markdown") {
        return `
            <div class="preview-markdown-mini">
                Cargando vista previa...
            </div>
        `;
    }

    return `
        <div class="preview-markdown-mini">
            Vista previa no disponible.
        </div>
    `;
}

async function cargarMiniMarkdownHub(
    tarjeta,
    trabajo
) {
    const contenedor = tarjeta.querySelector(
        ".preview-markdown-mini"
    );

    if (!contenedor) {
        return;
    }

    try {
        const respuesta = await fetch(
            trabajo.ruta
        );

        if (!respuesta.ok) {
            throw new Error();
        }

        const markdown = await respuesta.text();

        if (window.marked) {
            contenedor.innerHTML =
                marked.parse(markdown);

            corregirRutasMarkdownHub(
                contenedor,
                trabajo.ruta
            );
        } else {
            contenedor.textContent =
                markdown.slice(0, 900);
        }
    } catch {
        contenedor.textContent =
            "No fue posible generar la vista previa.";
    }
}

function configurarDocumentacionHub() {
    const botones = document.querySelectorAll(
        ".boton-documento[data-doc]"
    );

    const cerrar = document.getElementById(
        "cerrar-documento"
    );

    botones.forEach((boton) =>
        boton.addEventListener(
            "click",
            () =>
                cargarDocumentoHub(
                    boton.dataset.doc
                )
        )
    );

    if (cerrar) {
        cerrar.addEventListener(
            "click",
            cerrarDocumentoHub
        );
    }
}

async function cargarDocumentoHub(nombre) {
    const titulo = document.getElementById(
        "titulo-documento"
    );

    const contenido = document.getElementById(
        "contenido-markdown"
    );

    const cerrar = document.getElementById(
        "cerrar-documento"
    );

    const visor = document.getElementById(
        "visor-markdown"
    );

    if (
        !titulo ||
        !contenido ||
        !cerrar ||
        !visor
    ) {
        return;
    }

    contenido.innerHTML =
        '<p class="mensaje-visor">Cargando documento...</p>';

    try {
        const respuesta = await fetch(
            `docs/${nombre}`
        );

        if (!respuesta.ok) {
            throw new Error(
                "Documento no disponible"
            );
        }

        const markdown =
            await respuesta.text();

        titulo.textContent =
            nombre.replace(
                ".md",
                ""
            );

        /*
           El visor de Documentación siempre muestra el
           archivo Markdown renderizado.

           El roadmap visual ya tiene su propia sección
           interactiva en #roadmap, por lo que ROADMAP.md
           no debe convertirse nuevamente en diagrama aquí.
        */
        contenido.classList.remove(
            "contenido-roadmap-visual"
        );

        contenido.innerHTML =
            window.marked
                ? marked.parse(
                    markdown
                )
                : `<pre>${escaparHtmlHub(markdown)}</pre>`;

        corregirRutasMarkdownHub(
            contenido,
            `docs/${nombre}`
        );

        cerrar.hidden = false;

        visor.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
    catch (error) {
        console.error(error);

        contenido.classList.remove(
            "contenido-roadmap-visual"
        );

        contenido.innerHTML = `
            <p class="error-carga">
                No fue posible cargar ${nombre}.
            </p>
        `;
    }
}

function cerrarDocumentoHub() {
    const titulo = document.getElementById(
        "titulo-documento"
    );

    const contenido = document.getElementById(
        "contenido-markdown"
    );

    const cerrar = document.getElementById(
        "cerrar-documento"
    );

    if (titulo) {
        titulo.textContent =
            "Documentación del Hub";
    }

    if (contenido) {
        contenido.classList.remove(
            "contenido-roadmap-visual"
        );

        contenido.innerHTML =
            '<p class="mensaje-visor">Selecciona un documento del portafolio para visualizarlo aquí.</p>';
    }

    if (cerrar) {
        cerrar.hidden = true;
    }
}

function corregirRutasMarkdownHub(
    contenedor,
    rutaDocumento
) {
    const ultimaBarra =
        rutaDocumento.lastIndexOf("/");

    const carpetaBase =
        ultimaBarra >= 0
            ? rutaDocumento.slice(
                0,
                ultimaBarra + 1
            )
            : "";

    contenedor
        .querySelectorAll("img, a")
        .forEach((elemento) => {
            const atributo =
                elemento.tagName === "IMG"
                    ? "src"
                    : "href";

            const valor =
                elemento.getAttribute(
                    atributo
                );

            if (
                !valor ||
                !esRutaRelativaHub(valor)
            ) {
                return;
            }

            elemento.setAttribute(
                atributo,
                carpetaBase + valor
            );
        });
}

function asignarTextoHub(id, valor) {
    const elemento =
        document.getElementById(id);

    if (elemento) {
        elemento.textContent = valor;
    }
}

function formatearEstadoUnidadHub(estado) {
    return {
        completada: "Completada",
        actual: "Unidad actual",
        pendiente: "Pendiente"
    }[estado] || estado;
}

function formatearTipoHub(tipo) {
    const valor = String(
        tipo || "archivo"
    ).toLowerCase();

    const mapa = {
        html: "HTML",
        markdown: "Markdown",
        md: "Markdown",
        pdf: "PDF",
        texto: "Texto",
        txt: "Texto"
    };

    return (
        mapa[valor] ||
        (
            valor.charAt(0).toUpperCase() +
            valor.slice(1)
        )
    );
}

function esRutaRelativaHub(ruta) {
    return !(
        ruta.startsWith("http://") ||
        ruta.startsWith("https://") ||
        ruta.startsWith("#") ||
        ruta.startsWith("mailto:") ||
        ruta.startsWith("data:")
    );
}

function escaparHtmlHub(texto) {
    const div =
        document.createElement("div");

    div.textContent = texto;

    return div.innerHTML;
}

// U5: módulo didáctico aislado, sin modificar los visores de U1–U4.
// Se instala después de los demás scripts defer y no bloquea el arranque.
document.addEventListener("DOMContentLoaded", () => {
    import(new URL("js/laboratorio-u5.mjs", document.baseURI).href)
        .then(modulo => modulo.instalarLaboratorioHub())
        .catch(error => console.warn("PW Hub: laboratorio U5 no disponible.", error));
});

// C2: vistas previas opcionales de CinePass, sin modificar el proyecto externo.
document.addEventListener("DOMContentLoaded", () => {
    import(new URL("js/previews-cinepass.mjs", document.baseURI).href)
        .then(modulo => modulo.instalarPreviewsCinePass())
        .catch(error => console.warn("PW Hub: previews de CinePass no disponibles.", error));
});
