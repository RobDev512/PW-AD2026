# PW Hub — Mantenimiento de U5 y vistas previas

**Versión técnica:** v1.2.2 — Estabilidad móvil y organización académica.
**Mantenimiento anterior:** publicado en `7b51cab` (30 de noviembre de 2026, fecha local), caché v76.

**Base académica actual:** `446610226884271254a41e66b1b73d55febbe98e`.

**Consolidación Filmoteca C4:** publicada en `03aa7f0` el 1 de diciembre de 2026, caché `pw-hub-offline-v80`. Registro histórico de v1.2.2.

Este registro complementa el [README técnico](README.md), el [changelog](CHANGELOG.md), el [historial](HISTORIAL.md) y el [roadmap](ROADMAP.md) anteriores. Conserva sus entradas históricas y no constituye una versión técnica nueva. Ambos mantenimientos fueron publicados. Las secciones siguientes conservan el contexto de las pruebas de cada candidato.

## C1 — Prácticas interactivas de U5 (26 de noviembre)

Candidato aplicado y aprobado en las pruebas locales del usuario.

- Se actualizó el catálogo de U5 con dos prácticas: `proyectoBase` y `ApiPeliculas`.
- Se conserva una tarjeta por práctica y el acceso a `index.js`, `package.json` y `package-lock.json`.
- El laboratorio del servidor Express simula tres rutas GET: `/`, `/saludo/:nombre` y `/sumar/:a/:b`.
- El laboratorio REST de películas simula GET, POST, PUT y DELETE, con formularios, respuestas JSON, estados HTTP, historial y restauración del arreglo inicial.
- La simulación se ejecuta en el navegador; no inicia Express, no realiza peticiones HTTP al servidor de las prácticas ni modifica los archivos originales. Los datos de demostración son temporales.
- Se añade un visor específico para U5 y se conserva el acceso al código original. Los visores y actividades de U1–U4 no se sustituyen.
- Caché técnica: v74.

## C2 — Vistas previas del apartado Proyecto final (26 de noviembre)

Candidato acumulativo aplicado y aprobado localmente por el usuario.

- Cuatro tarjetas con vistas previas: sitio público, referencia del árbol del repositorio, roadmap y video conceptual.
- Las páginas externas se cargan de forma diferida. El video utiliza controles HTML5, sin reproducción automática, y conserva el acceso externo de respaldo.
- La referencia del árbol corresponde al estado comprobado el 26 de noviembre; no es una captura viva de GitHub.
- Las vistas externas requieren conexión; no se incorpora una copia del video al portafolio.
- Estas mejoras son de presentación de PW Hub. No actualizan la versión, descripción, avances, pendientes, código ni rúbrica del proyecto final.
- Caché técnica: v75.

## C3 — Consolidación del mantenimiento (30 de noviembre)

- Se conserva íntegramente el catálogo y los módulos aprobados de C1 y C2.
- Se incorpora este registro de mantenimiento, enlazado desde el README académico y disponible en la caché del Hub.
- Se mantienen los documentos históricos anteriores sin reescribir sus entradas.
- Se excluyen de este candidato los recursos de Postman de la raíz del repositorio y los archivos de las prácticas originales.
- No se altera el roadmap de versiones futuras ni se modifica el proyecto final.
- Caché técnica: v76. Versión técnica: v1.2.2.

## Archivos y responsabilidades

| Archivo | Responsabilidad |
| --- | --- |
| `hub/data/unidades.json` | Catálogo académico de U1–U5 y datos del apartado Proyecto final. |
| `hub/js/hub.js` | Arranque del Hub e instalación de los módulos didácticos y de vistas previas. |
| `hub/js/laboratorio-u5.mjs` | Interfaz del laboratorio de U5 y acceso desde el Hub. |
| `hub/js/simulador-express.mjs` | Lógica aislada de simulación de las dos prácticas. |
| `hub/css/laboratorio-u5.css` | Estilos del laboratorio. |
| `hub/vistas/laboratorio-u5.html` | Visor independiente de U5. |
| `hub/js/previews-cinepass.mjs` | Vistas previas del apartado Proyecto final. |
| `hub/css/previews-cinepass.css` | Distribución y estilos de las vistas previas. |
| `service-worker.js` | Caché y acceso a recursos locales, con rutas de laboratorio reconocidas. |

## Validación y publicación

El registro de PowerShell de C2 confirmó la revisión de sintaxis JavaScript y la carga local de sus módulos; el usuario aprobó C1 y C2. El C3 anterior fue aprobado, publicado en `7b51cab` y desplegado correctamente en GitHub Pages (ejecución 46583776440). El usuario confirmó que el sitio público funcionaba. La siguiente lista corresponde a la validación histórica del mantenimiento anterior:

- Comprobar las dos tarjetas U5, las rutas GET y el CRUD simulado, incluida la restauración de datos.
- Comprobar los modos de código original y las vistas independientes.
- Comprobar las cuatro vistas previas y el acceso externo de respaldo.
- Comprobar el comportamiento en escritorio, media pantalla y móvil, así como la navegación U1–U4 y PF.
- Validar sintaxis, JSON, diferencias de Git y caché v76.
- Publicar únicamente los archivos expresamente aprobados del Hub; no incluir `.postman/` ni `postman/` en este mantenimiento.
- Verificar la publicación en GitHub Pages después del push.

---

## Mantenimiento Filmoteca — C1 a C4 (1 de diciembre de 2026)

Base: [commit 4466102](https://github.com/RobDev512/PW-AD2026/commit/446610226884271254a41e66b1b73d55febbe98e), que modifica únicamente los archivos académicos de ApiPeliculas. El mantenimiento del Hub no altera esos originales ni CinePass.

| Candidato | Caché | Alcance | Estado |
| --- | --- | --- | --- |
| C1 | v77 | Catálogo, agrupación por ruta y acceso a Vercel | Aprobado localmente |
| C2 | v78 | Filmoteca simulada, portadas y YAML de Postman | Funcionamiento y apariencia confirmados por el autor |
| C3 | v79 | Sincronización, novedades y recuperación offline | Aceptación local preliminar |
| C4 | v80 | Documentación, historial y consolidación | Publicada en `03aa7f0` |

### Inventario y arquitectura

U5 sigue en curso. Tres tarjetas principales y 17 recursos originales: proyectoBase (3), API y Postman (9), Filmoteca (5). `ApiPeliculas/public/` se agrupa como tarea independiente, sin mover ni duplicar archivos. `laboratorio-u5.mjs` muestra los seis YAML originales en la práctica REST. `.resources/definition.yaml` tiene respaldo desde el commit base cuando GitHub Pages omite esa carpeta oculta.

`filmoteca-simulada.html` carga el CSS y el contenido HTML de Filmoteca; `filmoteca-simulada.mjs` adapta las peticiones de su JavaScript original al motor `simulador-express.mjs`. El adaptador no delega a `fetch` real las rutas CRUD. Cada instancia mantiene su propio arreglo; **Restaurar demo** recarga los registros iniciales. Las rutas locales de portadas se adaptan a los recursos del Hub. Las imágenes externas introducidas por el usuario pueden requerir conexión.

GitHub Pages no ejecuta Express. La simulación y los recursos locales pueden utilizarse offline una vez preparados en caché; Vercel requiere conexión. La aplicación real usa `express.json()`, `express.static()` y un arreglo en memoria; no tiene base de datos ni persistencia garantizada entre instancias o reinicios. La versión provisional Filmoteca v1.0.0 no es una versión de PW Hub ni de CinePass.

### Rutas reales de Express

| Método | Ruta | Respuesta habitual |
| --- | --- | --- |
| GET | `/` | 200, bienvenida |
| GET | `/peliculas` | 200, lista |
| GET | `/peliculas/:id` | 200 o 404 |
| POST | `/peliculas` | 201, alta |
| PUT | `/peliculas/:id` | 200 o 404, actualización |
| DELETE | `/peliculas/:id` | 200 o 404, eliminación |

### Colección PW — Postman

Las solicitudes originales apuntan a `http://localhost:3000`. La integración Git de Postman conserva YAML, no una colección JSON exportada.

| Archivo relativo a `postman/PW/` | Solicitud | Resultado local reportado |
| --- | --- | --- |
| `-peliculas.request.yaml` | GET /peliculas | 200 OK |
| `-peliculas-id.request.yaml` | GET /peliculas/1 | 200 OK |
| `-peliculas-.request.yaml` | POST /peliculas | 201 Created |
| `-peliculas-id-1.request.yaml` | PUT /peliculas/3 | 200 OK |
| `-peliculas-id-2.request.yaml` | DELETE /peliculas/3 | 200 OK |
| `.resources/definition.yaml` | Definición de colección | No es una petición |

El POST registra El origen de los guardianes (calificación 7.2); el PUT cambia su calificación a 8.0 y DELETE elimina el ID 3. La secuencia presupone un arreglo inicial y que el POST devuelve ID 3. Los YAML son evidencia de las solicitudes guardadas, no logs de respuesta. Los cinco resultados y las diez comprobaciones de Filmoteca corresponden al reporte del autor, no a una ejecución independiente de estas pruebas por el Hub.

### Despliegue y créditos

- [Filmoteca en Vercel](https://pw-ad-2026.vercel.app/catalogo.html)
- [API: GET /peliculas](https://pw-ad-2026.vercel.app/peliculas)
- [API: GET /peliculas/1](https://pw-ad-2026.vercel.app/peliculas/1)
- [API: GET /](https://pw-ad-2026.vercel.app/)

El autor reportó que comprobó el despliegue y las rutas de lectura. Las pruebas completas de CRUD real fueron locales; no se verificaron escrituras en Vercel durante este mantenimiento. Las simulaciones del Hub no modifican el servidor público.

Las portadas de Interestelar e Inception proceden de [TMDB](https://www.themoviedb.org/) según el autor; los JPG originales se conservan. Las portadas pertenecen a sus respectivos titulares. TMDB no ha avalado este proyecto.

### Validación final de C4

Las comprobaciones automatizadas del transporte y motor de C2 (24) y de integración de C3 (16) se volvieron a ejecutar sobre la consolidación C4, ajustando la expectativa de caché a v80. Se verifican también el historial, catálogo, inventario, archivos originales, sintaxis y ZIP. El autor confirmó la vista de C2 y aceptó preliminarmente C3; esto no equivale a certificar cada escenario offline o responsive. El entorno de pruebas automatizadas no permitió completar la validación gráfica en Chromium. Queda pendiente la revisión final en Edge, incluida la documentación, el historial y el funcionamiento offline, y la posterior publicación y prueba pública de C4.

No se crean commits desde el candidato. Mantener versión técnica v1.2.2, excluir las carpetas de Postman de la raíz del repositorio y preparar únicamente los archivos del Hub aprobados. Conservar los YAML académicos ya publicados en la carpeta personal.

## Resultado posterior y cierre de la materia

Filmoteca C4 fue aprobado, publicado en `03aa7f0` y desplegado correctamente (GitHub Actions 46770942875); el autor confirmó el sitio público. El registro anterior de pruebas pendientes describe la situación antes de la publicación. En diciembre se cerró U5 y CinePass pasó a v1.0.0. El mantenimiento de cierre v1.3.0 conserva las prácticas originales de U5 y sus simulaciones; véase [CIERRE-ACADEMICO.md](CIERRE-ACADEMICO.md).
