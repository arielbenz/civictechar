# civictech.ar

El mapa de la tecnología cívica argentina. Next.js 16 (App Router, Cache Components) + Postgres (Neon) + Tailwind 4.

## Arrancar en local

```bash
npm install
cp .env.example .env.local
```

**Opción A: sin base (modo demo).** Dejá `DATABASE_URL` vacío y corré `npm run dev`. Se ven los 76 proyectos del prototipo y el panel abre sin login, pero no se guarda nada.

**Opción B: con base.**

1. Levantá Postgres. Elegí una de dos:
   - Docker: `npm run db:up` y poné `DATABASE_URL=postgres://civictech:civictech@localhost:5432/civictech`.
   - Neon: creá un proyecto (o una rama `dev`) y pegá la connection string _pooled_.
2. Creá las tablas y cargá los proyectos: `npm run db:setup`.
3. Hacete admin: `npm run admin:add -- tu@mail.com "Ariel"`.
4. Corré `npm run dev` y entrá a http://localhost:3000/admin. Pedí el link: sin `BREVO_API_KEY`, el mail con el link aparece en la terminal.

| Script                                | Qué hace                                                                    |
| ------------------------------------- | --------------------------------------------------------------------------- |
| `npm run db:up`                       | Postgres 17 en Docker (`docker-compose.yml`)                                |
| `npm run db:migrate`                  | Aplica las migraciones de `db/migrations` que falten                        |
| `npm run db:setup`                    | Migraciones + datos iniciales (`db/seed.sql`), solo si la base está vacía   |
| `npm run admin:add -- email "Nombre"` | Agrega o actualiza un admin                                                 |
| `npm run validate`                    | Lint, formato y tests: correlo antes de abrir un PR (es lo mismo que el CI) |
| `npm test`                            | Tests con Vitest (`src/**/*.test.ts`)                                       |
| `npm run format`                      | Formatea todo con Prettier                                                  |

## Producción (Vercel + Neon)

1. Creá la base en Neon y corré `DATABASE_URL=… npm run db:setup` y `npm run admin:add` apuntando a ella.
2. En Vercel cargá `DATABASE_URL` (la pooled), `NEXT_PUBLIC_SITE_URL`, `BREVO_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY`.
3. En Brevo verificá el dominio `civictech.ar` (Senders, Domains & Dedicated IPs → Domains) para poder mandar desde `hola@civictech.ar`, y desactivá el bloqueo de IPs para las claves API (Seguridad → IP autorizadas): Vercel cambia de IP todo el tiempo y, si no, Brevo responde `401 unrecognised IP address` y no sale ningún mail.
4. El cron de `vercel.json` corre el robot de links los lunes a la mañana.
5. Mails entrantes: lo que llega a `hola@civictech.ar` lo reenvía Forward Email con registros DNS (MX y un TXT `forward-email=`). El DNS está en Vercel (Domains → civictech.ar), y el SPF tiene que incluir a Forward Email y a Brevo.

`main` está protegida: los cambios entran por PR y el CI (lint, formato, tests y build) tiene que pasar.

## Páginas

| Ruta                    | Qué es                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| `/`                     | Home: proyecto del mes, newsletter, mapa 3D con filtros, API                                           |
| `/provincia/[id]`       | La home con la provincia elegida, con título y descripción propios para Google                         |
| `/sumar`                | Formulario para sumar un proyecto (queda pendiente de moderación)                                      |
| `/colaborar`            | Formas de ayudar: sumar datos, meter código (link al repo) y difundir                                  |
| `/problemas`            | Problemas sin resolver. Por ahora "Próximamente" (ver `src/lib/flags.ts`)                              |
| `/proyecto-del-mes`     | Archivo con todos los proyectos del mes, del más nuevo al más viejo                                    |
| `/estadisticas`         | Estadísticas abiertas: proyectos por provincia (total y cada 100 mil habitantes), estado, quién y tema |
| `/recursos`             | Charlas, datos abiertos (con los portales provinciales de la base), guías y comunidad                  |
| `/legales`              | Privacidad, cookies y términos                                                                         |
| `/admin`                | Panel de moderación (login por link mágico, solo admins)                                               |
| `/admin/posts`          | Posts con #civictech que se muestran en la home (se eligen a mano)                                     |
| `/newsletter/baja`      | Baja del newsletter (link que va en cada mail)                                                         |
| `/api/proyectos`        | API pública en JSON (`/api/proyectos.json` también anda). Filtro: `?provincia=santa-fe`                |
| `/api/cron/check-links` | Robot semanal que revisa los links (Vercel Cron, ver `vercel.json`)                                    |

Todas las páginas públicas existen también en inglés bajo `/en` (`/en/sumar`, `/en/provincia/jujuy`, etc.).

## Cómo está armado

- `db/migrations/0001_init.sql`: tablas, vistas públicas (`public_projects`, `public_problems`) y funciones que validan lo que manda la gente y lo dejan como pendiente.
- `src/lib/db.ts`: conexión con `postgres` (postgres.js). `prepare: false` para que funcione con el pooler de Neon.
- `src/lib/data.ts`: lecturas con `"use cache"` y tags (`projects`, `problems`). El panel invalida con `updateTag` al publicar.
- `src/app/actions.ts`: server actions públicas (sumar, votar, newsletter). Si un formulario falla, devuelven también qué campos tienen el error, para marcarlos y llevar el foco ahí.
- `src/lib/turnstile.ts`: verifica el anti-spam de Cloudflare en los formularios públicos y en el login del panel. Sin `TURNSTILE_SECRET_KEY` no se chequea.
- `src/lib/link-check.ts`: lógica del robot de links. 401, 403 y 429 cuentan como vivo (el sitio rechaza al robot), una demora no suma falla y tres fallas seguidas pausan un proyecto Activo o Prototipo.
- `src/lib/auth.ts`: login del panel. Tokens de un solo uso que vencen a los 15 minutos, sesiones de 30 días en cookie `httpOnly`. En la base solo se guardan hashes.
- `src/lib/email.ts`: mails con Brevo (por HTTP, sin dependencias). Sin clave, los muestra en la terminal.
- `src/app/admin/`: panel de moderación. Al publicar o rechazar un proyecto le avisa por mail a quien lo mandó.
- **Idiomas**: las páginas públicas viven en `src/app/[lang]`. `src/proxy.ts` reescribe las rutas sin prefijo a `/es` (la URL no cambia) y redirige `/es/...` a la versión sin prefijo. Los textos están en `src/lib/dict/es.ts` y `en.ts` (TypeScript avisa si a `en.ts` le falta una clave). Las páginas del servidor usan `i18n(lang)`, los componentes del cliente `useI18n()`. Las descripciones de los proyectos quedan en castellano; los tipos, estados y temas conocidos se traducen. Cada página declara su versión en el otro idioma (`hreflang`) y el sitemap lista las dos.
- `src/proxy.ts`: además, si no hay cookie de sesión, `/admin` manda al login (en Next 16 `middleware` se llama `proxy`). El panel tiene su propio layout raíz: siempre en castellano y en modo claro.
- **Design system**: botones (`btn` + `btn-primary`, `btn-accent`, `btn-outline`, `btn-quiet`, `btn-ghost`, `btn-success`, `btn-danger`, `btn-toggle`…, con tamaños `btn-sm` y `btn-lg`), campos (`field`, `field-error`) y links (`link`, `link-quiet`) en `src/app/globals.css`, con hover, active, foco, deshabilitado y error resueltos ahí. Se ven todos juntos en `/design` (no se indexa). Para botones nuevos usá esas clases en vez de armar las clases a mano.
- **Modo oscuro**: sigue la preferencia del sistema, o lo que la persona elija con el botón del header (se guarda en `ct_theme`). Los colores son variables en `globals.css` (`--color-*` y `--map-*`); en oscuro se invierten tinta y fondo, así que los botones `bg-ink` usan `text-on-ink` y los `bg-accent`, `text-on-accent`.
- `src/lib/consent.ts` y `src/components/cookie-consent.tsx`: aviso de cookies. Google Analytics solo se carga cuando la persona acepta, y si después lo desactiva se borran las cookies `_ga`.
- Las fuentes (Inter y Space Grotesk) están alojadas en el sitio, así no hay pedidos a Google Fonts.
- Votos y "Me sirvió" usan un id anónimo guardado en `localStorage` (`ct_votos`).
- **Seguridad**: `next.config.ts` manda la CSP y las demás cabeceras. La CSP va sin nonces (con nonces se pierde el prerender parcial) y limita los orígenes a Google Tag Manager/Analytics, Cloudflare Turnstile y, en los previews, `vercel.live`. Si sumás un servicio que cargue algo en el navegador, agregalo ahí.
- **Accesibilidad**: cada página arranca con "Saltar al contenido" (va al `<main id="contenido">`). Lighthouse da 100 en modo claro y oscuro.
- **Tests**: `src/proxy.test.ts` (rutas por idioma, provincias y login), `src/lib/link-check.test.ts` (robot de links) y `src/lib/lib.test.ts` (funciones de textos, links y diccionarios).

## Actualizar la base

Si ya tenías la base creada, corré `npm run db:migrate`: la migración `0002_lang.sql` guarda el idioma de quien suma un proyecto o se suscribe, para escribirle en ese idioma.

La migración `0003_posts.sql` crea la tabla de posts de la barra "Lo que se dice de #civictech". Los posts se cargan en `/admin/posts` pegando el link de X: se leen con el oEmbed público de X (sin cuenta ni API paga). La barra aparece en la home cuando hay 4 posts visibles o más.

## Antes de publicar

- [x] Completar el responsable (nombre y ciudad) en `/legales`.
- [ ] Hacer revisar `/legales` por un abogado (incluye el párrafo sobre Google Signals, que está activado en Analytics).
- [ ] Registrar la base de datos ante la AAIP.
- [x] Activar Turnstile (anti-spam) en sumar, problemas, newsletter y el login del panel: las claves están en Vercel (solo Production).
- [x] Probar los mails de Brevo en producción: link de acceso al panel, aviso de moderación y bienvenida del newsletter.
- [x] Completar los 9 proyectos nacionales que venían sin descripción (migración `0004_nacionales.sql`).
- [ ] Revisar los proyectos "Sin revisar" (7 de 77 al 2/12/2026, issue #4) y sumar los links que faltan (23 sin link, issue #3). El 2/12 se cargaron 22 links y 8 estados con la migración `0009_links_y_estados.sql`; en los issues está lo que se encontró de cada uno de los que faltan.
- [ ] Probar el sitio con un lector de pantalla (VoiceOver o NVDA), sobre todo el mapa y los filtros (issue #6). Revisar los textos en inglés (issue #5).
- [ ] Cargar al menos 4 posts en `/admin/posts` para que aparezca la barra de #civictech en la home.
- [x] `robots.txt`, `sitemap.xml`, `llms.txt` y `security.txt` publicados.

## Después del lanzamiento

- [ ] Abrir Problemas sin resolver: poner `PROBLEMAS_ABIERTO` en `true` en `src/lib/flags.ts` y volver a sumar la página a `public/llms.txt`. Los 6 problemas iniciales ya están en la base (migración `0005_problemas_iniciales.sql`).
- [ ] Actualizar a TypeScript 7 y ESLint 10 cuando `eslint-config-next` los acepte (hoy sus plugins piden ESLint 9 y TypeScript menor a 6.1).
- [ ] Antes del 1/11/2027: renovar la fecha `Expires` de `public/.well-known/security.txt` (vence cada año).

## Contribuir

Mirá [CONTRIBUTING.md](CONTRIBUTING.md). Para sumar un proyecto no hace falta código: usá [civictech.ar/sumar](https://civictech.ar/sumar). Las vulnerabilidades se avisan en privado ([SECURITY.md](SECURITY.md)).

## Licencia

- **Código**: [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0). Podés usarlo, modificarlo y publicar tu propia versión, pero si la ponés en un sitio tenés que publicar el código con tus cambios, bajo la misma licencia.
- **Datos** de los proyectos y problemas: [CC BY-NC-SA 4.0](LICENSE-DATA.md), la misma que declaran `/legales` y la API. Citá "civictech.ar" como fuente, sin uso comercial y con la misma licencia.
- **Tipografías**: Inter y Space Grotesk, bajo [SIL Open Font License 1.1](https://openfontlicense.org).
- **Marca**: el nombre "civictech.ar", el logo y el dominio no entran en estas licencias. Si publicás un fork, usá otro nombre y otro logo.
