/* PW Hub v1.2.2 — C2: vistas previas del proyecto final.
   CinePass sigue siendo un proyecto independiente. No se ejecuta su backend. */
const BASE = 'https://robdev512.github.io/CinePass/';
const REPO = 'https://github.com/RobDev512/CinePass';
const VIDEO = `${REPO}/releases/download/demo-conceptual-v1/Funcionalidad.conceptual.-.CinePass.mp4`;
const RELEASE = `${REPO}/releases/tag/demo-conceptual-v1`;
const URLS = new Map([
    [BASE, 'inicio'],
    [`${BASE}index.html`, 'inicio'],
    [REPO, 'repositorio'],
    [`${BASE}roadmap.html`, 'roadmap'],
    [`${BASE}demo.html`, 'video']
]);

function elemento(etiqueta, clase, texto) {
    const nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
}

// Solo se admiten las cuatro direcciones conocidas; no se carga HTML arbitrario.
export function tipoPreviewCinePass(href) {
    return URLS.get(href) || null;
}

function prepararPagina(zona, url, nombre) {
    const marco = elemento('div', 'pw-cp-viewport');
    const aviso = elemento('p', 'pw-cp-carga', 'Vista previa del sitio · requiere conexión');
    zona.append(aviso, marco);
    const ancho = 1120;
    const alto = 630;
    const frame = elemento('iframe', 'pw-cp-frame');
    frame.title = `Vista previa de ${nombre}`;
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    // Son páginas propias y verificadas. Se permite su JS y fetch local,
    // pero no ventanas emergentes ni navegación del documento padre.
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    frame.referrerPolicy = 'no-referrer';
    frame.width = String(ancho);
    frame.height = String(alto);
    let iniciado = false;
    const ajustar = () => {
        if (marco.clientWidth > 0) frame.style.transform = `scale(${marco.clientWidth / ancho})`;
    };
    const cargar = () => {
        if (iniciado) return;
        iniciado = true;
        frame.addEventListener('load', () => {
            // Un load no prueba que el servidor haya permitido el iframe.
            // El enlace externo original permanece siempre disponible.
            aviso.hidden = true;
        });
        frame.src = url;
        marco.append(frame);
        ajustar();
    };
    if ('ResizeObserver' in window) {
        new ResizeObserver(ajustar).observe(marco);
    } else {
        frame.style.width = '100%';
        frame.style.height = '100%';
    }
    if ('IntersectionObserver' in window) {
        const observador = new IntersectionObserver(entradas => {
            if (entradas.some(entrada => entrada.isIntersecting)) {
                observador.disconnect();
                cargar();
            }
        }, {rootMargin: '160px'});
        observador.observe(zona);
    } else cargar();
}

function prepararRepositorio(zona) {
    const panel = elemento('div', 'pw-cp-repo');
    const cabecera = elemento('div', 'pw-cp-repo-cabecera');
    cabecera.append(elemento('span', 'pw-cp-repo-icono', '⌘'), elemento('strong', '', 'RobDev512 / CinePass'));
    const meta = elemento('div', 'pw-cp-repo-meta');
    meta.append(elemento('code', '', 'main'), elemento('small', '', 'Árbol de referencia · 26 nov 2026'));
    const arbol = elemento('ul', 'pw-cp-repo-arbol');
    // Nombres comprobados en main de CinePass; no es una captura de GitHub.
    for (const [nombre, carpeta] of [['.github', true], ['docs', true], ['public', true], ['src', true], ['README.md', false], ['package.json', false]]) {
        const fila = elemento('li');
        const icono = elemento('span', carpeta ? 'pw-cp-carpeta' : 'pw-cp-archivo', carpeta ? '▰' : '≡');
        icono.setAttribute('aria-hidden', 'true');
        fila.append(icono, elemento('code', '', nombre));
        arbol.append(fila);
    }
    panel.append(cabecera, meta, arbol);
    zona.append(panel);
}

function prepararVideo(zona) {
    const video = elemento('video', 'pw-cp-video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.setAttribute('aria-label', 'Video de demostración conceptual de CinePass');
    video.poster = `${BASE}img/logo-cinepass.svg`;
    const fuente = elemento('source');
    fuente.src = VIDEO;
    fuente.type = 'video/mp4';
    video.append(fuente, document.createTextNode('Tu navegador no admite video HTML5.'));
    const aviso = elemento('p', 'pw-cp-video-error', 'No se pudo reproducir el video. ');
    aviso.hidden = true;
    aviso.setAttribute('role', 'status');
    const respaldo = elemento('a', '', 'Abrir en GitHub Releases');
    respaldo.href = RELEASE;
    respaldo.target = '_blank';
    respaldo.rel = 'noopener noreferrer';
    aviso.append(respaldo);
    const error = () => { aviso.hidden = false; };
    video.addEventListener('error', error);
    fuente.addEventListener('error', error);
    video.addEventListener('playing', () => { aviso.hidden = true; });
    zona.append(video, aviso);
    // La reproducción no modifica el proyecto ni requiere backend.
    // Pausa cuando el video sale de la vista o se oculta Curso.
    if ('IntersectionObserver' in window) {
        const observador = new IntersectionObserver(entradas => {
            if (entradas.some(entrada => !entrada.isIntersecting)) video.pause();
        });
        observador.observe(video);
    }
}

export function decorarPreviewsCinePass(raiz = document) {
    const grid = raiz.querySelector('#proyecto-final .pw-pf-enlaces');
    if (!grid) return 0;
    let total = 0;
    for (const enlace of grid.querySelectorAll(':scope > a.pw-pf-enlace')) {
        const tipo = tipoPreviewCinePass(enlace.href);
        if (!tipo) continue;
        const tarjeta = elemento('article', 'pw-cp-tarjeta');
        tarjeta.dataset.pwCpTipo = tipo;
        const zona = elemento('div', 'pw-cp-preview');
        const nombre = enlace.querySelector('strong')?.textContent || 'CinePass';
        if (tipo === 'video') prepararVideo(zona);
        else if (tipo === 'repositorio') prepararRepositorio(zona);
        else prepararPagina(zona, enlace.href, nombre);
        // Mantener el enlace original y sus eventos; el video NO queda dentro de un <a>.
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
