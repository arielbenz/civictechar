# Glosario

Las palabras de civictech.ar y qué significa cada una: en la interfaz, en el código y en la base. Si una palabra nueva entra al sitio, o una se empieza a usar con otro sentido, se anota acá.

## Lo que se publica

**Proyecto**: una herramienta de tecnología cívica hecha en la Argentina (un mapa, una app, un bot, un portal). En la base, `projects`.

**Ficha**: la página de un proyecto (`/proyecto/[slug]`). "Ficha" es la página y "proyecto" es la cosa: se corrige _la ficha_, se suma _un proyecto_.

**Alcance nacional**: proyecto que no es de una provincia (`is_national`, `province_id` nulo, `place` = "Alcance nacional"). En el mapa va aparte, en la lista nacional. No suma en ninguna provincia, ni siquiera en la que tiene base (algunos nacionales tienen `province_id` = "caba"): en los conteos por provincia solo entran los locales (`isLocal`, `src/lib/types.ts`).

**Lugar**: la provincia (`province_id`) y, si hay, la ciudad o zona (`place`). En los títulos, la Ciudad de Buenos Aires va como "CABA".

**Tema**: de qué se ocupa el proyecto (Inundaciones, Trámites, Transporte…), en `tema`. Los temas con página propia (`/tema/[slug]`) están en `src/lib/temas.ts`.

**Quién lo hace** (`tipo`): Vecinos, Emprendimiento, ONG, Universidad, Ciencia ciudadana, Gobierno o Espacio político. Distinto de **autor** (`maker`): el nombre concreto ("Municipalidad de Rosario"). Si el autor es una persona o un grupo sin organización, puede tener un link (`maker_url`: su sitio o LinkedIn). Si el sitio no da nombres, el autor es el nombre del sitio ("Municipios Argentinos"), según la regla de anónimos de `/metodologia#que-entra`.

**Organización** (`organizations`, ligada por `project_organizations`): quien hace proyectos, como entidad con página propia (`/organizacion/[slug]`). Distinta del **autor**, que es el crédito en texto libre y puede nombrar personas: "Equipo de la concejala Katia Blanc" es autor, sin organización. Un proyecto puede tener varias organizaciones (colaboraciones) y las personas no tienen. Su tipo (`kind`: Gobierno, ONG, Universidad, Emprendimiento, Comunidad, Espacio político u Organismo internacional) no es el mismo que el **quién lo hace** del proyecto.

**Estado** (`status`): si el proyecto sigue andando. Activo, Prototipo, Pausado, Sin novedades, Archivado o Sin revisar.

**En marcha**: un proyecto Activo o en Prototipo, que sigue andando. Es lo que cuenta para el desafío de las provincias (`src/lib/desafio.ts`). No confundir con "activos" de `/estadisticas`, que cuenta solo los Activo.

**Desafío de las provincias**: que cada provincia tenga al menos 3 proyectos en marcha. Se ve en la home, en `/estadisticas#desafio` y en la página de cada provincia que no llega.

**Historial de estados** (`project_status_changes`): cada cambio de estado de un proyecto, con el de antes, el nuevo y la fecha. Lo guarda un trigger, venga el cambio del panel, del robot de links o de una migración. Empieza el 11/12/2026: la primera fila de cada proyecto (con `from_status` vacío) es el estado que tenía ese día, o con el que entró si es posterior. No confundir con `moderation_log`, que es el historial de la moderación.

- _Sin novedades_: no hay señales recientes, pero tampoco de que terminó. También lo pone el robot de links después de tres fallas seguidas.
- _Sin revisar_: nadie lo chequeó todavía.
- _Archivado_: terminó. La ficha queda, y su descripción va en pasado.

**Verificada** (`reviewed_on`): la fecha en que alguien chequeó la ficha contra fuentes ("Revisado dic. 2026"). No tiene nada que ver con la moderación.

**Proyecto del mes** (`featured_month`): el destacado de cada mes, que también es el tema del newsletter.

**Artículo**: un texto propio que explica algo del tema del sitio con los datos del directorio (`/articulos/[slug]`, registro en `src/lib/articulos.ts`). Distinto de una **nota**, que es lo que publica la prensa: "las notas que hablan del sitio" son de otros, los artículos son nuestros.

**Insignia**: la imagen "Estamos en civictech.ar" (`/insignia.svg`) que un proyecto pone en su sitio con un link a su ficha.

## Lo que manda la gente

**Envío** (`project_submissions`): el mail, el nombre y el rol de quien sumó un proyecto. No se publica, y se borra 12 meses después de la decisión.

**Moderación** (`review`): pendiente, publicado o rechazado. Todo lo que manda la gente entra como _pendiente_ y solo se ve cuando alguien del panel lo _publica_. En `moderation_log` la acción queda como `publicar` / `rechazar` (verbo), no como el estado.

> Ojo: `review` (moderación), `status` (estado) y `reviewed_on` (verificada) suenan parecido y son tres cosas distintas.

**Aviso** (de una ficha): "Avisar un cambio" en la ficha. Alguien cuenta que el proyecto cerró, cambió el link, tiene datos mal o tiene novedades. En el código es _report_ (`project_reports`, `reportProject`). En la interfaz y en los textos, siempre "aviso".

**Problema**: un problema de una ciudad que todavía no tiene herramienta (`problems`, `/problemas`). Se vota, y quien sabe construir puede decir **"Yo lo encaro"** (`problem_takers`). La sección está cerrada hasta que `PROBLEMAS_ABIERTO` pase a `true`.

**Me sirvió**: el voto anónimo de un proyecto (`project_likes`). Lo identifica un id que genera el navegador y lo limita la IP (sin guardarla: `vote_hits` tiene un hash que cambia cada día).

## El panel

**Panel**: `/admin`, donde se modera y se editan las fichas. Se entra con un link por mail; no hay contraseñas.

**Admin**: quien puede entrar al panel (`admins`). Los avisos automáticos (errores, robots, envíos nuevos) van a `hola@` o a los admins.

**Robot de links**: el cron semanal que revisa que los links respondan y, de paso, borra los datos vencidos (`purge_old_data`).
