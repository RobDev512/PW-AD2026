const API = '/peliculas';

const formulario = document.getElementById('formulario');
const catalogo = document.getElementById('catalogo');
const mensaje = document.getElementById('mensaje');
const contador = document.getElementById('contador');

const tituloFormulario = document.getElementById('tituloFormulario');
const guardar = document.getElementById('guardar');
const cancelar = document.getElementById('cancelar');

const nombre = document.getElementById('nombre');
const director = document.getElementById('director');
const duracion = document.getElementById('duracion');
const imagen = document.getElementById('imagen');
const anio = document.getElementById('anio');
const calificacion = document.getElementById('calificacion');

let idEditar = null;


// GET - Obtener todas las películas

async function cargarPeliculas() {

    try {

        const respuesta = await fetch(API);
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje);
        }

        catalogo.replaceChildren();

        contador.textContent =
            resultado.datos.length + ' películas';

        for (let pelicula of resultado.datos) {

            crearTarjeta(pelicula);

        }

        if (resultado.datos.length === 0) {

            catalogo.textContent =
                'No hay películas registradas.';

        }

    } catch (error) {

        mostrarMensaje(
            'Error al consultar películas: ' + error.message,
            true
        );

    }

}


// Crear una tarjeta para cada película

function crearTarjeta(pelicula) {

    const tarjeta = document.createElement('article');
    const portada = document.createElement('div');
    const foto = document.createElement('img');

    const informacion = document.createElement('div');
    const titulo = document.createElement('h3');
    const autor = document.createElement('p');
    const detalles = document.createElement('p');
    const puntuacion = document.createElement('p');

    const acciones = document.createElement('div');
    const botonEditar = document.createElement('button');
    const botonEliminar = document.createElement('button');

    tarjeta.className = 'pelicula';
    portada.className = 'portada';
    informacion.className = 'informacion';
    puntuacion.className = 'calificacion';
    acciones.className = 'acciones';

    foto.alt = pelicula.nombre;

    if (pelicula.imagen) {

        foto.src = pelicula.imagen;

        foto.onerror = () => {

            portada.textContent = 'Imagen no disponible';

        };

        portada.appendChild(foto);

    } else {

        portada.textContent = 'Sin imagen';

    }

    titulo.textContent = pelicula.nombre;

    autor.textContent = 'Director: ' + pelicula.director;

    detalles.textContent =
        pelicula.año + ' | ' + pelicula.duracion + ' min';

    puntuacion.textContent =
        '★ ' + pelicula.calificacion + ' / 10';

    botonEditar.textContent = 'Editar';
    botonEditar.className = 'secundario';

    botonEliminar.textContent = 'Eliminar';
    botonEliminar.className = 'eliminar';

    botonEditar.addEventListener('click', () => {

        editarPelicula(pelicula.id);

    });

    botonEliminar.addEventListener('click', () => {

        eliminarPelicula(pelicula.id);

    });

    acciones.append(botonEditar, botonEliminar);

    informacion.append(
        titulo,
        autor,
        detalles,
        puntuacion,
        acciones
    );

    tarjeta.append(portada, informacion);

    catalogo.appendChild(tarjeta);

}


// POST y PUT - Guardar película

formulario.addEventListener('submit', async (evento) => {

    evento.preventDefault();

    let metodo = 'POST';
    let url = API;

    const pelicula = {

        nombre: nombre.value.trim(),
        director: director.value.trim(),
        duracion: Number(duracion.value),
        imagen: imagen.value.trim(),
        año: Number(anio.value),
        calificacion: Number(calificacion.value)

    };

    if (!pelicula.nombre || !pelicula.director) {

        mostrarMensaje(
            'Completa los campos obligatorios.',
            true
        );

        return;

    }

    if (idEditar !== null) {

        metodo = 'PUT';
        url = API + '/' + idEditar;

    }

    try {

        const respuesta = await fetch(url, {

            method: metodo,

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(pelicula)

        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje);
        }

        limpiarFormulario();

        mostrarMensaje(resultado.mensaje);

        await cargarPeliculas();

    } catch (error) {

        mostrarMensaje(error.message, true);

    }

});


// GET por ID - Consultar película para editar

async function editarPelicula(id) {

    try {

        const respuesta = await fetch(API + '/' + id);
        const pelicula = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(pelicula.mensaje);
        }

        idEditar = pelicula.id;

        nombre.value = pelicula.nombre;
        director.value = pelicula.director;
        duracion.value = pelicula.duracion;
        imagen.value = pelicula.imagen || '';
        anio.value = pelicula.año;
        calificacion.value = pelicula.calificacion;

        tituloFormulario.textContent = 'Editar película';
        guardar.textContent = 'Guardar cambios';

        formulario.scrollIntoView({
            behavior: 'smooth'
        });

        mostrarMensaje(
            'Editando película con ID: ' + id
        );

    } catch (error) {

        mostrarMensaje(error.message, true);

    }

}


// DELETE - Eliminar película

async function eliminarPelicula(id) {

    if (!confirm('¿Deseas eliminar esta película?')) {
        return;
    }

    try {

        const respuesta = await fetch(API + '/' + id, {

            method: 'DELETE'

        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje);
        }

        if (idEditar === id) {

            limpiarFormulario();

        }

        mostrarMensaje(resultado.mensaje);

        await cargarPeliculas();

    } catch (error) {

        mostrarMensaje(error.message, true);

    }

}


// Limpiar formulario

function limpiarFormulario() {

    formulario.reset();

    idEditar = null;

    tituloFormulario.textContent = 'Agregar película';
    guardar.textContent = 'Agregar película';

}


// Mostrar mensajes

function mostrarMensaje(texto, error = false) {

    mensaje.textContent = texto;

    mensaje.classList.toggle('error', error);

}


// Cancelar edición

cancelar.addEventListener('click', () => {

    limpiarFormulario();

    mostrarMensaje('');

});


// Cargar películas al iniciar la página

cargarPeliculas();