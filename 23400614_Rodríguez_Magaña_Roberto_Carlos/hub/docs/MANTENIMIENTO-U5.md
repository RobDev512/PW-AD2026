# PW Hub — Mantenimiento de U5 y vistas previas

**Versión técnica:** v1.2.2 — Estabilidad móvil y organización académica.  
**Base publicada comprobada:** `09cbf3856da35feb4d60a7c172b2969818c46301`.  
**Candidato local:** C3 (30 de noviembre de 2026).  
**Caché del candidato:** `pw-hub-offline-v76`.

Este registro complementa el [README técnico](README.md), el [changelog](CHANGELOG.md), el [historial](HISTORIAL.md) y el [roadmap](ROADMAP.md) anteriores. Conserva sus entradas históricas y no constituye una versión técnica nueva. Los cambios aún no se consideran publicados hasta que se confirme el push y se verifique GitHub Pages.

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

El registro de PowerShell de C2 confirmó la revisión de sintaxis JavaScript y la carga local de sus módulos; el usuario aprobó C1 y C2. C3 requiere una última comprobación en Edge, con un puerto local nuevo, antes de realizar el commit.

- Comprobar las dos tarjetas U5, las rutas GET y el CRUD simulado, incluida la restauración de datos.
- Comprobar los modos de código original y las vistas independientes.
- Comprobar las cuatro vistas previas y el acceso externo de respaldo.
- Comprobar el comportamiento en escritorio, media pantalla y móvil, así como la navegación U1–U4 y PF.
- Validar sintaxis, JSON, diferencias de Git y caché v76.
- Publicar únicamente los archivos expresamente aprobados del Hub; no incluir `.postman/` ni `postman/` en este mantenimiento.
- Verificar la publicación en GitHub Pages después del push.

