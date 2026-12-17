/* Centro de configuración: mismos cinco paneles en todos los anchos. */
(() => {
    "use strict";
    const panel = document.getElementById("panel-personalizacion");
    const nav = panel?.querySelector(".pw-config-nav");
    const contenido = document.getElementById("pw-config-scroll");
    if (!nav || !contenido) return;
    const tabs = [...nav.querySelectorAll('[role="tab"]')];
    const secciones = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
    const general = tabs.findIndex(tab => tab.id === "pw-config-tab-general");
    if (general < 0 || secciones.some(s => !s)) return;
    const movil = matchMedia("(max-width: 680px)");

    function activar(indice, foco = true) {
        if (!tabs[indice]) return;
        if (typeof cerrarComboboxHub === "function") cerrarComboboxHub();
        if (foco || secciones.some((s, i) => i !== indice && s.contains(document.activeElement))) {
            tabs[indice].focus({preventScroll:true});
        }
        tabs.forEach((tab, i) => {
            tab.setAttribute("aria-selected", String(i === indice));
            tab.tabIndex = i === indice ? 0 : -1;
            secciones[i].hidden = i !== indice;
        });
        contenido.scrollTop = 0;
        if (panel.classList.contains("abierto")) tabs[indice].scrollIntoView({block:"nearest", inline:"nearest", behavior:"instant"});
    }
    // El ancho solo cambia la orientación; no se trasladan nodos ni se pierde el foco.
    function adaptar() {
        nav.setAttribute("aria-orientation", movil.matches ? "horizontal" : "vertical");
        // Si cambia la orientación, mantener visible la categoría seleccionada.
        if (panel.classList.contains("abierto")) requestAnimationFrame(() => {
            if (panel.classList.contains("abierto")) nav.querySelector('[aria-selected="true"]')?.scrollIntoView({block:"nearest", inline:"nearest", behavior:"instant"});
        });
    }
    adaptar();
    movil.addEventListener("change", adaptar);
    tabs.forEach((tab, i) => tab.addEventListener("click", () => activar(i)));
    nav.addEventListener("keydown", e => {
        const i = tabs.indexOf(e.target);
        if (i < 0) return;
        let sig;
        if (e.key === "Home") sig = 0;
        else if (e.key === "End") sig = tabs.length - 1;
        else if (e.key === (movil.matches ? "ArrowRight" : "ArrowDown")) sig = (i + 1) % tabs.length;
        else if (e.key === (movil.matches ? "ArrowLeft" : "ArrowUp")) sig = (i - 1 + tabs.length) % tabs.length;
        else return;
        e.preventDefault(); activar(sig);
    });
    // La apertura normal muestra General; los accesos a Acerca eligen su pestaña.
    window.PWHubCentroConfiguracion = {
        seleccionar(categoria = "general", foco = false) {
            const indice = tabs.findIndex(tab => tab.id === `pw-config-tab-${categoria}`);
            activar(indice < 0 ? general : indice, foco);
        }
    };
})();
