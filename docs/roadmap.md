# Roadmap

**La meta:** que cualquier persona que haga, use, financie o investigue tecnología cívica en la Argentina empiece por civictech.ar.

Para eso, el sitio tiene que cumplir tres condiciones:

1. **Está todo (cobertura).** Si alguien busca un proyecto, una organización o una convocatoria, lo encuentra acá.
2. **Es la fuente que se cita (confianza).** Los datos están verificados, son abiertos y los usan medios, investigaciones y otros directorios.
3. **La gente vuelve y aporta (comunidad).** Hay motivos para entrar seguido y un lugar donde encontrarse.

Las tareas de código que salen de acá van a los [issues](https://github.com/arielbenz/civictechar/issues). Lo que no es código va a [pendientes.md](pendientes.md).

## Dónde estamos (9/12/2026)

| Condición | Estado            | Lo que ya hay                                                                                                                                                                               |
| --------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Confianza | Bien              | Moderación, fecha de verificación, robot semanal de links, estados honestos, texto legal, API abierta y CSV, copia mensual con DOI, página de metodología, estadísticas                     |
| Cobertura | A mitad de camino | 153 proyectos (44 nacionales) en las 24 provincias y 20 temas, y 105 organizaciones. Faltan muchos portales municipales, laboratorios de gobierno y proyectos de universidades y hackatones |
| Comunidad | Floja             | 6 clics y 636 impresiones desde Google en 28 días. Lo mantiene una sola persona. Fuera de buscar un proyecto, no hay motivo para volver                                                     |

## Cómo medimos si vamos bien

Se revisa el primer día de cada mes, con el inicio del panel y Search Console. Las metas a 6 meses son una propuesta para ajustar con los primeros datos.

| Número                        | Hoy | Meta a 6 meses |
| ----------------------------- | --- | -------------- |
| Proyectos publicados          | 153 | 250            |
| Organizaciones con página     | 105 | 60             |
| Envíos del público por mes    | —   | 10             |
| Suscriptores al newsletter    | —   | 500            |
| Dominios que enlazan al sitio | —   | 30             |
| Clics desde Google por mes    | 6   | 500            |

## Etapa 1 · Cobertura y bases (diciembre 2026 – febrero 2027)

- [ ] **Cobertura con método.**
  - En curso: una búsqueda de los proyectos que faltan, cruzando el Civic Tech Field Guide, el mapeo de ILDA, los portales de datos municipales y provinciales, las apps municipales y los proyectos de organizaciones conocidas, cada uno con su evidencia.
  - Después, la carga por tandas desde el panel, con el asistente de IA para revisar cada ficha.
  - De ahí en más, repetir la búsqueda cada tres meses.
  - Primera tanda (8/12/2026, migración `0032`): 51 proyectos nuevos, entre ellos portales de datos nacionales, provinciales y municipales, presupuestos participativos y apps de transporte. Quedaron 25 dudosos en revisión y sin proyecto nuevo Formosa, La Rioja, Santiago del Estero, La Pampa y Río Negro.
  - Segunda tanda (8/12/2026, migración `0034`): 11 proyectos en esas cinco provincias (salvo La Rioja, donde lo único que apareció quedó afuera) y dos dudosos resueltos (el mapa del RENABAP y Derecho al Dato). Quedan 9 dudosos nuevos y Alerta Vial, descartado.
  - Meta: 250 proyectos.
- [x] **Licencia de los datos.** Se queda en CC BY-NC-SA: parte de los datos vino del Civic Tech Field Guide, que obliga a mantenerla ([decisión 0007](adr/0007-licencia-de-los-datos.md)).
- [x] **Datos descargables y versionados.** El CSV (`/api/proyectos.csv`), la copia mensual en la rama `datos` y en Zenodo, con DOI ([10.5281/zenodo.24990587](https://doi.org/10.5281/zenodo.24990587)).
  - Descarga en CSV, además del JSON que ya existe.
  - Una copia por mes del directorio en el repo y en Zenodo, con un DOI, para que las investigaciones puedan citar una versión fija.
- [ ] **Pendientes manuales** de [pendientes.md](pendientes.md):
  - Search Console;
  - UptimeRobot;
  - la revisión del texto legal por un abogado;
  - el registro de la base ante la AAIP.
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
- [ ] **Un canal de la comunidad** (decisión pendiente: Telegram, Discord o un foro).
  - Enlazado desde `/colaborar` y desde el newsletter.
- [ ] **Informe anual: "Estado de la tecnología cívica en Argentina 2026".**
  - Sale de las estadísticas que ya hay, más la cobertura nueva.
  - Lanzarlo en Open Data Day, con una página propia, PDF y envío a la prensa.
  - Es la mejor excusa para conseguir notas y links.

## Etapa 3 · Legitimidad y distribución (abril – junio 2027)

- [ ] **Quiénes somos, metodología y gobernanza.**
  - Quién lo mantiene, cómo se decide qué entra y cómo se financia.
  - Curadores voluntarios por región, con acceso al panel.
  - La meta es que el sitio no dependa de una sola persona.
- [ ] **Una o dos alianzas** con organizaciones reconocidas.
  - Por ejemplo: Civic House, ILDA, Chequeado o Fundación Conocimiento Abierto.
  - Para curar juntos, difundir y sumar legitimidad.
- [ ] **Mapa para insertar.**
  - Un `<iframe>` con el mapa de una provincia o de un tema, para municipios, medios y universidades.
  - Más la insignia para organizaciones (la de proyectos ya existe).
- [ ] **Sincronizar con otros directorios.**
  - Mandar los proyectos al Civic Tech Field Guide, que ya lista a civictech.ar, y a Wikidata.
  - Que cada ficha enlace a su registro allá.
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

## Lo que por ahora no hacemos

- **Cuentas de usuario:** el sitio funciona sin login, y sumarlas trae más datos personales y más texto legal.
- **Comentarios en las fichas:** dan mucho trabajo de moderación para lo que aportan. Para corregir una ficha ya está "¿Algo cambió?".
