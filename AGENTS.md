<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## civictech.ar

### Cómo trabajar

- `main` está protegida: cada cambio va en una rama con PR, y el CI ("check": lint, formato, tests, build y prueba de humo) tiene que pasar. Antes de abrir el PR, correr `npm run validate`. La prueba de humo (`scripts/smoke.mjs`) pide las rutas principales al build de demo: si se suma una página importante, agregarla ahí.
- Para links absolutos (mails, feed, sitemap) usar `SITE` de `src/lib/site.ts`, nunca otra copia de `NEXT_PUBLIC_SITE_URL`.
- Commits, PRs, comentarios y textos van en castellano rioplatense (vos, "sumá", "mirá").
- Si hay cambios sin commitear de otra persona, agregar al commit solo los archivos propios, nombrándolos uno por uno.
- El cuerpo de cada PR lleva **Summary** (lo mínimo para entender el cambio: un árbol, un antes y después o un diagrama), **Evidence** (antes y después: salida de los tests, capturas, consultas) y **Merge Danger**: si se puede deshacer (_two-way_) o no (_one-way_: una migración que borra datos, un mail que sale) y qué alcanza. Si lleva migración, decirlo arriba de todo.
- Las palabras del sitio (ficha, aviso, moderación, estado…) y en qué se diferencian están en `GLOSSARY.md`: usarlas igual en la interfaz, el código y los PRs. El porqué de las decisiones de fondo (modo demo, migraciones a mano, CSP, login, IA, borrado de datos, licencia de los datos) está en `docs/adr`: leer la que corresponda antes de cambiar algo de eso.

### Idiomas

- Castellano sin prefijo (`/sumar`) e inglés bajo `/en` (`/en/sumar`). Todas las páginas viven en `src/app/[lang]` y `src/proxy.ts` reescribe las rutas sin prefijo a `/es`. Para los links usar `lp()` / `href()` de `src/lib/i18n.ts`.
- Cada texto nuevo o cambiado va en `src/lib/dict/es.ts` y `en.ts` a la vez.
- El texto legal está en `src/app/[lang]/legales/legal-es.tsx` (la versión que vale) y `legal-en.tsx` (traducción): cambiar los dos.

### Estilos

- Tailwind v4 con los colores del tema definidos en `src/app/globals.css` (`text-ink`, `text-muted`, `bg-soft`, `border-line`…). Usar siempre esos tokens: el modo oscuro cambia sus valores, así que un color fijo (`#…`) queda mal en oscuro.

### Base de datos

- Postgres. Las migraciones van numeradas en `db/migrations` y se aplican a mano con `npm run db:migrate`: el deploy de Vercel no las corre. Al agregar una, avisar en el PR que hay que correrla en producción (Neon) **antes del merge**: el build de Vercel lee la base, y si el código pide una columna que todavía no existe, el deploy falla (pasó con #110, mergeado un minuto antes de correr la `0035`).
- `npm run db:migrate` lee primero `.env.local` (la base local) y después `.env` (Neon), así que sin más corre contra la local. Para producción, pasar la URL de Neon en el entorno, que tiene prioridad: `DATABASE_URL="<url de Neon>" npm run db:migrate`. Después confirmar en Neon que quedó en `schema_migrations`: si falta una columna, el build de Vercel falla.
- Sin `DATABASE_URL` el sitio corre en modo demo con datos de ejemplo (así corre el build del CI).
- Las funciones SQL tienen tests en `db/tests` (`npm run test:db`, corren en el CI contra un Postgres propio; ver `db/tests/README.md`). Si cambiás una función o sumás una con reglas, sumá el test. `npm run db:setup` arma una base nueva desde cero.

### Analytics y cookies

- Google Tag Manager (`GTM-MRW9PFPP`, configura GA4 `G-TDY3C4L6N2`) se carga solo si la persona acepta las cookies (`src/components/cookie-consent.tsx`) y solo en el dominio de producción (`civictech.ar` y `www.civictech.ar`, lista `PROD_HOSTS`): en local y en las previews de Vercel no carga, así no ensucian los datos de GA4. Para probarlo hay que mirarlo en civictech.ar. El arranque tiene que ser el snippet de Google tal cual, con `gtag('js', new Date())`: con el `gtm.start` clásico el contenedor carga pero no manda datos.

### Servicios externos

- El DNS de civictech.ar está en Vercel (Domains → civictech.ar). Los mails salen por Brevo desde `hola@civictech.ar` (dominio autenticado; si un envío falla, el sitio no lo muestra: mirar los logs de Brevo). Lo que llega a `hola@` lo reenvía Forward Email con registros DNS. El SPF tiene que incluir a los dos.
- Los errores del servidor les llegan por mail a los admins (`src/instrumentation.ts`, `src/lib/error-alerts.ts`), como mucho uno por hora por error distinto; el registro está en la tabla `error_alerts`. El detalle completo sigue en los logs de Vercel (buscar por el digest del mail).
- El asistente de IA del panel (`src/lib/ai.ts`) usa la API de Anthropic con `ANTHROPIC_API_KEY`. Solo propone: nada se publica sin que lo apruebe quien modera, y al modelo no se le mandan el mail ni el nombre de quien sugirió el proyecto. Si se le mandan datos nuevos, actualizar el texto legal.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
