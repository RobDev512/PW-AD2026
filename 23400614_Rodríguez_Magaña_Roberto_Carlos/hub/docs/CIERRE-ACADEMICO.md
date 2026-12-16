# PW Hub v1.3.0 — Cierre académico

**Periodo:** diciembre de 2026 · **Materia:** Programación Web (AEB-1055) · **Versión del paquete:** v1.3.0 · **Caché:** v90.

## Resultado del semestre

Materia finalizada y aprobada. Calificación final de la materia: **90/100**, publicada en la plataforma académica según lo informado por el autor el 16 de diciembre de 2026. El registro inicial del 15 de diciembre era de 89/100, antes de la publicación de la calificación. No es una calificación de CinePass ni una certificación institucional. El avance de 100 % corresponde al estado completado de las cinco unidades y no se calcula a partir de la nota.

| Unidad | Trabajos editoriales | Archivos de unidad | Estado |
| --- | ---: | ---: | --- |
| U1 | 3 | 7 | Completada |
| U2 | 3 | 7 | Completada |
| U3 | 10 | 49 | Completada |
| U4 | 6 | 9 | Completada |
| U5 | 3 | 17 | Completada |
| Total | 25 | 89 | 5/5 |

Los conteos excluyen Perfil, Comandos Git y evidencias de CinePass. El catálogo de U4 registra A4 y dos ejercicios de examen previamente publicados. No se modifican los originales académicos. Las prácticas U5 mantienen sus laboratorios y Filmoteca simulada.

## Proyecto integrador: CinePass

Equipo 5 — Los HTTPepes. v1.0.0 — Estreno oficial, Release del 13 de diciembre de 2026, PR #12, commit `beed51c`. Terminado, entregado y presentado, según el autor. Conserva la rúbrica original (10 criterios, 100 puntos máximos; sin nota específica registrada).

- [Aplicación funcional](https://cinepass-zeta.vercel.app/)
- [Repositorio independiente](https://github.com/RobDev512/CinePass)
- [Release oficial](https://github.com/RobDev512/CinePass/releases/tag/v1.0.0)
- [Arquitectura original de v1.0.0](https://github.com/RobDev512/CinePass/blob/v1.0.0/docs/ARQUITECTURA.md)

Ocho pantallas: las siete previstas más Cuenta. HTML, CSS, JavaScript, Fetch, API REST, Node.js y Express. Cuentas, sesiones firmadas, roles, reservaciones, disponibilidad de asientos, boletos y administración. Datos en memoria local y JSON en Vercel Blob privado en producción, con escrituras condicionadas por ETag; no es una base de datos SQL/NoSQL. Pagos simulados. El equipo documenta 26 solicitudes Postman y 16 pruebas automatizadas; no se volvió a ejecutar la suite de CinePass en el cierre del Hub. Las funciones caducadas pueden necesitar reprogramación.

## Evidencias de entrega

| Recurso | Presentación en PW Hub |
| --- | --- |
| PDF oficial (6 diapositivas) | Visor y descarga originales |
| PowerPoint editable (6 diapositivas) | Vista fiel de las páginas del PDF, con descarga PPTX original y sus notas |
| Arquitectura y Release | HTML local renderizado, con enlace a la fuente GitHub |
| Video funcional final | Reproductor HTML5 destacado, sin autoplay ni precarga automática |
| Aplicación funcional | Vista previa externa y acceso a Vercel |

Roadmap de CinePass, demo estática y video conceptual se retiran de las tarjetas actuales; sus antecedentes no se borran. Los archivos de planificación interna y complementos no forman parte de las evidencias seleccionadas.

## Video final y publicación

| Propiedad | Original local | Copia web |
| --- | --- | --- |
| Archivo | 5_CinePass.mp4 | 5_CinePass-web.mp4 |
| Bytes | 160516080 | 95626007 |
| MiB | 153.08 | 91.20 |
| Duración | 808.6 s | 808.6 s |
| Resolución y velocidad | 1920 × 1080, 30 fps | 1920 × 1080, 30 fps |
| Códecs | H.264/AAC | H.264/AAC |

FFmpeg, dos pasadas, libx264 850 kb/s y AAC 96 kb/s, `yuv420p`, `+faststart`. Reducción del 40.43 %; copia web inferior a 100 MiB y aprobada visualmente por el autor. No se sobreescribe el original. En localhost se reproduce el original; en Pages, la copia web. El MP4 no entra en el precache ni se sirve desde Cache Storage. En la web requiere conexión.

El `.gitignore` personal conserva la exclusión de `U5/CinePass/Material conceptual/` y las otras exclusiones ajenas a CinePass; no excluye Entrega final. Solo se preparan expresamente los dos documentos y el video web, además de los archivos del Hub. No se prepara el video original ni los audios o videos complementarios. Antes de publicar verificar derechos y consentimiento de las personas participantes, y revisar que el video no muestre credenciales o datos privados. El hecho de que un archivo no esté excluido por Git no implica autorización para difundirlo.

## Evolución del candidato

| Etapa | Caché | Alcance |
| --- | --- | --- |
| C0 | v80 | Diagnóstico; base publicada 03aa7f0 |
| C1 | v81 | Catálogo U4 y exclusiones iniciales |
| C2 | v82 | Cierre, progreso y calificación |
| C3 | v83 | CinePass definitivo y evidencias |
| C3.1–C3.3 | v84–v86 | Vistas previas, PPTX fiel, Markdown renderizado y fuentes |
| C4 | v87 | Búsqueda, navegación, estadísticas, sincronización y offline |
| C4.1 | v88 | Video final, rutas, exclusión conceptual y reproducción local |
| C5 | v89 | Documentación y versión v1.3.0 |
| Paquete definitivo | v90 | Aprobación local y estado de distribución |

C1–C5 fueron aprobados por el autor. El registro de FFmpeg/FFprobe y la reproducción local de la copia web confirman las características indicadas; no equivalen a una prueba del video ya publicado. La publicación de v1.3.0 se verifica mediante el commit, GitHub Actions y la prueba pública de los recursos. Para publicar, mantener las evidencias fuera de los conteos de U1–U5 y preparar rutas específicas. No usar `git add .`.

## Alcance y continuidad

GitHub Pages es estático: los laboratorios simulados no ejecutan los servidores reales ni escriben en Vercel. La caché conserva las evidencias documentales, imágenes y prácticas después de prepararse en línea; GitHub, Vercel y video web necesitan conexión. Se mantienen las mejoras futuras del roadmap de PW Hub sin un compromiso de continuación, pues la materia terminó. Consulte también [README.md](README.md), [HISTORIAL.md](HISTORIAL.md), [CHANGELOG.md](CHANGELOG.md), [ROADMAP.md](ROADMAP.md) y [MANTENIMIENTO-U5.md](MANTENIMIENTO-U5.md).
