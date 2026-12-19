/* La instalación depende del navegador; no se inicia automáticamente. */
(() => {
    "use strict";
    let solicitud = null, ocupado = false, instaladoSesion = false, aviso = "";
    const modo = window.matchMedia("(display-mode: standalone)");
    const independiente = () => modo.matches || navigator.standalone === true;
    function mostrar() {
        const boton = document.getElementById("pw-pwa-instalar");
        const estado = document.getElementById("pw-pwa-estado");
        const ficha = document.getElementById("pw-pwa-modo");
        const activo = independiente();
        if (ficha) ficha.textContent = activo ? "Aplicación independiente" : "Navegador";
        if (!boton || !estado) return;
        const ocultar = activo || instaladoSesion;
        if (ocultar && document.activeElement === boton) estado.focus({preventScroll:true});
        boton.hidden = ocultar;
        boton.setAttribute("aria-disabled", String(ocupado));
        boton.textContent = solicitud || ocupado ? "Instalar aplicación" : "Cómo instalar";
        estado.textContent = activo ? "PW Hub está abierto como aplicación independiente." : instaladoSesion ? "El navegador confirmó la instalación en esta sesión." : ocupado ? "Completa o cancela la solicitud en el navegador." : aviso || (solicitud ? "Instalación disponible en este navegador." : "No hay una solicitud de instalación disponible. Consulta las opciones del navegador.");
    }
    window.addEventListener("beforeinstallprompt", evento => {
        evento.preventDefault();
        if (!independiente() && !instaladoSesion) { solicitud = evento; aviso = ""; mostrar(); }
    });
    window.addEventListener("appinstalled", () => {
        instaladoSesion = true; solicitud = null; aviso = ""; mostrar();
    });
    if (typeof modo.addEventListener === "function") modo.addEventListener("change", mostrar);
    else if (typeof modo.addListener === "function") modo.addListener(mostrar);
    let revision = 0;
    const VERSION_INSTALACION = "3.0.0";
    async function comprobarCopia() {
        const id = ++revision;
        const conexion = document.getElementById("pw-pwa-conexion");
        const copia = document.getElementById("pw-pwa-copia");
        const boton = document.getElementById("pw-pwa-comprobar");
        if (!conexion || !copia || !boton) return;
        conexion.textContent = navigator.onLine ? "Conexión indicada por el navegador: en línea." : "Sin conexión · puedes consultar recursos guardados.";
        const controlador = navigator.serviceWorker?.controller;
        if (!controlador) { copia.textContent = "Copia local no comprobada: todavía no hay controlador activo."; boton.disabled = false; return; }
        copia.textContent = "Comprobando copia local…"; boton.disabled = true;
        const info = await new Promise(resolve => {
            const canal = new MessageChannel();
            const terminar = dato => { clearTimeout(limite); canal.port1.close(); resolve(dato); };
            const limite = setTimeout(() => terminar(null), 2500);
            canal.port1.onmessage = e => terminar(e.data);
            try { controlador.postMessage({tipo:"ESTADO_INSTALACION_HUB"}, [canal.port2]); }
            catch { terminar(null); }
        });
        if (id !== revision) return;
        boton.disabled = false;
        if (controlador !== navigator.serviceWorker?.controller || !info || info.version !== VERSION_INSTALACION || !Number.isInteger(info.total) || !Number.isInteger(info.presentes) || info.total <= 0 || info.presentes < 0 || info.presentes > info.total) {
            copia.textContent = "Copia local no comprobada para esta versión. Consulta Diagnóstico."; return;
        }
        const completa = info.presentes === info.total;
        window.PWHubNotificaciones?.transicion("shell", completa ? "ok" : "incompleta", completa
            ? {clave:"shell:recuperada",categoria:"almacenamiento",titulo:"Copia de interfaz completa",detalle:`${info.presentes}/${info.total} entradas comprobadas.`}
            : {clave:"shell:incompleta",categoria:"almacenamiento",titulo:"Copia de interfaz incompleta",detalle:`${info.presentes}/${info.total} entradas comprobadas. Consulta Diagnóstico.`}, !completa);
        copia.textContent = info.presentes === info.total ? `Interfaz guardada · ${info.presentes}/${info.total} entradas de esta versión.` : `Copia incompleta · ${info.presentes}/${info.total} entradas. Consulta Diagnóstico.`;
    }
    function iniciar() {
        const boton = document.getElementById("pw-pwa-instalar");
        const ayuda = document.getElementById("pw-pwa-ayuda");
        if (!boton || !ayuda) return;
        boton.addEventListener("click", async () => {
            if (ocupado || independiente() || instaladoSesion) return;
            if (!solicitud) { ayuda.open = true; ayuda.querySelector("summary").focus(); return; }
            const evento = solicitud;
            solicitud = null; ocupado = true; aviso = ""; mostrar();
            try {
                const resultado = await evento.prompt();
                const decision = resultado && resultado.outcome ? resultado : await evento.userChoice;
                aviso = decision && decision.outcome === "accepted" ? "Solicitud aceptada. El navegador completará la instalación si corresponde." : "Solicitud cancelada. Puedes usar las opciones del navegador para intentarlo de nuevo.";
            } catch (error) {
                aviso = "No se pudo abrir la solicitud. Consulta las opciones del navegador.";
            } finally { ocupado = false; mostrar(); }
        });
        document.getElementById("pw-pwa-comprobar")?.addEventListener("click", comprobarCopia);
        document.getElementById("abrir-personalizacion")?.addEventListener("click", comprobarCopia);
        window.addEventListener("online", comprobarCopia);
        window.addEventListener("offline", comprobarCopia);
        navigator.serviceWorker?.addEventListener("controllerchange", comprobarCopia);
        mostrar(); comprobarCopia();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, {once:true});
    else iniciar();
})();
