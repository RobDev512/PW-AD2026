// Motor de demostración: basado en main 09cbf3856da35feb4d60a7c172b2969818c46301.
// Sin red, sin Express real y sin persistencia. Motor compartido por el laboratorio U5.
const iniciales = [
    { id: 1, nombre: 'Interestelar', director: 'Christopher Nolan', duracion: 169, imagen: 'https://th.bing.com/th/id/OIP.A_Un1W81X2-IvRPaGidRWwHaKz?r=0&o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3', año: 2014, calificacion: 8.7 },
    { id: 2, nombre: 'Inception', director: 'Christopher Nolan', duracion: 148, imagen: 'https://th.bing.com/th/id/OIP.8v5v5v5v5v5v5v5v5v5v5vHaKz?pid=ImgDetMain', año: 2010, calificacion: 8.8 }
];
const campos = ['nombre', 'director', 'duracion', 'imagen', 'año', 'calificacion'];
const copia = valor => JSON.parse(JSON.stringify(valor));
const respuesta = (status, json) => ({ status, json: copia(json) });
const faltante = () => respuesta(404, { mensaje: 'Película no encontrada' });
export function identificarPracticaExpress(ruta) {
    const normal = String(ruta ?? '').replaceAll('\\', '/').replace(/^(?:\.\.\/|\.\/)+/, '');
    if (normal === 'U5/proyectoBase/index.js') return 'proyectoBase';
    if (normal === 'U5/ApiPeliculas/index.js') return 'ApiPeliculas';
    return null;
}
export function crearSimuladorExpress(practica) {
    if (!['proyectoBase', 'ApiPeliculas'].includes(practica)) throw new Error('Práctica desconocida');
    let peliculas = copia(iniciales), siguienteId = 3;
    const restaurar = () => { peliculas = copia(iniciales); siguienteId = 3; };
    const obtenerPeliculas = () => practica === 'ApiPeliculas' ? copia(peliculas) : [];
    // Se recibe la ruta declarada y los parámetros ya decodificados, no una URL arbitraria.
    function ejecutar(metodo, ruta, parametros = {}, cuerpo = {}) {
        const m = String(metodo).toUpperCase();
        if (practica === 'proyectoBase' && m === 'GET') {
            if (ruta === '/') return respuesta(200, { mensaje: 'Servidor Express funcionando correctamente', estado: 'OK' });
            if (ruta === '/saludo/:nombre') return respuesta(200, { mensaje: 'Hola ' + parametros.nombre, estado: 'OK' });
            if (ruta === '/sumar/:a/:b') {
                const a = parseInt(parametros.a), b = parseInt(parametros.b);
                return respuesta(200, { operacion: 'suma', valores: { a, b }, resultado: a + b });
            }
        }
        if (practica === 'ApiPeliculas') {
            if (m === 'GET' && ruta === '/') return respuesta(200, { mensaje: 'Bienvenido a la API de Películas' });
            if (ruta === '/peliculas') {
                if (m === 'GET') return respuesta(200, { mensaje: 'Lista de películas', datos: peliculas });
                if (m === 'POST') {
                    const nueva = { id: siguienteId++ };
                    for (const campo of campos) nueva[campo] = cuerpo[campo];
                    peliculas.push(nueva);
                    return respuesta(201, { mensaje: 'Película agregada correctamente', datos: nueva });
                }
            }
            if (ruta === '/peliculas/:id' && ['GET', 'PUT', 'DELETE'].includes(m)) {
                const indice = peliculas.findIndex(p => p.id === parseInt(parametros.id));
                if (indice === -1) return faltante();
                const pelicula = peliculas[indice];
                if (m === 'GET') return respuesta(200, pelicula);
                if (m === 'PUT') {
                    for (const campo of campos) pelicula[campo] = cuerpo[campo];
                    return respuesta(200, { mensaje: 'Película actualizada correctamente', datos: pelicula });
                }
                peliculas.splice(indice, 1);
                return respuesta(200, { mensaje: 'Película eliminada correctamente' });
            }
        }
        // Error de la interfaz demostrativa, no una respuesta del servidor original.
        throw new Error('Método o ruta no incluidos en esta demostración');
    }
    return { ejecutar, restaurar, obtenerPeliculas };
}
