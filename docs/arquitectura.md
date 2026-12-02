# Cómo está armado civictech.ar

El detalle de cada parte del código. El resumen está en el [README](../README.md#cómo-está-armado), y las convenciones para trabajar en el repo, en [AGENTS.md](../AGENTS.md).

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
- **Tests** (Vitest, `npm test`): `src/proxy.test.ts` (rutas por idioma, provincias y login) y, en `src/lib`, `link-check.test.ts` (robot de links), `cities.test.ts` (cada ciudad cae dentro de su provincia), `stats.test.ts` (números de `/estadisticas`), `seo.test.ts` (datos estructurados) y `lib.test.ts` (textos, links y diccionarios).
- **Posts de X**: los posts de la barra "Lo que se dice de #civictech" se cargan en `/admin/posts` pegando el link de X: se leen con el oEmbed público de X (sin cuenta ni API paga). La barra aparece en la home cuando hay 4 posts visibles o más.
