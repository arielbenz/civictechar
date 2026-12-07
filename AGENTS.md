<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## civictech.ar

### Cómo trabajar

- `main` está protegida: cada cambio va en una rama con PR, y el CI ("check": lint, formato, tests y build) tiene que pasar. Antes de abrir el PR, correr `npm run validate`.
- Commits, PRs, comentarios y textos van en castellano rioplatense (vos, "sumá", "mirá").
- Si hay cambios sin commitear de otra persona, agregar al commit solo los archivos propios, nombrándolos uno por uno.

### Idiomas

- Castellano sin prefijo (`/sumar`) e inglés bajo `/en` (`/en/sumar`). Todas las páginas viven en `src/app/[lang]` y `src/proxy.ts` reescribe las rutas sin prefijo a `/es`. Para los links usar `lp()` / `href()` de `src/lib/i18n.ts`.
- Cada texto nuevo o cambiado va en `src/lib/dict/es.ts` y `en.ts` a la vez.
- El texto legal está en `src/app/[lang]/legales/legal-es.tsx` (la versión que vale) y `legal-en.tsx` (traducción): cambiar los dos.

### Estilos

- Tailwind v4 con los colores del tema definidos en `src/app/globals.css` (`text-ink`, `text-muted`, `bg-soft`, `border-line`…). Usar siempre esos tokens: el modo oscuro cambia sus valores, así que un color fijo (`#…`) queda mal en oscuro.

### Base de datos

- Postgres. Las migraciones van numeradas en `db/migrations` y se aplican a mano con `npm run db:migrate`: el deploy de Vercel no las corre. Al agregar una, avisar que hay que correrla en producción (Neon) antes o junto con el merge.
- `npm run db:migrate` lee primero `.env.local` (la base local) y después `.env` (Neon), así que sin más corre contra la local. Para producción, pasar la URL de Neon en el entorno, que tiene prioridad: `DATABASE_URL="<url de Neon>" npm run db:migrate`. Después confirmar en Neon que quedó en `schema_migrations`: si falta una columna, el build de Vercel falla.
- Sin `DATABASE_URL` el sitio corre en modo demo con datos de ejemplo (así corre el build del CI).

### Analytics y cookies

- Google Tag Manager (`GTM-MRW9PFPP`, configura GA4 `G-TDY3C4L6N2`) se carga solo si la persona acepta las cookies (`src/components/cookie-consent.tsx`). El arranque tiene que ser el snippet de Google tal cual, con `gtag('js', new Date())`: con el `gtm.start` clásico el contenedor carga pero no manda datos.
- PostHog (`src/lib/posthog.ts`) también arranca solo con el consentimiento, y solo si está `NEXT_PUBLIC_POSTHOG_KEY`. Los eventos van por `/ingest` (reenvío en `next.config.ts`, excluido del proxy) y `posthog-scrub.ts` les saca los tokens de las URLs y descarta lo de `/admin`: si se suma una página con datos personales en la URL, agregar el parámetro ahí.

### Servicios externos

- El DNS de civictech.ar está en Vercel (Domains → civictech.ar). Los mails salen por Brevo desde `hola@civictech.ar` (dominio autenticado; si un envío falla, el sitio no lo muestra: mirar los logs de Brevo). Lo que llega a `hola@` lo reenvía Forward Email con registros DNS. El SPF tiene que incluir a los dos.
- El asistente de IA del panel (`src/lib/ai.ts`) usa la API de Anthropic con `ANTHROPIC_API_KEY`. Solo propone: nada se publica sin que lo apruebe quien modera, y al modelo no se le mandan el mail ni el nombre de quien sugirió el proyecto. Si se le mandan datos nuevos, actualizar el texto legal.
