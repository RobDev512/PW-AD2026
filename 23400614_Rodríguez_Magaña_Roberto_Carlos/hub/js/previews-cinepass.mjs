/* C3.1 — vistas previas de la entrega final. Las consultas documentales son locales. */
const VERCEL = 'https://cinepass-zeta.vercel.app/';
const REPO = 'https://github.com/RobDev512/CinePass';

function elemento(etiqueta, clase, texto) {
    const nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
}

export function tipoPreviewCinePass(href) {
    if (href === VERCEL) return 'vercel';
    if (href === REPO) return 'repositorio';
    return null;
}

// Vista pasiva de la aplicación real. No habilitamos formularios, popups ni navegación superior.
// Un iframe cross-origin no permite comprobar su contenido: el enlace a Vercel queda visible.
function prepararVercel(zona) {
    const marco = elemento('div', 'pw-cp-viewport');
    const frame = elemento('iframe', 'pw-cp-frame');
    frame.title = 'Vista previa de la aplicación CinePass en Vercel';
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    frame.referrerPolicy = 'no-referrer';
    frame.loading = 'lazy';
    frame.src = VERCEL;
    const ajustar = () => {
        if (marco.clientWidth) frame.style.transform = `scale(${marco.clientWidth / 1120})`;
    };
    zona.append(marco);
    marco.append(frame);
    if ('ResizeObserver' in window) new ResizeObserver(ajustar).observe(marco);
    else window.addEventListener('resize', ajustar);
    ajustar();
    const nota = elemento('span', 'pw-cp-preview-label', 'Vista en línea · abrir Vercel si no carga');
    zona.append(nota);
}

function prepararDocumento(zona, url, nombre) {
    const frame = elemento('iframe', 'pw-cp-doc-frame');
    frame.title = `Vista previa renderizada de ${nombre}`;
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('sandbox', 'allow-same-origin');
    frame.loading = 'lazy';
    frame.src = url;
    zona.append(frame, elemento('span', 'pw-cp-preview-label', 'Vista previa · consultar documento completo'));
}

function prepararRepositorio(zona) {
    const panel = elemento('div', 'pw-cp-repo');
    const cabecera = elemento('div', 'pw-cp-repo-cabecera');
    cabecera.append(elemento('span', 'pw-cp-repo-icono', '⌘'), elemento('strong', '', 'RobDev512 / CinePass'));
    const meta = elemento('div', 'pw-cp-repo-meta');
    meta.append(elemento('code', '', 'main'), elemento('small', '', 'v1.0.0 · árbol de referencia del 13 dic 2026'));
    const arbol = elemento('ul', 'pw-cp-repo-arbol');
    // Nombres comprobados en main de CinePass; no es una captura de GitHub.
    for (const [nombre, carpeta] of [['.github', true], ['docs', true], ['public', true], ['src', true], ['postman', true], ['tests', true], ['README.md', false], ['package.json', false], ['vercel.json', false]]) {
        const fila = elemento('li');
        const icono = elemento('span', carpeta ? 'pw-cp-carpeta' : 'pw-cp-archivo', carpeta ? '▰' : '≡');
        icono.setAttribute('aria-hidden', 'true');
        fila.append(icono, elemento('code', '', nombre));
        arbol.append(fila);
    }
    panel.append(cabecera, meta, arbol);
    zona.append(panel);
}

export function decorarPreviewsCinePass(raiz = document) {
    const grid = raiz.querySelector('#proyecto-final .pw-pf-enlaces');
    if (!grid) return 0;
    const permitidos = new Set(['vistas/cinepass-release.html', 'vistas/cinepass-arquitectura.html'].map(r => new URL(r, document.baseURI).href));
    let total = 0;
    for (const enlace of grid.querySelectorAll(':scope > a.pw-pf-enlace')) {
        const documento = enlace.dataset.pwCpDocumento;
        const tipo = permitidos.has(documento) ? 'documento' : tipoPreviewCinePass(enlace.href);
        if (!tipo) continue;
        const tarjeta = elemento('article', 'pw-cp-tarjeta');
        tarjeta.dataset.pwCpTipo = tipo;
        const zona = elemento('div', 'pw-cp-preview');
        const nombre = enlace.querySelector('strong')?.textContent || 'CinePass';
        if (tipo === 'repositorio') prepararRepositorio(zona);
        else if (tipo === 'documento') prepararDocumento(zona, documento, nombre);
        else prepararVercel(zona);
        if (tipo !== 'repositorio') {
            // La miniatura también abre el mismo destino que la tarjeta.
            const acceso = elemento('a', 'pw-cp-preview-hit');
            acceso.href = enlace.href;
            acceso.tabIndex = -1;
            acceso.setAttribute('aria-label', `Abrir ${nombre}`);
            if (enlace.target === '_blank') { acceso.target = '_blank'; acceso.rel = 'noopener noreferrer'; }
            zona.append(acceso);
        }
        enlace.before(tarjeta);
        tarjeta.append(zona, enlace);
        total++;
    }
    if (total) grid.classList.add('pw-cp-enlaces');
    return total;
}

export function instalarPreviewsCinePass() {
    const raiz = document.getElementById('contenedor-unidades');
    if (!raiz || raiz.dataset.pwCpInstalado) return;
    raiz.dataset.pwCpInstalado = '1';
    const estilo = document.createElement('link');
    estilo.rel = 'stylesheet';
    estilo.href = new URL('css/previews-cinepass.css', document.baseURI).href;
    estilo.addEventListener('load', () => {
        decorarPreviewsCinePass();
        // proyectos.js crea PF después de cargar el catálogo. Observamos solo
        // los hijos directos de Curso, no todo el DOM ni cada cambio de CSS.
        new MutationObserver(() => decorarPreviewsCinePass()).observe(raiz, {childList: true});
    }, {once: true});
    estilo.addEventListener('error', () => {
        delete raiz.dataset.pwCpInstalado;
        console.warn('PW Hub: no se cargaron los estilos de previews de CinePass.');
    }, {once: true});
    document.head.append(estilo);
}
