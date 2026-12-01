/* PW Hub v1.2.2 | Laboratorio U5. No ejecuta Node ni envía solicitudes HTTP. */
import { identificarPracticaExpress, crearSimuladorExpress } from './simulador-express.mjs';

const HUB = new URL('../', import.meta.url);
const ALUMNO = new URL('../', HUB);
const VISOR = new URL('vistas/laboratorio-u5.html', HUB);
const VISOR_ANTERIOR = new URL('vistas/trabajo.html', HUB);
const PRACTICAS = {
    proyectoBase: { titulo: 'Práctica 1 - Primer servidor con Express', resumen: 'Parámetros de ruta y respuestas JSON con Node.js y Express.' },
    ApiPeliculas: { titulo: 'Práctica 2 - API REST de Películas', resumen: 'Operaciones CRUD sobre un arreglo en memoria.' }
};
const ARCHIVOS = ['index.js', 'package.json', 'package-lock.json'];
const POSTMAN = {
    "postman/PW/-peliculas.request.yaml": {
        "titulo": "GET /peliculas",
        "estado": "200 OK"
    },
    "postman/PW/-peliculas-id.request.yaml": {
        "titulo": "GET /peliculas/1",
        "estado": "200 OK"
    },
    "postman/PW/-peliculas-.request.yaml": {
        "titulo": "POST /peliculas",
        "estado": "201 Created"
    },
    "postman/PW/-peliculas-id-1.request.yaml": {
        "titulo": "PUT /peliculas/3",
        "estado": "200 OK"
    },
    "postman/PW/-peliculas-id-2.request.yaml": {
        "titulo": "DELETE /peliculas/3",
        "estado": "200 OK"
    },
    "postman/PW/.resources/definition.yaml": {
        "titulo": "Definición de la colección PW",
        "estado": ""
    }
};
const archivosPractica = practica => practica === 'ApiPeliculas' ? [...ARCHIVOS, ...Object.keys(POSTMAN)] : ARCHIVOS;
const tipoArchivo = archivo => archivo.endsWith('.yaml') ? 'yaml' : archivo === 'index.js' ? 'js' : 'json';
const ESTADOS = { 200: 'OK', 201: 'Created', 404: 'Not Found' };
const CAMPOS = [ ['nombre','Nombre'], ['director','Director'], ['duracion','Duración (min)',true], ['imagen','URL de imagen'], ['año','Año',true], ['calificacion','Calificación',true] ];
const RUTAS = {
    proyectoBase: [
        ['GET','/','Estado del servidor.'],
        ['GET','/saludo/:nombre','Express obtiene nombre desde req.params y concatena el saludo.'],
        ['GET','/sumar/:a/:b','El código usa parseInt en ambos parámetros. Una entrada no numérica produce NaN, que JSON representa como null; el estado sigue siendo 200.']
    ],
    ApiPeliculas: [
        ['GET','/','Mensaje de bienvenida.'], ['GET','/peliculas','Devuelve el arreglo completo.'],
        ['GET','/peliculas/:id','Busca el ID con parseInt; devuelve la película o un 404.'],
        ['POST','/peliculas','Añade una película con el siguiente ID. El código no valida los campos.'],
        ['PUT','/peliculas/:id','Reemplaza los seis campos con req.body; los omitidos quedan undefined y no aparecen en JSON.'],
        ['DELETE','/peliculas/:id','Elimina la película del arreglo o devuelve 404 si no existe.']
    ]
};
const json = dato => JSON.stringify(dato, null, 2);
function elemento(tag, clase, texto) {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
}
function boton(texto, accion, clase = '') {
    const el = elemento('button', clase, texto); el.type = 'button';
    el.addEventListener('click', accion); return el;
}
function rutaArchivo(practica, archivo) { return new URL(`U5/${practica}/${archivo}`, ALUMNO); }
// Solo rutas locales, explícitas, de las dos prácticas (no código arbitrario).
export function obtenerDestinoU5(ruta) {
    try {
        const url = new URL(ruta, HUB);
        if (url.origin !== ALUMNO.origin || !url.pathname.startsWith(ALUMNO.pathname)) return null;
        const local = decodeURIComponent(url.pathname.slice(ALUMNO.pathname.length));
        const m = /^U5\/(proyectoBase|ApiPeliculas)\/(.+)$/.exec(local);
        if (!m || !identificarPracticaExpress(`U5/${m[1]}/index.js`) || !archivosPractica(m[1]).includes(m[2])) return null;
        return { practica: m[1], archivo: m[2] };
    } catch { return null; }
}
function destinoDesdeVisor(href) {
    try {
        const url = new URL(href, HUB);
        if (url.origin !== HUB.origin || ![VISOR.pathname, VISOR_ANTERIOR.pathname].includes(url.pathname)) return null;
        const archivo = url.searchParams.get('archivo');
        return archivo ? obtenerDestinoU5(archivo) : null;
    } catch { return null; }
}
function urlVisor(destino) {
    const url = new URL(VISOR);
    url.search = new URLSearchParams({archivo: rutaArchivo(destino.practica, destino.archivo).href, tipo: tipoArchivo(destino.archivo), titulo: PRACTICAS[destino.practica].titulo});
    return url.href;
}
function cargarEstilos() {
    if (document.querySelector('link[data-pw-u5-estilos]')) return;
    const link = elemento('link'); link.rel = 'stylesheet'; link.href = new URL('css/laboratorio-u5.css', HUB).href;
    link.dataset.pwU5Estilos = ''; document.head.append(link);
}

export function montarLaboratorioU5(contenedor, destino, opciones = {}) {
    if (!destino || !PRACTICAS[destino.practica] || !archivosPractica(destino.practica).includes(destino.archivo)) return;
    const { practica } = destino;
    const motor = crearSimuladorExpress(practica);
    let archivo = destino.archivo, modo = archivo === 'index.js' ? 'demo' : 'codigo', tokenFuente = 0;
    const fuentes = new Map();
    const root = elemento('div', 'pw-u5-workspace');
    root.innerHTML = `<aside class="pw-u5-files" aria-label="Archivos del proyecto"><div class="pw-u5-eyebrow">Proyecto U5</div><strong class="pw-u5-folder"></strong><p class="pw-u5-inventario"></p><nav class="pw-u5-filelist" aria-label="Recursos"></nav></aside>
    <section class="pw-u5-main"><header class="pw-u5-toolbar"><div><span class="pw-u5-eyebrow">Recurso actual</span><strong class="pw-u5-filename"></strong><code class="pw-u5-filepath"></code></div><div class="pw-u5-modes" role="group" aria-label="Modo de visualización"></div></header><div class="pw-u5-surface"></div></section>`;
    const q = s => root.querySelector(s);
    q('.pw-u5-folder').textContent = practica;
    q('.pw-u5-inventario').textContent = `${archivosPractica(practica).length} archivos originales`;
    const files = q('.pw-u5-filelist'), modos = q('.pw-u5-modes'), superficie = q('.pw-u5-surface');
    const demo = crearDemo(motor, practica);
    const original = elemento('a','pw-u5-original','Abrir archivo original'); original.target = '_blank'; original.rel = 'noopener';
    root.querySelector('.pw-u5-files').append(original);
    for (const nombre of archivosPractica(practica)) {
        const b = boton(POSTMAN[nombre]?.titulo || nombre, () => { archivo = nombre; modo = nombre === 'index.js' ? 'demo' : 'codigo'; mostrar(); }, 'pw-u5-file');
        b.dataset.archivo = nombre; b.title = nombre; files.append(b);
    }
    contenedor.replaceChildren(root);
    function mostrar() {
        tokenFuente++;
        q('.pw-u5-filename').textContent = archivo;
        q('.pw-u5-filepath').textContent = `U5/${practica}/${archivo}`;
        original.href = archivo === 'postman/PW/.resources/definition.yaml' ? 'https://github.com/RobDev512/PW-AD2026/blob/main/23400614_Rodr%C3%ADguez_Maga%C3%B1a_Roberto_Carlos/U5/ApiPeliculas/'+archivo : rutaArchivo(practica, archivo).href;
        for (const b of files.children) b.setAttribute('aria-pressed', String(b.dataset.archivo === archivo));
        modos.replaceChildren();
        if (archivo === 'index.js') {
            for (const [id, etiqueta] of [['demo','Simulación local'], ['codigo','Código original']]) {
                const b = boton(etiqueta, () => { modo = id; mostrar(); }, 'pw-u5-mode');
                b.setAttribute('aria-pressed', String(modo === id)); modos.append(b);
            }
        } else modos.append(elemento('span','pw-u5-eyebrow','Código original'));
        opciones.alSeleccionar?.({ practica, archivo });
        if (modo === 'demo' && archivo === 'index.js') superficie.replaceChildren(demo);
        else mostrarFuente(tokenFuente, archivo);
    }
    async function mostrarFuente(token, nombre) {
        const pre = elemento('pre','pw-u5-source','Cargando archivo original…');
        pre.tabIndex = 0;
        const info = POSTMAN[nombre];
        if (info) {
            const tarjeta = elemento('section','pw-u5-card');
            tarjeta.append(elemento('h3','',`Postman · ${info.titulo}`), elemento('p','pw-u5-caption',info.estado ? `Prueba local reportada: ${info.estado}. El YAML conserva la solicitud, no el registro de ejecución.` : 'Archivo de definición de la colección PW.'));
            if (info.estado) tarjeta.append(elemento('p','pw-u5-caption','Las peticiones apuntan a localhost:3000. PUT y DELETE con ID 3 requieren crear primero esa película.'));
            tarjeta.append(pre); superficie.replaceChildren(tarjeta);
        } else superficie.replaceChildren(pre);
        try {
            if (!fuentes.has(nombre)) {
                let r = await fetch(rutaArchivo(practica, nombre));
                if (!r.ok && nombre === 'postman/PW/.resources/definition.yaml') {
                    r = await fetch('https://raw.githubusercontent.com/RobDev512/PW-AD2026/main/23400614_Rodr%C3%ADguez_Maga%C3%B1a_Roberto_Carlos/U5/ApiPeliculas/'+nombre);
                }
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                fuentes.set(nombre, await r.text());
            }
            if (token === tokenFuente && pre.isConnected) pre.textContent = fuentes.get(nombre);
        } catch { if (token === tokenFuente && pre.isConnected) pre.textContent = 'No se pudo cargar el archivo original. Comprueba la conexión o abre el archivo desde su enlace.'; }
    }
    mostrar();
}

function crearDemo(motor, practica) {
    const esAPI = practica === 'ApiPeliculas';
    const rutas = RUTAS[practica];
    const demo = elemento('div','pw-u5-demo');
    demo.innerHTML = `<div class="pw-u5-intro"><span class="pw-u5-tag">SIMULACIÓN LOCAL · EXPRESS</span><h2></h2><p></p><p class="pw-u5-note">GitHub Pages es estático. Esta demostración reproduce las respuestas del ejercicio en JavaScript; no ejecuta Node.js ni contacta un servidor real. Los datos son temporales.</p></div>
    <div class="pw-u5-grid"><section class="pw-u5-card"><h3>Solicitud</h3><form class="pw-u5-form"><label class="pw-u5-label">Método y endpoint<select class="pw-u5-endpoint"></select></label><div class="pw-u5-params"></div><div class="pw-u5-fields"></div><p class="pw-u5-explain"></p><div class="pw-u5-request" aria-live="polite"><strong class="pw-u5-method"></strong><code class="pw-u5-url"></code></div><div class="pw-u5-body" hidden><h4>Cuerpo JSON</h4><pre class="pw-u5-json pw-u5-body-json"></pre></div><p class="pw-u5-error" role="alert" hidden></p><button type="submit" class="pw-u5-primary">Enviar solicitud simulada</button></form></section>
    <section class="pw-u5-card"><div class="pw-u5-row"><h3>Respuesta</h3><span class="pw-u5-status" aria-live="polite">Sin solicitud</span></div><p class="pw-u5-caption">Respuesta JSON simulada</p><pre class="pw-u5-json pw-u5-result" tabindex="0" aria-live="polite">Envía una solicitud para ver el resultado.</pre></section></div>
    <section class="pw-u5-card pw-u5-collection" hidden><div class="pw-u5-row"><h3>Películas en memoria</h3><span class="pw-u5-count"></span><button type="button" class="pw-u5-reset">Restaurar datos iniciales</button></div><div class="pw-u5-movies"></div></section>
    <section class="pw-u5-card"><div class="pw-u5-row"><h3>Historial de solicitudes</h3><button type="button" class="pw-u5-clear">Limpiar historial</button></div><p class="pw-u5-caption">Selecciona una entrada para consultar su respuesta original.</p><ol class="pw-u5-history"></ol></section>`;
    const q = s => demo.querySelector(s);
    q('h2').textContent = PRACTICAS[practica].titulo;
    q('.pw-u5-intro > p').textContent = PRACTICAS[practica].resumen;
    const endpoint = q('.pw-u5-endpoint'), form = q('form'), params = q('.pw-u5-params'), fields = q('.pw-u5-fields'), error = q('.pw-u5-error');
    const historial = q('.pw-u5-history'); let secuencia = 0;
    rutas.forEach(([m,r],i) => { const op = elemento('option','',`${m} ${r}`); op.value = i; endpoint.append(op); });
    if (esAPI) endpoint.value = '1';
    function rutaActual() { return rutas[Number(endpoint.value)]; }
    function entrada(grupo, clave, etiqueta, ejemplo, numerico = false) {
        const label = elemento('label','pw-u5-label',etiqueta); const input = elemento('input'); input.name = clave; input.type = 'text';
        if (numerico) input.inputMode = 'decimal'; input.placeholder = ejemplo || ''; input.autocomplete = 'off';
        label.append(input); grupo.append(label); return input;
    }
    function errorUI(mensaje = '') { error.textContent = mensaje; error.hidden = !mensaje; }
    function construirFormulario() {
        const [metodo,ruta,explicacion] = rutaActual(); params.replaceChildren(); fields.replaceChildren(); errorUI();
        if (ruta.includes(':nombre')) entrada(params,'nombreRuta','Nombre','Robert').value = 'Robert';
        if (ruta.includes(':a')) { entrada(params,'a','Valor a','12').value = '12'; entrada(params,'b','Valor b','8').value = '8'; }
        if (ruta.includes(':id')) {
            const id = entrada(params,'id','ID de película (existente o no)','1'); id.value = String(motor.obtenerPeliculas()[0]?.id ?? 1);
            const selector = elemento('select'); const etiqueta = elemento('label','pw-u5-label','Elegir película existente');
            const vacio = elemento('option','','Seleccionar ID…'); vacio.value = ''; selector.append(vacio);
            for (const p of motor.obtenerPeliculas()) { const op = elemento('option','',`${p.id} · ${p.nombre ?? '(sin nombre)'}`); op.value = String(p.id); selector.append(op); }
            selector.addEventListener('change', () => { if (!selector.value) return; id.value = selector.value; if (metodo === 'PUT') cargarPelicula(); actualizarSolicitud(); }); etiqueta.append(selector); params.append(etiqueta);
        }
        if (metodo === 'POST' || metodo === 'PUT') {
            for (const [clave,etiqueta,numero] of CAMPOS) entrada(fields,clave,etiqueta,numero ? 'Número' : 'Opcional',numero);
            const nota = elemento('p','pw-u5-caption','Los campos vacíos se omiten del JSON. La interfaz solo comprueba que los campos numéricos no vacíos sean números finitos; el servidor original no valida estos campos.'); fields.append(nota);
            if (metodo === 'PUT') { fields.append(boton('Cargar valores del ID', () => { cargarPelicula(); actualizarSolicitud(); })); cargarPelicula(); }
        }
        q('.pw-u5-explain').textContent = explicacion;
        actualizarSolicitud();
    }
    function cargarPelicula() {
        const p = motor.obtenerPeliculas().find(x => x.id === parseInt(form.elements.namedItem('id')?.value));
        for (const [clave] of CAMPOS) { const input = form.elements.namedItem(clave); if (input) input.value = p?.[clave] ?? ''; }
    }
    function solicitud() {
        const [metodo,ruta] = rutaActual(), parametros = {}, cuerpo = {};
        for (const clave of ['nombre','a','b','id']) if (ruta.includes(`:${clave}`)) {
            const input = form.elements.namedItem(clave === 'nombre' ? 'nombreRuta' : clave); parametros[clave] = input?.value ?? '';
        }
        let errorNumero = '';
        if (['POST','PUT'].includes(metodo)) for (const [clave,etiqueta,numerico] of CAMPOS) {
            const valor = form.elements.namedItem(clave)?.value ?? '';
            if (valor === '' || (numerico && valor.trim() === '')) continue;
            if (numerico && !Number.isFinite(Number(valor))) { errorNumero = `${etiqueta}: introduce un número finito o deja el campo vacío.`; continue; }
            cuerpo[clave] = numerico ? Number(valor) : valor;
        }
        const path = ruta.replace(/:(\w+)/g, (_,k) => parametros[k] === '' ? `:${k}` : encodeURIComponent(parametros[k]));
        const falta = Object.values(parametros).some(x => x === '');
        return { metodo,ruta,parametros,cuerpo,path,errorNumero,falta };
    }
    function actualizarSolicitud() {
        const s = solicitud(); q('.pw-u5-method').textContent = s.metodo; q('.pw-u5-method').dataset.metodo = s.metodo;
        q('.pw-u5-url').textContent = `http://localhost:3000${s.path}`;
        q('.pw-u5-body').hidden = !['POST','PUT'].includes(s.metodo);
        q('.pw-u5-body-json').textContent = json(s.cuerpo);
        errorUI(s.errorNumero);
    }
    function mostrarRespuesta(r) {
        const estado = q('.pw-u5-status'); estado.textContent = `${r.status} ${ESTADOS[r.status] || ''}`; estado.dataset.estado = r.status;
        q('.pw-u5-result').textContent = json(r.json);
    }
    function agregarHistorial(s,r) {
        const li = elemento('li'); const b = boton(`${++secuencia}. ${s.metodo} ${s.path} · ${r.status}`, () => mostrarRespuesta(r), 'pw-u5-history-button');
        li.append(b); historial.prepend(li); while (historial.children.length > 30) historial.lastElementChild.remove();
    }
    function renderColeccion() {
        if (!esAPI) return;
        const lista = motor.obtenerPeliculas(); q('.pw-u5-collection').hidden = false; q('.pw-u5-count').textContent = `${lista.length} registros`;
        const movies = q('.pw-u5-movies'); movies.replaceChildren();
        if (!lista.length) movies.append(elemento('p','pw-u5-caption','No quedan películas. Puedes crear una o restaurar los datos.'));
        for (const p of lista) {
            const item = elemento('article','pw-u5-movie'); item.append(elemento('span','pw-u5-eyebrow',`ID ${p.id}`), elemento('strong','',p.nombre ?? '(sin nombre)'), elemento('p','pw-u5-caption',`${p.director ?? 'Sin director'} · ${p.año ?? '—'} · ${p.duracion ?? '—'} min · ${p.calificacion ?? '—'}/10`)); movies.append(item);
        }
    }
    endpoint.addEventListener('change', construirFormulario);
    form.addEventListener('input', actualizarSolicitud);
    form.addEventListener('submit', e => {
        e.preventDefault(); const s = solicitud();
        if (s.errorNumero || s.falta) { errorUI(s.errorNumero || 'Completa los parámetros de la ruta. No se envió ninguna solicitud simulada.'); return; }
        if (s.metodo === 'DELETE' && !confirm(`¿Eliminar la película con ID ${s.parametros.id} de la simulación?`)) return;
        errorUI(); const r = motor.ejecutar(s.metodo,s.ruta,s.parametros,s.cuerpo); mostrarRespuesta(r); agregarHistorial(s,r); renderColeccion();
        // Actualizar los IDs disponibles, conservando el formulario y la última respuesta.
        const select = params.querySelector('select'); if (select) {
            select.replaceChildren(); const op = elemento('option','','Seleccionar ID…'); op.value = ''; select.append(op);
            for (const p of motor.obtenerPeliculas()) { const o = elemento('option','',`${p.id} · ${p.nombre ?? '(sin nombre)'}`); o.value = String(p.id); select.append(o); }
        }
    });
    q('.pw-u5-clear').addEventListener('click', () => { historial.replaceChildren(); secuencia = 0; });
    q('.pw-u5-reset').addEventListener('click', () => {
        motor.restaurar(); historial.replaceChildren(); secuencia = 0; q('.pw-u5-status').textContent = 'Sin solicitud'; delete q('.pw-u5-status').dataset.estado;
        q('.pw-u5-result').textContent = 'Datos iniciales restaurados. Envía una solicitud para ver el resultado.'; endpoint.value = '1'; construirFormulario(); renderColeccion();
    });
    construirFormulario(); renderColeccion(); return demo;
}

export function instalarLaboratorioHub() {
    if (window.PWHubU5) return;
    cargarEstilos();
    const original = window.mostrarVistaPreviaTrabajoHub;
    const visor = document.getElementById('trabajos-visor');
    const contenido = document.getElementById('trabajos-visor-contenido');
    function abrir(destino, trabajo = {}) {
        if (!visor || !contenido || typeof activarVisorModal !== 'function') { window.location.href = urlVisor(destino); return; }
        // Utiliza el cierre, fondo, foco y navegación ya existentes del Hub.
        if (typeof ultimoElementoFocoVisor !== 'undefined') ultimoElementoFocoVisor = document.activeElement;
        if (typeof trabajoActualVisor !== 'undefined') trabajoActualVisor = trabajo;
        if (typeof tokenRenderVisor !== 'undefined') tokenRenderVisor++;
        visor.hidden = false; visor.classList.add('pw-proyecto-modal-activo','pw-u5-modal');
        document.getElementById('trabajos-visor-meta').textContent = 'U5 · Proyecto por carpeta · Express';
        document.getElementById('trabajos-visor-titulo').textContent = PRACTICAS[destino.practica].titulo;
        const enlace = document.getElementById('trabajos-visor-abrir'); enlace.textContent = 'Abrir trabajo'; enlace.target = '_self'; enlace.removeAttribute('rel');
        montarLaboratorioU5(contenido,destino,{alSeleccionar: d => { enlace.href = urlVisor(d); }});
        activarVisorModal();
    }
    window.mostrarVistaPreviaTrabajoHub = function(trabajo) {
        const d = trabajo?.ruta && obtenerDestinoU5(trabajo.ruta);
        if (d) return abrir(d,trabajo);
        visor?.classList.remove('pw-u5-modal'); return original?.(trabajo);
    };
    // Captura solo las dos prácticas antes del manejador de proyectos por carpeta.
    window.addEventListener('click', e => {
        const boton = e.target instanceof Element && e.target.closest('[data-unidad-vista-previa],[data-trabajo-preview]');
        if (!boton) return;
        const tarjeta = boton.closest('.unidad-trabajo,.trabajo-explorador');
        const enlace = tarjeta?.querySelector('[data-unidad-abrir-trabajo],[data-trabajo-abrir]');
        const d = enlace && destinoDesdeVisor(enlace.href);
        if (!d) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (window.PWHubSync?.marcarVisto) window.PWHubSync.marcarVisto(`../U5/${d.practica}/${d.archivo}`);
        abrir(d,{ruta:`../U5/${d.practica}/${d.archivo}`,unidad:5,tipo:'js',nombre:PRACTICAS[d.practica].titulo});
    },true);
    function actualizarEnlaces() {
        for (const enlace of document.querySelectorAll('a[href*="trabajo.html?"]')) {
            const d = destinoDesdeVisor(enlace.href); if (d) enlace.href = urlVisor(d);
        }
        for (const tarjeta of document.querySelectorAll('#unidad5 .unidad-trabajo')) {
            const enlace = tarjeta.querySelector('[data-unidad-abrir-trabajo]'); const d = enlace && destinoDesdeVisor(enlace.href);
            const preview = tarjeta.querySelector('.unidad-trabajo-preview');
            if (!d || !preview || preview.dataset.pwU5Mini) continue;
            preview.dataset.pwU5Mini = '1'; const mini = elemento('div','pw-u5-mini');
            mini.append(elemento('span','pw-u5-tag','EXPRESS · SIMULACIÓN'), elemento('strong','',d.practica === 'ApiPeliculas' ? 'GET · POST · PUT · DELETE' : 'GET / · /saludo · /sumar'), elemento('code','', 'HTTP → JSON')); preview.replaceChildren(mini);
        }
    }
    actualizarEnlaces(); let pendiente = false;
    new MutationObserver(() => { if (pendiente) return; pendiente = true; queueMicrotask(() => { pendiente = false; actualizarEnlaces(); }); }).observe(document.body,{childList:true,subtree:true});
    if (visor) new MutationObserver(() => { if (visor.hidden && visor.classList.contains('pw-u5-modal')) visor.classList.remove('pw-u5-modal','pw-proyecto-modal-activo'); }).observe(visor,{attributes:true,attributeFilter:['hidden']});
    window.PWHubU5 = { abrir, version: '1.2.2' };
}

export function iniciarVistaU5() {
    const destino = destinoDesdeVisor(location.href), host = document.getElementById('pw-u5-host');
    if (!host) return;
    if (!destino) { host.textContent = 'La ruta no corresponde a una práctica U5 compatible. Regresa al Hub.'; return; }
    document.title = `${PRACTICAS[destino.practica].titulo} - PW Hub`;
    document.getElementById('pw-u5-page-title').textContent = PRACTICAS[destino.practica].titulo;
    montarLaboratorioU5(host,destino,{alSeleccionar: d => { if (location.href !== urlVisor(d)) history.replaceState(null,'',urlVisor(d)); }});
}
