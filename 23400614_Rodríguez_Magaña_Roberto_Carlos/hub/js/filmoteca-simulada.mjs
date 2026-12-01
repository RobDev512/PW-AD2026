/* Adaptador del Hub: ejecuta el frontend original con transporte HTTP simulado. */
import { crearSimuladorExpress } from './simulador-express.mjs';

const PUBLIC = new URL('../../U5/ApiPeliculas/public/', import.meta.url);
const PORTADAS = new Map(['interestelar.jpg', 'inception.jpg'].map(nombre =>
    [`/img/${nombre}`, new URL(`img/${nombre}`, PUBLIC).href]));
const PORTADAS_INV = new Map([...PORTADAS].map(([ruta, url]) => [url, ruta]));
const respuestaJSON = (status, json) => new Response(JSON.stringify(json), {
    status, headers: { 'Content-Type': 'application/json' }
});
function adaptarImagen(objeto) {
    if (!objeto || typeof objeto !== 'object') return objeto;
    if (Array.isArray(objeto)) return objeto.map(adaptarImagen);
    const copia = { ...objeto };
    if (Object.hasOwn(copia, 'imagen')) copia.imagen = PORTADAS.get(copia.imagen) ?? copia.imagen;
    if (Object.hasOwn(copia, 'datos')) copia.datos = adaptarImagen(copia.datos);
    return copia;
}
// No existe fallback a fetch real. Solo se aceptan las rutas de películas.
export function crearTransporteFilmoteca(motor = crearSimuladorExpress('ApiPeliculas')) {
    return async function fetchSimulado(input, init = {}) {
        const ruta = typeof input === 'string' ? input : null;
        const match = ruta?.match(/^\/peliculas(?:\/([^/?#]+))?$/);
        if (!match) return respuestaJSON(404, { mensaje: 'Ruta no incluida en la simulación' });
        const metodo = String(init.method || 'GET').toUpperCase();
        const tieneId = match[1] !== undefined;
        if (!(tieneId ? ['GET', 'PUT', 'DELETE'] : ['GET', 'POST']).includes(metodo)) {
            return respuestaJSON(405, { mensaje: 'Método no incluido en la simulación' });
        }
        let cuerpo = {};
        try {
            if (['POST', 'PUT'].includes(metodo)) {
                cuerpo = JSON.parse(init.body);
                if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) throw new Error();
                if (PORTADAS_INV.has(cuerpo.imagen)) cuerpo.imagen = PORTADAS_INV.get(cuerpo.imagen);
            }
            const parametros = tieneId ? { id: decodeURIComponent(match[1]) } : {};
            const r = motor.ejecutar(metodo, tieneId ? '/peliculas/:id' : '/peliculas', parametros, cuerpo);
            return respuestaJSON(r.status, adaptarImagen(r.json));
        } catch {
            return respuestaJSON(400, { mensaje: 'Solicitud simulada no válida' });
        }
    };
}

async function iniciarFilmoteca() {
    const host = document.getElementById('pw-filmoteca-contenido');
    if (!host) return;
    document.getElementById('pw-filmoteca-reset').addEventListener('click', () => location.reload());
    try {
        // La única lectura de red del adaptador es el HTML fuente local; el JS se carga como recurso estático.
        const r = await fetch(new URL('catalogo.html', PUBLIC));
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const original = new DOMParser().parseFromString(await r.text(), 'text/html');
        if (!original.querySelector('#formulario') || !original.querySelector('#catalogo')) throw new Error('HTML inesperado');
        const nodos = ['header', 'main', 'footer'].map(selector => {
            const nodo = original.body.querySelector(selector);
            if (!nodo) throw new Error('Estructura incompleta');
            return document.importNode(nodo, true);
        });
        // El frontend original invoca fetch('/peliculas') en este documento aislado.
        window.fetch = crearTransporteFilmoteca();
        host.replaceWith(...nodos);
        const script = document.createElement('script');
        script.src = new URL('catalogo.js', PUBLIC).href;
        script.addEventListener('error', () => {
            document.getElementById('mensaje').textContent = 'No se pudo cargar el JavaScript original. Restaura la demo o abre la aplicación real.';
            document.querySelector('#formulario fieldset')?.setAttribute('disabled', '');
            document.getElementById('guardar').disabled = true;
        });
        document.body.append(script);
    } catch (error) {
        host.textContent = 'No se pudo cargar Filmoteca. Comprueba los recursos locales o utiliza el enlace a Vercel.';
        console.warn('PW Hub: Filmoteca simulada', error);
    }
}
if (typeof document !== 'undefined') iniciarFilmoteca();
