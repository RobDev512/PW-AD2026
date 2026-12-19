(() => {
    "use strict";
    const raiz = new URL("../", document.baseURI);
    const limite = 64 * 1024 * 1024;
    document.addEventListener("DOMContentLoaded", () => {
        const $ = id => document.getElementById("pw-hash-" + id);
        if (!$ ("iniciar")) return;
        let controlador, manifiesto;
        let informe = [];
        $("informe").onclick = () => {
            const csv = v => `"${String(v).replace(/"/g, '""')}"`;
            const contenido = ["Ruta,Resultado", ...informe.map(a => [a.ruta,a.estado].map(csv).join(","))].join("\r\n");
            const u = URL.createObjectURL(new Blob(["\uFEFF",contenido],{type:"text/csv;charset=utf-8"}));
            const a = document.createElement("a"); a.href=u; a.download="PW-Hub-integridad.csv"; a.click(); setTimeout(()=>URL.revokeObjectURL(u),1000);
        };
        const urlRed = ruta => { const u = new URL(ruta, raiz); u.searchParams.set("pw-verificar", "1"); return u; };
        function validar(m) {
            if (m.esquema !== 1 || m.algoritmo !== "SHA-256" || !Array.isArray(m.archivos) || !m.archivos.length) throw Error("Manifiesto incompatible");
            const rutas = new Set();
            for (const a of m.archivos) {
                if (typeof a.ruta !== "string" || !/^(U[1-5]\/|Perfil\.md$|Comandos_Git\.md$)/.test(a.ruta) || a.ruta.split("/").some(p => !p || p === "." || p === ".." || p.includes("\\")) || rutas.has(a.ruta) || !Number.isSafeInteger(a.bytes) || a.bytes < 0 || !/^[a-f0-9]{64}$/.test(a.sha256)) throw Error("Entrada inválida");
                rutas.add(a.ruta);
            }
            return m;
        }
        async function obtener(url, signal) {
            const r = await fetch(url, {cache: "no-store", redirect: "error", signal: AbortSignal.any([signal, AbortSignal.timeout(30000)])});
            if (r.status !== 200) throw Error(`HTTP ${r.status}`);
            return r;
        }
        $("cancelar").onclick = () => controlador?.abort();
        $("exportar").onclick = () => {
            if (!manifiesto) return;
            const u = URL.createObjectURL(new Blob([JSON.stringify(manifiesto, null, 2)], {type:"application/json"}));
            const a = document.createElement("a"); a.href = u; a.download = "PW-Hub-preservacion.json"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
        };
        $("iniciar").onclick = async () => {
            if (controlador) return;
            if (!crypto.subtle) { $("estado").textContent = "SHA-256 requiere HTTPS o localhost."; return; }
            controlador = new AbortController(); const signal = controlador.signal;
            informe = []; $("informe").disabled = true; $("iniciar").disabled = true; $("cancelar").disabled = false; $("exportar").disabled = true; $("resultados").replaceChildren(); $("progreso").value = 0;
            let ok = 0, distintos = 0, inciertos = 0, hechos = 0;
            try {
                manifiesto = validar(await (await obtener(urlRed("hub/data/preservacion.json"), signal)).json());
                $("exportar").disabled = false; $("progreso").max = manifiesto.archivos.length;
                for (const a of manifiesto.archivos) {
                    if (signal.aborted) break;
                    let estado;
                    try {
                        if (a.bytes > limite) throw Error("Supera el límite de 64 MiB");
                        const r = await obtener(urlRed(a.ruta.split("/").map(encodeURIComponent).join("/")), signal);
                        const reader = r.body.getReader(); const chunks = []; let n = 0;
                        try { while (true) { const {done,value} = await reader.read(); if (done) break; n += value.length; if (n > limite) throw Error("Supera el límite de 64 MiB"); chunks.push(value); } } finally { await reader.cancel().catch(()=>{}); }
                        const bytes = new Uint8Array(n); let offset = 0; for (const c of chunks) { bytes.set(c,offset); offset += c.length; }
                        const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), b => b.toString(16).padStart(2,"0")).join("");
                        if (hash === a.sha256 && n === a.bytes) { ok++; estado = "Coincide"; } else { distintos++; estado = "No coincide"; }
                    } catch (e) { if (signal.aborted) break; inciertos++; estado = `Sin verificar: ${e.message}`; }
                    const li = document.createElement("li"); li.dataset.estado = estado === "Coincide" ? "ok" : estado === "No coincide" ? "distinto" : "incierto"; informe.push({ruta:a.ruta,estado}); li.textContent = `${estado} — ${a.ruta}`; $("resultados").append(li);
                    $("progreso").value = ++hechos; $("estado").textContent = `${hechos}/${manifiesto.archivos.length} · ${ok} coinciden · ${distintos} distintos · ${inciertos} sin verificar`;
                }
                if (signal.aborted) $("estado").textContent = `Cancelado: ${hechos}/${manifiesto.archivos.length} · ${ok} coinciden · ${distintos} distintos · ${inciertos} sin verificar`;
            } catch(e) { $("estado").textContent = signal.aborted ? "Cancelado" : `No se pudo leer el manifiesto: ${e.message}. Genera el manifiesto local antes de verificar.`; }
            finally { $("informe").disabled = !informe.length; controlador = null; $("iniciar").disabled = false; $("cancelar").disabled = true; }
        };
    });
})();
