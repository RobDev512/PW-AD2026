/* PW Hub · transferencia local de preferencias; esquema independiente de la versión del Hub. */
(() => {
    "use strict";
    const FORMATO = "pw-hub-configuracion";
    const VERSION = 2;
    const MAX_BYTES = 64 * 1024;
    const campos = ["modoColor", "tipografia", "geometria", "tema", "estilo", "acento", "densidad", "movimiento", "efectos", "secciones"];
    const objeto = x => x !== null && typeof x === "object" && !Array.isArray(x) && Object.getPrototypeOf(x) === Object.prototype;
    const exacto = (x, claves) => objeto(x) && Object.keys(x).length === claves.length && claves.every(k => Object.hasOwn(x, k));
    const exigir = (condicion, mensaje) => { if (!condicion) throw new Error(mensaje); };
    function validar(datos) {
        exigir(exacto(datos, ["formato", "version", "preferencias"]) && datos.formato === FORMATO, "El archivo no tiene el formato de configuración de PW Hub.");
        exigir([1, VERSION].includes(datos.version), "Versión del formato no compatible.");
        const original = datos.preferencias;
        const nuevos = {modoColor:"oscuro",tipografia:"normal",geometria:"original"};
        exigir(exacto(original, datos.version===1 ? campos.filter(k=>!Object.hasOwn(nuevos,k)) : campos), "Campos de configuración incompatibles.");
        const p = datos.version===1 ? {...original,...nuevos} : original;
        exigir(["oscuro","claro","sistema"].includes(p.modoColor) && ["normal","grande","muy-grande"].includes(p.tipografia) && ["original","suave","recta"].includes(p.geometria), "Preferencias visuales no compatibles.");
        exigir(exacto(p, campos), "La configuración contiene campos desconocidos o incompletos.");
        exigir(typeof p.estilo === "string" && Object.hasOwn(MATERIALES_APARIENCIA_HUB, p.estilo), "Material visual no compatible.");
        exigir(typeof p.tema === "string" && Object.hasOwn(TEMAS_APARIENCIA_HUB, p.tema) && MATERIALES_APARIENCIA_HUB[p.estilo].temas.includes(p.tema), "Paleta no compatible con el material.");
        exigir(["cian", "violeta", "verde", "ambar", "rosa"].includes(p.acento), "Color de acento no compatible.");
        exigir(["compacta", "normal", "espaciosa"].includes(p.densidad), "Densidad no compatible.");
        exigir(["ninguno", "sutil", "dinamico"].includes(p.movimiento), "Movimiento no compatible.");
        exigir(typeof p.efectos === "boolean", "El valor de efectos debe ser booleano.");
        const claves = Object.keys(CONFIGURACION_PREDETERMINADA.secciones);
        exigir(exacto(p.secciones, claves) && claves.every(k => typeof p.secciones[k] === "boolean"), "Secciones desconocidas, incompletas o con valores incorrectos.");
        exigir(p.secciones.resumen === true, "El Resumen académico debe permanecer visible.");
        // Reconstruir exclusivamente campos permitidos; nunca mezclar objetos del archivo con el estado.
        return { modoColor:p.modoColor, tipografia:p.tipografia, geometria:p.geometria, tema:p.tema, estilo:p.estilo, acento:p.acento, densidad:p.densidad, movimiento:p.movimiento,
            efectos:p.efectos, animaciones:p.movimiento !== "ninguno", secciones:Object.fromEntries(claves.map(k => [k,p.secciones[k]])) };
    }
    function envolver(p) {
        return { formato:FORMATO, version:VERSION, preferencias:Object.fromEntries(campos.map(k => [k, k === "secciones" ? Object.fromEntries(Object.keys(CONFIGURACION_PREDETERMINADA.secciones).map(s => [s,p.secciones[s]])) : p[k]])) };
    }
    function aplicarValidada(p) {
        localStorage.setItem(CLAVE_CONFIGURACION_HUB, JSON.stringify(p));
        configuracionHub = p;
        aplicarConfiguracionHub(false);
    }
    // Misma validación para respaldos y perfiles. Formato 2; lectura compatible con formato 1.
    window.PWHubPreferencias = Object.freeze({
        capturar: () => envolver(validar(envolver(configuracionHub))),
        predeterminada: () => envolver(validar(envolver(CONFIGURACION_PREDETERMINADA))),
        validar: datos => envolver(validar(datos)),
        aplicar: datos => aplicarValidada(validar(datos)),
        describir: datos => {
            const p = validar(datos);
            return `${MATERIALES_APARIENCIA_HUB[p.estilo].nombre} · ${TEMAS_APARIENCIA_HUB[p.tema].nombre} · Modo ${p.modoColor} · Tipografía ${p.tipografia} · Geometría ${p.geometria} · Acento ${p.acento} · Densidad ${p.densidad} · Movimiento ${p.movimiento} · Efectos ${p.efectos ? "activados" : "desactivados"} · ${Object.values(p.secciones).filter(Boolean).length}/${Object.keys(p.secciones).length} opciones visibles`;
        }
    });
    function serializar() {
        const preferencias = Object.fromEntries(campos.map(k => [k, k === "secciones" ? Object.fromEntries(Object.keys(CONFIGURACION_PREDETERMINADA.secciones).map(s => [s,configuracionHub.secciones[s]])) : configuracionHub[k]]));
        const datos = { formato:FORMATO, version:VERSION, preferencias };
        validar(datos);
        return JSON.stringify(datos, null, 2) + "\n";
    }
    document.addEventListener("DOMContentLoaded", () => {
        const $ = id => document.getElementById("pw-portatil-" + id);
        const exportar = $("exportar"), importar = $("importar"), archivo = $("archivo"), revision = $("revision"), resumen = $("resumen"), aplicar = $("aplicar"), cancelar = $("cancelar"), estado = $("estado");
        if (![exportar,importar,archivo,revision,resumen,aplicar,cancelar,estado].every(Boolean)) return;
        let candidato = null, turno = 0;
        const mensaje = texto => { estado.textContent = texto; };
        function descartar() { ++turno; candidato = null; revision.hidden = true; archivo.value = ""; resumen.textContent = ""; }
        exportar.addEventListener("click", () => {
            let url;
            try {
                url = URL.createObjectURL(new Blob([serializar()], {type:"application/json"}));
                const enlace = document.createElement("a"); enlace.href = url; enlace.download = "PW-Hub-configuracion.json";
                document.body.append(enlace); enlace.click(); enlace.remove();
                mensaje("Archivo de configuración generado. Revisa las descargas del navegador.");window.PWHubNotificaciones?.accion("Configuración exportada","Revisa las descargas del navegador.");
            } catch { mensaje("No se pudo generar el respaldo. Comprueba las preferencias actuales."); }
            finally { if (url) setTimeout(() => URL.revokeObjectURL(url), 1000); }
        });
        importar.addEventListener("click", () => { descartar(); mensaje(""); archivo.click(); });
        archivo.addEventListener("change", async () => {
            const elegido = archivo.files?.[0]; if (!elegido) return;
            const actual = ++turno;
            candidato = null; revision.hidden = true;
            mensaje("Validando archivo…");
            try {
                exigir(/\.json$/i.test(elegido.name), "Selecciona un archivo JSON.");
                exigir(elegido.size > 0 && elegido.size <= MAX_BYTES, "El archivo debe contener datos y pesar como máximo 64 KiB.");
                let datos; const texto = await elegido.text();
                if (actual !== turno) return;
                try { datos = JSON.parse(texto); } catch { throw new Error("El archivo no contiene JSON válido."); }
                candidato = validar(datos);
                const visibles = Object.values(candidato.secciones).filter(Boolean).length;
                resumen.textContent = `${MATERIALES_APARIENCIA_HUB[candidato.estilo].nombre} · ${TEMAS_APARIENCIA_HUB[candidato.tema].nombre} · Modo ${candidato.modoColor} · Tipografía ${candidato.tipografia} · Geometría ${candidato.geometria} · Acento ${candidato.acento} · Densidad ${candidato.densidad} · Movimiento ${candidato.movimiento} · Efectos ${candidato.efectos ? "activados" : "desactivados"} · ${visibles}/${Object.keys(candidato.secciones).length} opciones de contenido visibles.`;
                revision.hidden = false;
                mensaje("Archivo compatible. Revisa y confirma para aplicar la configuración.");
            } catch (error) { if (actual === turno) { descartar(); mensaje(error.message || "No se pudo leer el archivo."); } }
            finally { if (actual === turno) archivo.value = ""; }
        });
        cancelar.addEventListener("click", () => { descartar(); importar.focus(); mensaje("Importación cancelada. Tus preferencias no cambiaron."); });
        aplicar.addEventListener("click", () => {
            if (!candidato) return;
            // Persistir antes de cambiar la interfaz. Si el navegador bloquea el almacenamiento, no aplicar.
            try { aplicarValidada(candidato); }
            catch { mensaje("No se pudo guardar la configuración en este navegador. Tus preferencias no cambiaron."); return; }
            descartar(); importar.focus(); mensaje("Configuración importada y guardada correctamente.");window.PWHubNotificaciones?.registrar({clave:"importacion:"+Date.now(),categoria:"acciones",titulo:"Configuración importada",detalle:"Preferencias guardadas correctamente."});
        });
        // Una revisión pendiente no debe sobrevivir al cierre del panel ni una lectura tardía.
        const panel = document.getElementById("panel-personalizacion");
        if (panel) new MutationObserver(() => { if (!panel.classList.contains("abierto")) { descartar(); mensaje(""); } }).observe(panel, {attributes:true,attributeFilter:["class"]});
    });
})();
