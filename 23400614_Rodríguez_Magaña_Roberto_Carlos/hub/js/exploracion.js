/* PW Hub - clasificación complementaria de la colección académica. */
(() => {
    "use strict";
    const tecnologias = new Set(["HTML", "CSS", "JavaScript", "JSON", "Git", "GitHub", "Markdown", "TXT", "Draw.io", "Node.js", "npm", "Express", "API REST", "Postman", "Vercel", "PDF", "PowerPoint", "SVG", "Imágenes", "YAML"]);
    const actividades = new Set(["Documentación", "Ejercicio", "Proyecto", "Investigación", "Examen", "Práctica", "Sin clasificar"]);
    const extensiones = {html:"HTML", htm:"HTML", css:"CSS", js:"JavaScript", mjs:"JavaScript", json:"JSON", md:"Markdown", txt:"TXT", drawio:"Draw.io", pdf:"PDF", pptx:"PowerPoint", svg:"SVG", png:"Imágenes", jpg:"Imágenes", jpeg:"Imágenes", webp:"Imágenes", yaml:"YAML", yml:"YAML"};
    // El catálogo conserva la autoridad sobre las rutas. No se siguen enlaces del archivo de metadatos.
    function rutaSegura(ruta, unidad) {
        if (typeof ruta !== "string" || ruta.length > 1024 || /[\\%?#\u0000-\u001f\u007f]/.test(ruta)) return null;
        if (unidad === 1 && ["../Perfil.md", "../Comandos_Git.md"].includes(ruta)) return ruta;
        if (!ruta.startsWith(`../U${unidad}/`) || ruta.startsWith("../U5/CinePass/")) return null;
        const partes = ruta.slice(3).split("/");
        if (partes.some(p => !p || p === "." || p === "..")) return null;
        return ruta;
    }
    function formato(ruta) { const ext=ruta.split(".").pop().toLowerCase(); return Object.hasOwn(extensiones,ext) ? extensiones[ext] : null; }
    function validarMetadatos(datos) {
        const mapa = new Map();
        if (!datos || datos.esquema !== 1 || !Array.isArray(datos.trabajos) || datos.trabajos.length > 500) return mapa;
        for (const item of datos.trabajos) {
            if (!item || typeof item.ruta !== "string" || item.ruta.length > 1024 || !actividades.has(item.actividad) || !Array.isArray(item.tecnologias) || item.tecnologias.length > 20 || !item.tecnologias.every(t => tecnologias.has(t))) continue;
            if (mapa.has(item.ruta)) { mapa.set(item.ruta, null); continue; }
            mapa.set(item.ruta, {actividad:item.actividad, tecnologias:[...new Set(item.tecnologias)]});
        }
        return mapa;
    }
    async function cargar() {
        const controlador = new AbortController();
        const espera = setTimeout(() => controlador.abort(), 4000);
        try {
            const r = await fetch("data/hub.json", {signal:controlador.signal});
            if (!r.ok) return new Map();
            const contenido = await r.text();
            if (contenido.length > 65536) return new Map();
            return validarMetadatos(JSON.parse(contenido));
        } catch { return new Map(); }
        finally { clearTimeout(espera); }
    }
    function aplanar(nodos, unidad, salida = new Map()) {
        if (!Array.isArray(nodos)) return salida;
        for (const n of nodos) {
            if (!n || typeof n !== "object") continue;
            const ruta = rutaSegura(n.ruta, unidad);
            if (ruta) salida.set(ruta, {ruta, nombre:ruta.split("/").pop(), tipo: String(n.tipo || ruta.split(".").pop()).toLowerCase()});
            if (Array.isArray(n.archivos)) aplanar(n.archivos, unidad, salida);
        }
        return salida;
    }
    function raizDe(ruta, unidad) {
        if (!ruta || !ruta.startsWith(`../U${unidad}/`)) return null;
        const partes = ruta.split("/");
        if (partes.length < 4) return null; // Archivos sueltos no heredan toda la unidad.
        return partes.slice(0,-1).join("/") + "/";
    }
    function enriquecer(trabajo, unidad, metadatos, inventario, otrasRaices) {
        const entrada = rutaSegura(trabajo.ruta, unidad.numero);
        const raiz = raizDe(entrada, unidad.numero);
        const editorial = entrada && metadatos.get(entrada);
        const recursos = [];
        if (entrada) {
            recursos.push(inventario.get(entrada) || {ruta:entrada,nombre:entrada.split("/").pop(),tipo:trabajo.tipo || "archivo"});
            if (raiz) for (const r of inventario.values()) {
                if (r.ruta === entrada || !r.ruta.startsWith(raiz)) continue;
                // Una subcarpeta con su propio trabajo (p. ej. Filmoteca) no pertenece a la API.
                if (otrasRaices.some(otra => otra !== raiz && otra.startsWith(raiz) && r.ruta.startsWith(otra))) continue;
                recursos.push(r);
            }
        }
        recursos.sort((a,b) => a.ruta === entrada ? -1 : b.ruta === entrada ? 1 : a.ruta.localeCompare(b.ruta,"es"));
        const tech = [...new Set([...(editorial?.tecnologias || []), ...recursos.map(r=>formato(r.ruta)).filter(Boolean)])];
        return {entrada, recursos, tecnologias:tech, actividad:editorial?.actividad || "Sin clasificar", fuente:editorial ? "editorial" : "formatos"};
    }
    function indexar(datos, metadatos) {
        const mapa = new Map();
        for (const u of datos.unidades || []) {
            const inventario = aplanar(u.archivosUnidad, u.numero);
            const raices = (u.trabajos || []).map(t=>raizDe(rutaSegura(t.ruta,u.numero),u.numero)).filter(Boolean);
            for (const t of u.trabajos || []) mapa.set(t.ruta, enriquecer(t,u,metadatos,inventario,raices));
        }
        return mapa;
    }
    window.PWHubExploracion = Object.freeze({cargar, indexar, validarMetadatos});
})();
