# Roadmap

**La meta:** que cualquier persona que haga, use, financie o investigue tecnología cívica en la Argentina empiece por civictech.ar.

Para eso, el sitio tiene que cumplir tres condiciones:

1. **Está todo (cobertura).** Si alguien busca un proyecto, una organización o una convocatoria, lo encuentra acá.
2. **Es la fuente que se cita (confianza).** Los datos están verificados, son abiertos y los usan medios, investigaciones y otros directorios.
3. **La gente vuelve y aporta (comunidad).** Hay motivos para entrar seguido y un lugar donde encontrarse.

Las tareas de código que salen de acá van a los [issues](https://github.com/arielbenz/civictechar/issues). Lo que no es código va a [pendientes.md](pendientes.md).

## Dónde estamos (18/12/2026)

| Condición | Estado            | Lo que ya hay                                                                                                                                                                               |
| --------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Confianza | Bien              | Moderación, fecha de verificación, robot semanal de links, estados honestos, texto legal, API abierta y CSV, copia mensual con DOI, página de metodología, estadísticas                     |
| Cobertura | A mitad de camino | 211 proyectos (71 nacionales) en las 24 provincias y 20 temas, y 121 organizaciones. Faltan muchos portales municipales, laboratorios de gobierno y proyectos de universidades y hackatones |
| Comunidad | Floja             | 12 clics y 2.687 impresiones desde Google en 28 días (al 17/12). Lo mantiene una sola persona. Fuera de buscar un proyecto, no hay motivo para volver                                       |

## Lo que dejó la nota del Civic Tech Field Guide (11/12/2026)

El newsletter del Civic Tech Field Guide presentó a civictech.ar en "New Launches". Destacó cuatro cosas: que cataloga el campo (con más proyectos argentinos que su propia colección), que los datos son abiertos y se puede construir encima, que los estados son honestos gracias al robot de links, y la competencia entre provincias por tener al menos tres proyectos activos.

De ahí salen estos cambios al roadmap:

- La sincronización con el Field Guide pasa de la etapa 3 a la 1: ahora nos tienen presentes.
- Se suman tareas para que otros puedan usar los datos (página `/datos`, servidor MCP, "hecho con estos datos") y para hacer visible la competencia entre provincias.
- El historial de estados pasa a ser la base del informe anual.

La captura del newsletter mostraba 77 proyectos porque guardaron la imagen antes de las tandas del 8/12. Desde #120 la imagen cambia de versión con los datos.

## Cómo medimos si vamos bien

Se revisa el primer día de cada mes, con el inicio del panel y Search Console. Las metas a 6 meses son una propuesta para ajustar con los primeros datos.

| Número                        | Hoy | Meta a 6 meses |
| ----------------------------- | --- | -------------- |
| Proyectos publicados          | 211 | 250            |
| Organizaciones con página     | 121 | 150            |
| Envíos del público por mes    | —   | 10             |
| Suscriptores al newsletter    | —   | 500            |
| Dominios que enlazan al sitio | —   | 30             |
| Clics desde Google por mes    | 12  | 500            |

## Etapa 1 · Cobertura y bases (diciembre 2026 – febrero 2027)

- [ ] **Cobertura con método.**
  - En curso: una búsqueda de los proyectos que faltan, cruzando el Civic Tech Field Guide, el mapeo de ILDA, los portales de datos municipales y provinciales, las apps municipales y los proyectos de organizaciones conocidas, cada uno con su evidencia.
  - Después, la carga por tandas desde el panel, con el asistente de IA para revisar cada ficha.
  - De ahí en más, repetir la búsqueda cada tres meses.
  - Primera tanda (8/12/2026, migración `0032`): 51 proyectos nuevos, entre ellos portales de datos nacionales, provinciales y municipales, presupuestos participativos y apps de transporte. Quedaron 25 dudosos en revisión y sin proyecto nuevo Formosa, La Rioja, Santiago del Estero, La Pampa y Río Negro.
  - Segunda tanda (8/12/2026, migración `0034`): 11 proyectos en esas cinco provincias (salvo La Rioja, donde lo único que apareció quedó afuera) y dos dudosos resueltos (el mapa del RENABAP y Derecho al Dato). Quedan 9 dudosos nuevos y Alerta Vial, descartado.
  - Tercera tanda (17/12/2026, migración `0041`): 22 herramientas cívicas buscadas por zona, entre ellas ¿Cómo Votó?, Década Votada, Argendata, el seguimiento legislativo de Catamarca y BariRecicla, y dos fichas al día (Mi Corrientes ya lanzada y el portal de datos de Salta con su asistente). Quedaron afuera, por criterio, las apps y bots de trámites de los gobiernos y las infraestructuras de datos geográficos.
  - Cuarta tanda (18/12/2026, migración `0042`): 26 herramientas de fuentes que la tercera no miró (catálogos de gobierno abierto y de ciencia ciudadana, GitHub, ONG y universidades, ArgentiNat en provincias con poco), entre ellas el Observatorio de Corrupción de ACIJ, la base de violencia policial del CELS, SAMHI, Mendoza Transparente y Santiago Reporta. Quedaron afuera los portales de datos de gobiernos, los proyectos sin autor conocido o en demo y los históricos. La Rioja sigue sin nada nuevo.
  - Meta: 250 proyectos.
- [x] **Licencia de los datos.** Se queda en CC BY-NC-SA: parte de los datos vino del Civic Tech Field Guide, que obliga a mantenerla ([decisión 0007](adr/0007-licencia-de-los-datos.md)).
- [x] **Datos descargables y versionados.** El CSV (`/api/proyectos.csv`), la copia mensual en la rama `datos` y en Zenodo, con DOI ([10.5281/zenodo.24990587](https://doi.org/10.5281/zenodo.24990587)).
  - Descarga en CSV, además del JSON que ya existe.
  - Una copia por mes del directorio en el repo y en Zenodo, con un DOI, para que las investigaciones puedan citar una versión fija.
- [ ] **Sincronizar con el Civic Tech Field Guide** (adelantado de la etapa 3 por su nota).
  - Un script que cruce el directorio con su API REST: lo que tienen ellos y falta acá sirve para la cobertura, y lo que hay acá y les falta a ellos se lo mandamos.
    - Hecho: `npm run cruce:field-guide` (con la URL de Neon, para los datos de producción). Contra la base local, el 11/12/2026: de sus 50 fichas de la Argentina, 25 coinciden con proyectos u organizaciones de acá, 1 hay que revisarla y 24 no están (sobre todo organizaciones, eventos y guías, que no entran como proyecto). De este lado, 128 proyectos no están allá.
  - Que cada ficha enlace a su registro allá: suma confianza y un dominio que enlaza al sitio.
    - Hecho con la migración `0043`: la columna `field_guide_url` y 18 fichas enlazadas ("También en: Civic Tech Field Guide" y `sameAs` en el JSON-LD). Las próximas salen de `npm run cruce:field-guide -- --sql enlaces.sql`.
  - Mandarles la tanda de proyectos que les falta.
  - Después, Wikidata (sigue en la etapa 3).
- [x] **Una página `/datos` para quien quiera usar los datos.**
  - Los campos de la API y del CSV, ejemplos con `curl`, la licencia (con el aviso del NC) y cómo citar con el DOI.
  - Enlazada desde el pie, `/metodologia`, el README y `llms.txt`.
  - Sumarla a la prueba de humo.
- [x] **La imagen para compartir en inglés** en `/en`: sale `/en/opengraph-image`, versionada con los datos como la de castellano.
- [x] **Guardar el historial de estados.**
  - Qué estado tenía cada proyecto y desde cuándo, para poder medir cuántos siguen funcionando y cuánto duran.
  - Hecho con la migración `0040`: la tabla `project_status_changes` y un trigger que guarda cada cambio, venga del panel, del robot de links o de una migración. `moderation_log` no alcanzaba: solo guarda la moderación.
  - Arranca el 11/12/2026 con el estado de ese día de cada proyecto. Lo anterior no se sabe.
  - Lo usa el informe anual de la etapa 2.
- [ ] **Pendientes manuales** de [pendientes.md](pendientes.md):
  - Search Console: hecho. Está verificado y el 14 y el 18/12/2026 se pidió la indexación de 15 páginas;
  - UptimeRobot;
  - la revisión del texto legal por un abogado;
  - el registro de la base ante la AAIP.
- [ ] **Lo que dejó la auditoría SEO (18/12/2026).** Puntaje 78/100: la base técnica está bien (sitemap, prerender, rendimiento) y lo que frena es la autoridad fuera del sitio, porque el dominio no apareció en ninguna de 6 búsquedas de prueba, ni buscando su nombre.
  - Hecho (#158, #159, #160): títulos de fichas sin el lugar repetido, descripciones cortadas por oración, organizaciones en inglés, el informe fechado, datos estructurados corregidos (Dataset solo en `/datos`, autor de cada ficha, provincias y organizaciones), `/tema/otro` sin indexar, los temas enlazan a los artículos y la página [Quiénes somos](https://civictech.ar/quienes-somos), con autor en los artículos.
  - Autoridad fuera del sitio: verificar el sitio en Bing Webmaster (para ver quién enlaza) y activar IndexNow, conseguir el enlace del Civic Tech Field Guide, que los proyectos pongan la insignia y crear perfiles propios con un solo nombre (`civictech.ar`).
  - Contenido: la mitad de las fichas tiene menos de 20 palabras de descripción, y las provincias repiten texto de la home. Ampliarlas, empezando por las que tienen impresiones.
  - Guías nuevas, donde no compite nadie: apps de reclamos por ciudad, portales de datos abiertos por provincia, cómo pedir información pública y alertas de crecida.
  - Revisión a los 30 días, el 17/01/2027: repetir las 6 búsquedas y mirar en Search Console las páginas sin indexar.
- [ ] **Abrir Problemas sin resolver** cuando haya tiempo para moderarlo.
  - Ya está construido y tiene tests: es cambiar `PROBLEMAS_ABIERTO`.

## Etapa 2 · Actores y agenda: motivos para volver (febrero – abril 2027)

- [x] **Organizaciones.** Hechas: 99 organizaciones (migración `0033`), sus páginas, el directorio, el link desde cada ficha y desde las tarjetas, la columna en la API y el CSV, y su edición en el panel (crearlas, editarlas y elegirlas al moderar o editar una ficha). Completadas después (migraciones `0034` y `0036`): 105 organizaciones, 93 con sitio y 100 con descripción. Las fichas sin organización llevan el link de quien hizo el proyecto (`maker_url`, migraciones `0035` y `0037`): 8 al 9/12/2026.
  - Una página por organización (`/organizacion/[slug]`) con sus proyectos, y un directorio `/organizaciones`.
  - "Hecho por" deja de ser un texto y pasa a ser un link.
  - Las organizaciones que aparezcan en la búsqueda de cobertura son la primera carga.
  - Lleva migración.
- [ ] **Agenda** (`/agenda`).
  - Hackatones, Open Data Day (marzo), AbreLatam, encuentros y convocatorias.
  - Se cargan moderadas, como los proyectos.
  - Va con feed y calendario (ICS), y una sección en el newsletter.
- [ ] **Oportunidades.**
  - Fondos, becas y voluntariados.
  - "Buscan ayuda" de cada proyecto, con más visibilidad en `/colaborar` (hoy hay 4).
- [x] **El desafío de las provincias, a la vista.**
  - Una tabla en la home o en `/estadisticas`: qué provincias tienen al menos tres proyectos activos y cuáles no.
    - Hecho: la tabla de las 24 en `/estadisticas#desafio`. El desafío cuenta los proyectos en marcha (activos o en prototipo, `src/lib/desafio.ts`), también en la home, que antes contaba todos: con los datos locales del 11/12/2026, llegan 14 provincias en vez de 15 (baja Jujuy).
  - En cada provincia que no llega: "faltan N para el mínimo, ¿conocés alguno?", con link a `/sumar`.
    - Hecho: el aviso va en el hero de la provincia, arriba del botón "Sumá un proyecto".
  - Una imagen para compartir por provincia ("Córdoba: 12 proyectos activos"), pensada para municipios y medios locales.
    - Hecho: la imagen de cada provincia muestra sus proyectos, cuántos están en marcha y cómo va en el desafío, va versionada con esos números (como las fichas, para que X y WhatsApp no muestren una vieja) y se puede descargar desde la página de la provincia.
- [x] **Un servidor MCP de civictech.ar.**
  - Hecho: `https://civictech.ar/mcp` (`src/app/mcp/route.ts` y `src/lib/mcp.ts`), con cinco herramientas: `buscar_proyectos`, `ver_proyecto`, `provincias`, `temas` y `organizaciones`. Documentado en `/datos#mcp` y en `llms.txt`.
  - Para buscar proyectos por provincia, tema, estado u organización desde un asistente de IA, sobre la API que ya existe.
  - Es lo que el Field Guide celebra en su nota: lanzaron el suyo para que otros construyan con sus datos.
  - Documentarlo en `/datos` y en `llms.txt`.
- [ ] **Un canal de la comunidad** (decisión pendiente: Telegram, Discord o un foro).
  - Enlazado desde `/colaborar` y desde el newsletter.
- [ ] **Informe anual: "Estado de la tecnología cívica en Argentina 2026".**
  - Publicado el 11/12/2026 como [artículo](https://civictech.ar/articulos/tecnologia-civica-argentina-2026), con los números de ese día. Falta el lanzamiento: PDF, envío a la prensa y Open Data Day.
  - Sale de las estadísticas que ya hay, más la cobertura nueva.
  - Lo que más llama la atención es cuántos proyectos siguen funcionando y cuánto duran, que sale del historial de estados (etapa 1). Eso no lo publica nadie más.
  - Lanzarlo en Open Data Day, con una página propia, PDF y envío a la prensa.
  - Es la mejor excusa para conseguir notas y links.

## Etapa 3 · Legitimidad y distribución (abril – junio 2027)

- [ ] **Quiénes somos, metodología y gobernanza.**
  - Quién lo mantiene, cómo se decide qué entra y cómo se financia.
    - Hecho: [Quiénes somos](https://civictech.ar/quienes-somos) (18/12/2026) y [Cómo trabajamos](https://civictech.ar/metodologia). Falta cómo se financia.
  - Curadores voluntarios por región, con acceso al panel.
  - La meta es que el sitio no dependa de una sola persona.
- [ ] **Una o dos alianzas** con organizaciones reconocidas.
  - Por ejemplo: Civic House, ILDA, Chequeado o Fundación Conocimiento Abierto.
  - Para curar juntos, difundir y sumar legitimidad.
- [ ] **Mapa para insertar.**
  - Un `<iframe>` con el mapa de una provincia o de un tema, para municipios, medios y universidades.
  - Más la insignia para organizaciones (la de proyectos ya existe).
- [ ] **Sincronizar con Wikidata**, como con el Civic Tech Field Guide en la etapa 1.
  - Que cada ficha enlace a su registro allá.
- [ ] **"Hecho con estos datos."**
  - Una sección en `/datos` con quienes usan el directorio: investigaciones, notas, otros mapas.
  - Al principio va vacía y con una invitación a contar qué hicieron.
- [ ] **"Nos nombraron."**
  - Las notas que hablan del sitio, empezando por la del Civic Tech Field Guide (diciembre de 2026).
- [ ] **Una historia por mes.**
  - Cómo se hizo el proyecto del mes, con quienes lo hacen.
  - Le da contenido al newsletter y trae búsquedas desde Google.

## Etapa 4 · Escala (segundo semestre de 2027)

- [ ] **"¿Qué podés hacer en tu ciudad?"**
  - Elegís tu ciudad y lo que querés hacer, y te muestra las herramientas de ahí.
  - Si no hay ninguna, te propone sumar una o pedirla como problema.
- [ ] **Votación del proyecto del mes** entre tres candidatos.
- [ ] **Chequeo automático de accesibilidad** en el CI (issue #6), y la prueba con lector de pantalla.
- [ ] **Sostenibilidad.**
  - Costos a la vista, fondos o donaciones.
  - Que el sitio siga si cambia quien lo mantiene.

## Decisiones pendientes (del dueño del proyecto)

- Cuándo abrir Problemas sin resolver (etapa 1).
- Qué canal usa la comunidad (etapa 2).
- Con quién aliarse y cómo se suman curadores (etapa 3).
- Cómo se financia (etapa 4).
- Qué política de entrenamiento de IA declarar en `robots.txt` (`Content-Signal`): hoy todo está permitido por omisión, sin una decisión explícita, y los datos son CC BY-NC-SA.
- Si se revisa la licencia de los datos: la [decisión 0007](adr/0007-licencia-de-los-datos.md) mantiene CC BY-NC-SA porque el Civic Tech Field Guide publicaba así, pero hoy sus términos dicen CC BY 4.0 (uso comercial permitido, con atribución). Habría que confirmar con ellos desde cuándo y si alcanza para lo que ya se tomó, y consultarlo con un abogado antes de cambiarla.

## Lo que por ahora no hacemos

- **Cuentas de usuario:** el sitio funciona sin login, y sumarlas trae más datos personales y más texto legal.
- **Comentarios en las fichas:** dan mucho trabajo de moderación para lo que aportan. Para corregir una ficha ya está "¿Algo cambió?".
