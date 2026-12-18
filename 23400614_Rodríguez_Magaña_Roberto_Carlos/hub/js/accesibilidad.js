/* PW Hub · fundamentos de accesibilidad y navegación por teclado. */
(() => {
    "use strict";
    const $ = id => document.getElementById(id);
    const panel = $("panel-personalizacion");
    const selector = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]';
    const visibles = raiz => [...(raiz?.querySelectorAll(selector) || [])].filter(e =>
        e.tabIndex >= 0 && !e.disabled && !e.matches(':disabled') && !e.closest('[hidden], [inert], [aria-hidden="true"]') && e.getClientRects().length && getComputedStyle(e).visibility === 'visible');
    const bloqueados = new Set();
    let configuracion = false;
    let observador;
    const movimientoReducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.movimiento === 'ninguno';
    function esVisible(elemento) {
        return !!elemento?.getClientRects().length && !elemento.closest('[hidden], [inert], [aria-hidden="true"], .hub-vista-oculta, .seccion-oculta-config') && getComputedStyle(elemento).visibility === 'visible';
    }
    function destinoContenido(destino) {
        const main = $('pw-contenido-principal');
        const seccion = destino === 'inicio' ? main?.querySelector('.seccion-resumen') : $(destino);
        const encabezado = seccion && main?.contains(seccion) && esVisible(seccion) ?
            [...seccion.querySelectorAll('h1,h2,h3')].find(esVisible) : null;
        return encabezado || [...(main?.querySelectorAll('h1,h2,h3') || [])].find(esVisible) || main;
    }
    function enfocarContenido(destino) {
        const objetivo = destinoContenido(destino);
        if (!esVisible(objetivo)) return false;
        if (!objetivo.hasAttribute('tabindex')) objetivo.tabIndex = -1;
        objetivo.focus({preventScroll:true});
        // En escritorio, la cabecera pegajosa no debe ocultar el título enfocado.
        const nav = document.querySelector('.navegacion-hub');
        const margen = nav && getComputedStyle(nav).position === 'sticky' ? Math.ceil(nav.getBoundingClientRect().height) + 20 : 20;
        objetivo.style.setProperty('--pw-foco-margen', `${margen}px`);
        objetivo.scrollIntoView({behavior:'instant', block:'start', inline:'nearest'});
        return document.activeElement === objetivo;
    }
    function enfocarDestino(destino) {
        requestAnimationFrame(() => {
            if (document.body.dataset.hubDestino === destino) enfocarContenido(destino);
        });
    }
    function bloquearFondo() {
        if (!configuracion) return;
        for (const el of document.body.children) {
            // El selector personalizado y el aviso de actualización se dibujan fuera del panel.
            if (el === panel || el.matches('#personalizacion-capa, #pw-upd-aviso, #pw-upd-respuesta, .pwhub-combobox-popover, .pw-notif-toasts, script, style, svg')) continue;
            if (!el.inert) { el.inert = true; bloqueados.add(el); }
        }
    }
    function abrirConfiguracion() {
        if (!panel || configuracion) return;
        configuracion = true;
        bloquearFondo();
        observador = new MutationObserver(bloquearFondo);
        observador.observe(document.body, {childList:true});
        const enfocar = () => {
            if (configuracion && !panel.contains(document.activeElement) && !avisoActivo()?.contains(document.activeElement) && !document.activeElement?.closest(".pw-notif-toasts")) $('cerrar-personalizacion')?.focus({preventScroll:true});
        };
        requestAnimationFrame(enfocar);
        setTimeout(enfocar, 340);
    }
    function cerrarConfiguracion() {
        configuracion = false;
        observador?.disconnect();
        if (typeof cerrarComboboxHub === 'function') cerrarComboboxHub();
        for (const el of bloqueados) el.inert = false;
        bloqueados.clear();
    }
    function avisoActivo() { const aviso = $('pw-upd-aviso'); return aviso && !aviso.hidden ? aviso : null; }
    function comboActivo() { return typeof COMBOBOX_HUB !== 'undefined' && COMBOBOX_HUB.abierto; }
    document.addEventListener('keydown', e => {
        if (!configuracion) return;
        const combo = comboActivo();
        if (e.key === 'Escape' && combo) {
            e.preventDefault(); e.stopImmediatePropagation(); cerrarComboboxHub(true); return;
        }
        if (e.key !== 'Tab') return;
        // Tab cierra la lista emergente y continúa desde su control, no desde el final del documento.
        if (combo) cerrarComboboxHub(true);
        const items = [...visibles(panel), ...visibles(avisoActivo()), ...visibles(document.querySelector(".pw-notif-toasts"))];
        if (!items.length) return;
        e.preventDefault();
        const actual = items.indexOf(document.activeElement);
        const i = actual < 0 ? (e.shiftKey ? items.length - 1 : 0) : (actual + (e.shiftKey ? -1 : 1) + items.length) % items.length;
        items[i].focus();
    }, true);
    document.addEventListener('focusin', e => {
        if (!configuracion || panel.contains(e.target) || avisoActivo()?.contains(e.target) || e.target.closest('.pwhub-combobox-popover, .pw-notif-toasts')) return;
        (visibles(panel)[0] || panel).focus();
    });
    // El enlace es el primer control del DOM. Fuera de los diálogos dejamos
    // Tab y Shift+Tab al navegador: no se fuerza el foco al cargar/recargar.
    $('pw-saltar-contenido')?.addEventListener('click', e => {
        e.preventDefault();
        enfocarContenido(document.body.dataset.hubDestino || 'inicio');
    });
    window.PWHubAccesibilidad = { movimientoReducido, enfocarDestino, abrirConfiguracion, cerrarConfiguracion };
})();
