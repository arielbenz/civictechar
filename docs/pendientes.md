# Pendientes

Lo que falta hacer en civictech.ar que no es un issue de código. Los pendientes de código están en los [issues](https://github.com/arielbenz/civictechar/issues).

## Antes de difundir el sitio

- [x] Completar el responsable (nombre y ciudad) en `/legales`.
- [ ] Hacer revisar `/legales` por un abogado (incluye el párrafo sobre Google Signals, que está activado en Analytics).
- [ ] Registrar la base de datos ante la AAIP.
- [x] Activar Turnstile (anti-spam) en sumar, problemas, newsletter y el login del panel: las claves están en Vercel (solo Production).
- [x] Probar los mails de Brevo en producción: link de acceso al panel, aviso de moderación y bienvenida del newsletter.
- [x] Completar los 9 proyectos nacionales que venían sin descripción (migración `0004_nacionales.sql`).
- [ ] Revisar los proyectos "Sin revisar" (7 de 78 al 2/12/2026, issue #4) y sumar los links que faltan (23 sin link, issue #3). El 2/12 se cargaron 22 links y 8 estados con la migración `0009_links_y_estados.sql`; en los issues está lo que se encontró de cada uno de los que faltan.
- [ ] Probar el sitio con un lector de pantalla (VoiceOver o NVDA), sobre todo el mapa y los filtros (issue #6). Que alguien nativo lea los textos en inglés (ya tuvieron dos pasadas de corrección, en los PRs #28 y #32).
- [ ] Cargar al menos 4 posts en `/admin/posts` para que aparezca la barra de #civictech en la home.
- [x] `robots.txt`, `sitemap.xml`, `llms.txt` y `security.txt` publicados.

## Más adelante

- [ ] Abrir Problemas sin resolver: poner `PROBLEMAS_ABIERTO` en `true` en `src/lib/flags.ts` y volver a sumar la página a `public/llms.txt`. Los 6 problemas iniciales ya están en la base (migración `0005_problemas_iniciales.sql`).
- [ ] Actualizar a TypeScript 7 y ESLint 10 cuando `eslint-config-next` los acepte (hoy sus plugins piden ESLint 9 y TypeScript menor a 6.1).
- [ ] Antes del 1/11/2027: renovar la fecha `Expires` de `public/.well-known/security.txt` (vence cada año).
