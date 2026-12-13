# Sitio web: stack y lecciones de civictech.ar

Decisiones que funcionaron y trampas que ya pisamos, por tema. Cada punto: qué hacer y por qué. Adaptar al proyecto; si algo no aplica, se saltea.

## Base: Next.js + Tailwind

- **Next.js (App Router) cambia rápido**: antes de escribir código, leer la guía que corresponde en `node_modules/next/dist/docs/` y hacer caso a los avisos de deprecación. Para los tipos de las rutas nuevas: `npx next typegen`.
- **`cacheComponents` + prerender parcial**: `connection()` antes de usar `new Date()` en un componente del servidor; `"use cache"` + `cacheTag` en las lecturas, `updateTag` dentro de las server actions para refrescar.
- **Archivos `"use server"`**: todo lo que exportan es una acción pública. Los helpers van en un módulo aparte con `import "server-only"`.
- **Tailwind v4 con tokens** en `globals.css` (`text-ink`, `text-muted`, `bg-soft`, `border-line`…): siempre tokens, nunca colores fijos, así el modo oscuro anda solo.
- **Modo demo**: sin `DATABASE_URL`, el sitio corre con datos de ejemplo en un JSON. Así compila en el CI y se puede probar sin base. Cada migración de datos se refleja también en el JSON de demo (sin reordenarlo).
- **Lo pesado, recién cuando hace falta**: el anti-spam (Turnstile) carga con el primer foco en el formulario; las librerías de terceros con `import()` dinámico.
- **Prueba de humo en el CI** (`scripts/smoke.mjs`): después del build de demo, pide las rutas principales y revisa código y un texto de cada una. Atrapa lo que el build no ve (caché, prerender, datos). Cada página importante nueva se suma ahí.
- **Páginas de error propias**: `[lang]/error.tsx` (en el idioma de la URL, con `retry()` y el `digest` como código para buscar en los logs) y `global-error.tsx` (su propio `<html>`/`<body>`, importa `globals.css`, idioma con `usePathname()` y el tema elegido aplicado a mano). Sin ellas se ve la pantalla genérica de Next, en inglés. Para probarlas, un componente temporal que tira un error y no se commitea.
- **Tipos viejos de otra rama**: si `tsc` falla con rutas que no existen en la rama actual, es `.next/types` de un build anterior: `rm -rf .next/types`.
- **La prueba de humo no chequea 404 de slugs dinámicos**: con `next start`, el primer pedido a un slug que no existe puede responder 200 antes de resolver el `notFound()`.
- **El bloque de Next en `AGENTS.md`**: `next dev` y `next build` le agregan un bloque de avisos ("Next.js upgrade reminders"), y vuelve cada vez que se borra. Dejarlo sin commitear y no meterlo en PRs que no tienen nada que ver; si el PR toca `AGENTS.md`, pasar al índice solo el cambio propio (ver **Commitear solo lo propio** en `SKILL.md`).
- **Prerender parcial y `searchParams`**: leer `searchParams` en la página la vuelve dinámica entera. Para estado en la URL de una página prerenderada (`?pagina=2`), leerlo en el cliente.
- **`useEffect` no puede devolver una Promise**: `return el.scrollIntoView()` rompe la página en Chrome reciente, donde `scrollIntoView` devuelve una Promise y React la trata como cleanup. Llamarlo sin `return`. En civictech.ar tiró la home en el celular (#146 → #147).
- **`scroll-behavior: smooth` en `html`**: los scroll programáticos que tienen que ser inmediatos (restaurar posición, compensar algo que cambió de alto) van con `behavior: "instant"`.

## Idiomas

- Páginas en `app/[lang]`; el castellano sin prefijo (`/sumar`) y el inglés en `/en/sumar`. Un `proxy.ts` reescribe lo que no tiene prefijo a `/es` y redirige `/es/...` a la versión sin prefijo.
- Todo texto en `dict/es.ts` y `dict/en.ts` a la vez; links con un helper `lp(lang, path)`. Nada de texto escrito a mano en los componentes (pasó con los ejemplos de un formulario: quedaron en castellano en la versión en inglés).
- **Ojo con `nextUrl.clone()`** en el proxy: conserva la barra final al armar la URL; para redirigir `/pagina/` → `/pagina` usar `new URL(request.url)`.

## Base de datos (Postgres en Neon)

- `postgres` (postgres.js) con transacciones `db().begin(...)`.
- Migraciones SQL numeradas en `db/migrations`, aplicadas por un script que anota cada una en `schema_migrations` **en la misma transacción**. El deploy no las corre. `npm run db:migrate` lee `.env.local` (base local en Docker) y después `.env`; para producción, la URL en el entorno: `DATABASE_URL="<url>" npm run db:migrate`. Si a producción le falta una columna, el build del hosting falla.
- **`db:setup` tiene que andar en una base vacía**, y el CI lo prueba: un servicio `postgres` en el workflow, `npm run db:setup` y después los tests de la base. Si hay un seed que es una foto de los datos, se carga en el mismo punto en que se cargó en producción (justo después de la primera migración), no al final: las migraciones de datos lo actualizan y algunas lo necesitan.
- **Tests de las funciones SQL** (`db/tests`, `npm run test:db`): cada test corre en una transacción que se deshace al final, y los errores esperados van en un savepoint. Ahí viven reglas que el modo demo no prueba (moderación, plazos de borrado, límites). Para comprobar que un test sirve, reintroducir el error a propósito y ver que falle.
- Updates de datos con guarda (`where campo is null`, `where status = '…'`) para no pisar lo que se cargó a mano.
- **Un cambio directo en la base no refresca el caché**: lo que entra por migración no pasa por `updateTag`, y las páginas con `"use cache"` siguen mostrando lo viejo hasta que vence el `cacheLife` o alguien guarda algo desde el panel. Avisarlo al correr una migración de datos.
- **Serverless**: límites, "ya avisamos" y deduplicaciones viven en la base, no en memoria (cada pedido puede correr en otra instancia). Para reclamar algo una sola vez: `insert ... on conflict do nothing returning`.

## Datos abiertos

- **Licencia de los datos decidida temprano, mirando de dónde vienen**: si parte salió de una fuente con ShareAlike (CC BY-SA, BY-NC-SA), la obliga. Dejarla en una ADR.
- API en JSON y CSV. El CSV con BOM (para que Excel lea los acentos) y con las celdas que empiezan con `=`, `+`, `-` o `@` escapadas (inyección de fórmulas).
- **Copia mensual citable en Zenodo**: la integración con GitHub archiva el código del commit del release, no los archivos adjuntos. Los datos van en una rama huérfana (`datos`) con su `README`, `LICENSE` y un `.zenodo.json` (tipo `dataset`, licencia, autores), y el release se crea desde ese commit.

## SEO y para compartir

- `pageMeta()` con canonical, `hreflang` (es-AR, en, x-default) y el feed RSS en `alternates.types`.
- **Imagen Open Graph generada por página**, y la principal con **URL versionada** (un hash de los números que muestra): X y otros cachean la imagen por URL.
- **Títulos de 60 caracteres como máximo, con la marca incluida**, y descripciones de 155 como máximo: armarlos con candidatos del más completo al más corto, y sacar la marca antes que el tema o el lugar. Las descripciones cortas se completan con quién lo hace y dónde. Todo con tests.
- **Páginas por tema** (además de por lugar): cada una con su texto propio, no solo un listado filtrado.
- `sitemap.ts` (las páginas vacías van con noindex y fuera del sitemap), `robots.ts`, JSON-LD, `llms.txt` al día y un feed RSS.
- Verificar con Lighthouse (accesibilidad, buenas prácticas, SEO) y Search Console.

## Formularios y anti-spam

- Server actions con validación del lado del servidor y errores en el idioma de la página. Las reglas de cada formulario, como **funciones puras en su propio módulo** (`validate.ts`) con tests: no adentro de la acción.
- **Un archivo `"use server"` por tema** y nada más que acciones: todo lo que exporta es una acción pública. Lo compartido (tipo de resultado, `fail`, `ok`) va a `src/lib`.
- Cloudflare Turnstile en modo "interaction-only", cargado recién cuando alguien toca el formulario. Distinguir "es un robot" de "Turnstile no responde" (tiempo máximo): son mensajes distintos, y en el login del panel ninguno de los dos deja pasar.
- **Votos anónimos** (el id de votante lo genera el navegador): límite por IP guardando solo un hash con una sal secreta que cambia cada día, y borrado a las 24 horas.
- **Formularios largos**: borrador en `localStorage` (con aviso de que se recuperó y botón para empezar de cero), aviso si el nombre o el link ya están cargados (con link a lo existente, sin bloquear) y "(opcional)" en lo que no es obligatorio.

## Mails (Brevo)

- Envío por la API transaccional de Brevo; sin clave, el mail se imprime en la terminal (sirve para probar el login en local). Si un envío falla, el sitio no lo muestra: mirar los logs de Brevo.
- **HTML + texto plano** siempre. Marco compartido en un módulo (`mail-html.ts`): tablas y estilos en línea, ancho 600, colores de la marca fijos (el mail no tiene los tokens). **Escapar todo** lo que viene de la base y enlazar solo `http(s)`. Gmail no muestra SVG: para imágenes, PNG (la imagen Open Graph sirve de cabecera).
- **Links de un solo uso** (confirmar, darse de baja, entrar): llevan a una página con un botón, nunca actúan con el GET. Los servicios de mail abren solos los links para revisarlos.
- **Newsletter**: doble confirmación (con límite de un mail cada 10 minutos por dirección), `List-Unsubscribe` + `List-Unsubscribe-Post` (baja en un clic), registro por envío para reintentar solo a quienes fallaron, y prueba al admin antes de mandar.
- **Cada envío avisa a dos lados**: a quienes moderan (con el link al panel, para que nada quede pendiente días) y a quien lo mandó (que llegó y qué sigue). Se mandan con `after()` de `next/server`: el formulario responde sin esperar al mail.
- Para probar envíos sin mandar mails reales: un servidor HTTP falso que guarda cada pedido en un archivo, apuntando la URL de Brevo ahí **solo durante la prueba** (no se commitea).

## Cookies y analítica

- Aviso de cookies propio; la analítica (GTM/GA4 u otra) se carga **solo** si la persona acepta. Al revocar: borrar sus cookies y recargar.
- **Analítica solo en el dominio de producción**: una lista `PROD_HOSTS` y `useSyncExternalStore` (en el servidor, `false`) para leer `location.hostname`. Si no, local y las previews de Vercel ensucian los datos. Dejarlo dicho en `AGENTS.md`: para probar la analítica hay que mirar el sitio de verdad.
- **El aviso de cookies no empuja la página**: va fijo abajo, sin achicar el hero (en civictech.ar eso dio CLS). Su alto en `--consent-h` (con `ResizeObserver`), usado en `body { padding-bottom }` y en `html { scroll-padding-bottom }`, así el foco con teclado no queda tapado. En el DOM, antes del contenido, para que sea lo segundo al tabular; al elegir, el foco pasa al contenido principal. Con un modal abierto, se oculta.
- GTM: el arranque tiene que ser el snippet de Google tal cual, con `gtag('js', new Date())`; con el `gtm.start` clásico el contenedor carga pero no manda datos.
- **Tokens en las URLs** (confirmar, baja): sacarlos antes de mandar cualquier evento o aviso a un tercero.
- CSP sin nonces (con nonces se pierde el prerender parcial): limitar de dónde se cargan scripts, frames y conexiones. Si un tercero necesita conexión, mejor reenviarlo por el propio dominio con `rewrites`.
- **Imágenes de otros sitios servidas desde el propio dominio** (logos, favicons): una ruta así puede devolver un SVG con scripts. Darle su propia CSP en `next.config` (`default-src 'none'; style-src 'unsafe-inline'; sandbox`), declarada después de la general para que la pise, más `nosniff`.

## Panel de admin y login

- Login sin contraseña con link por mail, endurecido: el link vale 15 minutos, una vez y **solo en el navegador donde se pidió** (cookie de nonce); se confirma con un botón; límite de pedidos (3 cada 15 minutos); sesión con vencimiento por inactividad (7 días) y máximo (30); mail de aviso por cada entrada nueva; página para ver y cerrar sesiones.
- **Cookies**: se identifican por nombre, no por path; no se puede borrar y crear la misma con distinto path en una respuesta. Si cambia el path, cambiar el nombre.
- Panel con barra lateral en un layout (navega sin recargar), `loading.tsx`, y siempre en modo claro.
- Historial de moderación, edición de lo publicado y, si hay IA, que solo proponga: nada se publica sin aprobación, y al modelo no se le mandan datos personales (si se le mandan datos nuevos, actualizar el texto legal).
- **IA**: antes de elegir modelo, SDK u opciones, consultar el skill `claude-api` (los modelos y las opciones cambian; no copiar lo que se usó en otro proyecto). Respuestas estructuradas con un esquema y saneadas antes de mostrarse.

## Robots y avisos

- Crons de Vercel protegidos con `CRON_SECRET` (responden 401 sin el header).
- Robot semanal de links: marca después de varias fallas seguidas, avisa si un link termina en otro dominio (dominio vencido = spam) y si un link caído vuelve. No reactiva solo: que responda no dice que el proyecto siga.
- Errores del servidor por mail con `onRequestError` en `src/instrumentation.ts`: uno por hora por error distinto (agrupado ignorando números e ids, registrado en la base), sin parámetros en la URL, ignorando `redirect`/`notFound`.
- Recordatorios a los admins de tareas periódicas (por ejemplo, elegir el destacado del mes y mandar el newsletter).

## Legal

- Texto legal en los dos idiomas (el de castellano es el que vale). Cada proveedor que recibe datos (hosting, mails, analítica, anti-spam, IA) figura con su país, y cada cookie en la tabla con su duración. Actualizar la fecha con cada cambio.
- **Cada plazo de "cuánto tiempo los guardamos" tiene que tener código que lo cumpla**: una función SQL de limpieza que llama un cron (por ejemplo, el robot semanal) y devuelve cuánto borró. La baja del newsletter borra el mail en el momento. Para las estadísticas quedan solo fechas o contadores, sin datos personales.
- **Ojo con `on delete cascade`** al borrar datos personales: puede llevarse filas que se usaban para contar (por ejemplo, los envíos de cada edición). Antes de borrar, pasar esas cuentas a un contador.

## UI y UX

- Probar cada pantalla en escritorio y a 390 px, también en modo oscuro; en celular, que el contenido principal no quede debajo de pantallas de filtros o mapas (plegar, achicar).
- **Encabezado en el celular en una sola fila** (logo, la acción principal y un menú); el menú se cierra con Escape, al tocar afuera y al elegir un link. Áreas táctiles de 24 px como mínimo, también en las migas de pan y los links sueltos.
- Textos para pantallas táctiles con `@media (hover: hover)` (nada de "pasá el mouse" en el celular).
- **Nada de `title` para explicar algo**: no anda en el celular ni con teclado. Tooltip propio con `role="tooltip"` y `aria-describedby`, que abre con foco y con toque.
- **Modales**: foco atrapado adentro (contando solo lo visible), Escape cierra y el foco vuelve a donde estaba. Lo que está oculto pero en el DOM (una barra que se esconde), con `inert`. En el celular, alto máximo en `dvh` y una sola acción principal.
- **Mapas con regiones chicas**: agrandar el área de toque solo de las que de verdad son chicas (en civictech.ar, Tucumán y el círculo de CABA). Un área grande en una región mediana les roba los toques a las vecinas (Salta se quedaba con el 72 % de los de Jujuy). Probarlo tocando los bordes, no solo el centro. Cada color de la escala del mapa tiene que contrastar contra el fondo y entre sí, también en oscuro.
- **Al tocar algo que cambia otra parte de la pantalla** (el mapa filtra la lista, una ✕ vuelve al país): llevar a la vista lo que cambió, pero solo si quedó afuera, y sin saltos grandes.
- **"Ver 12 más" mejor que paginar** en listados que se recorren: suma tarjetas debajo, el foco pasa a la primera nueva y el estado queda en la URL para volver.
- **Filtros en el celular plegados** detrás de un botón "Filtros" que no se mueve de lugar al abrir; "Sacar los filtros" solo cuando hay alguno puesto.
- **Textos de estado que no se cortan**: "Pausado · revisado dic 2026" puede ir en dos líneas, pero no truncado. Lo que se ve es el nombre accesible (sin `aria-label` distinto).
- **Rutas de imágenes que pueden no existir** (logos): responder 204 y no 404, así la consola no se llena de errores.
- **Avisos que se abren solos** (newsletter, encuestas): los disparadores (scroll, segunda página) siguen escuchando después de cerrarlos. Mirar si ya se cerró o se completó **en cada disparo**, no solo al montar.
- **Links con flecha** ("Ver más →"): la flecha en un `<span>` inline-block, separada con margen y no con un espacio (el espacio se subraya), y el link sin `flex` (en un contenedor flex el subrayado pasa a todos los hijos). Al pasar el mouse la → se corre un poco a la derecha y la ↗ (sale del sitio) en diagonal.
- **Texto que rota en un título** (una palabra que cambia cada tantos segundos): cada palabra en una franja más alta que la ventana visible, o las letras que bajan de la línea (j, y, q, g) de la anterior se ven arriba de la siguiente.
- Tailwind v4: `wrap-break-word` en vez de `break-words`.
- Ejemplos en los campos con "Ej.:" para que no parezcan datos cargados.
- Favicons como logo solo del sitio propio del proyecto: si el link es a GitHub, Google Play, Telegram o el Internet Archive, iniciales.
- Las capturas de página completa no sirven si hay contenido que se dibuja al entrar en pantalla: capturar de a una pantalla con scroll.

## Investigación con agentes

Para cargar o corregir datos del mundo real (proyectos, links, estados, logos):

- Un agente por tema, con reglas estrictas en el pedido: evidencia con URL y fecha para cada dato, qué cuenta como prueba y qué no (un nombre parecido no alcanza), qué valores son válidos, y "si no hay evidencia, dejarlo como está". Que escriba los resultados en un archivo y nunca toque la base ni el repo.
- Antes de usar lo que trae, verificar uno mismo los hallazgos que más pesan: abrir el link, consultar la API, mirar la imagen. Lo dudoso queda afuera y se cuenta en el PR.
- Los cambios van en una migración con guardas y con un comentario de evidencia por dato.

## Mantenimiento (cada tanto, o ante "buscá mejoras")

Recorrer y anotar qué se encontró:

- Dependencias: `npm outdated` y `npm audit` (las versiones mayores, de a una y en su propio PR).
- Lighthouse en celular (home, una ficha, un formulario) y una medición de rendimiento con el procesador y la red limitados.
- Search Console: qué páginas aparecen, sitemap sin errores, páginas nuevas indexadas.
- Links internos rotos: recorrer todo el sitio siguiendo los links.
- La versión en inglés: buscar textos que quedaron en castellano.
- Pantallas en escritorio, a 390 px y en modo oscuro.
- Datos: fichas incompletas, estados viejos, links que redirigen a otro dominio.
- Texto legal contra el código: cada dato que dice que se borra, ¿se borra? Cada proveedor que recibe datos, ¿figura?
- Flujos de punta a punta: cuando alguien manda algo, ¿a quién le llega un aviso? Si una página falla, ¿qué se ve?
- Documentación contra el código: `docs/arquitectura.md` y los pendientes envejecen rápido (archivos que se mudaron, números viejos). Corregir o podar.
- Contraste en Lighthouse: si falla sobre un texto animado, puede ser un falso positivo de la animación a mitad de camino.
- Una vuelta de `/impeccable critique` sobre las páginas principales (ver **Críticas de diseño en tandas** en `SKILL.md`), mirando la tendencia del puntaje contra la vuelta anterior.
