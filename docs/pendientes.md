# Pendientes

Lo que falta hacer en civictech.ar que no es un issue de código. Los pendientes de código están en los [issues](https://github.com/arielbenz/civictechar/issues). Hacia dónde va el proyecto está en el [roadmap](roadmap.md).

## Antes de difundir el sitio

- [x] Completar el responsable (nombre y ciudad) en `/legales`.
- [ ] Hacer revisar `/legales` por un abogado (incluye el párrafo sobre Google Signals, que está activado en Analytics).
- [ ] Registrar la base de datos ante la AAIP.
- [x] Activar Turnstile (anti-spam) en sumar, problemas, newsletter y el login del panel: las claves están en Vercel (solo Production).
- [x] Probar los mails de Brevo en producción: link de acceso al panel, aviso de moderación y bienvenida del newsletter.
- [x] Completar los 9 proyectos nacionales que venían sin descripción (migración `0004_nacionales.sql`).
- [x] Revisar los proyectos "Sin revisar": al 8/12/2026 no queda ninguno (issue #4).
- [ ] Sumar los links que faltan: quedan 11 de 153 al 9/12/2026 (issue #3). Algunos no tienen sitio propio (apps de uso interno, proyectos terminados): en ese caso, anotarlo en la ficha en vez de buscar más.
- [ ] Probar el sitio con un lector de pantalla (VoiceOver o NVDA), sobre todo el mapa y los filtros (issue #6). Que alguien nativo lea los textos en inglés (ya tuvieron dos pasadas de corrección, en los PRs #28 y #32).
- [ ] Cargar al menos 4 posts en `/admin/posts` para que aparezca la barra de #civictech en la home.
- [x] `robots.txt`, `sitemap.xml`, `llms.txt` y `security.txt` publicados.

## Search Console

- [ ] Sumar `https://civictech.ar/feed.xml` en Sitemaps (la API no deja hacerlo: hay que entrar a mano).
- [x] Pedir la indexación de las páginas principales: hecho el 14 y el 18/12/2026 (provincias, temas, artículos, `/datos` y `/quienes-somos`). `/temas`, `/organizaciones` y `/metodologia` ya estaban indexadas.

## Datos abiertos

- [x] Conectar el repo con [Zenodo](https://zenodo.org) para que cada copia mensual del directorio tenga un DOI y se pueda citar. Entrar con la cuenta de GitHub, ir a _GitHub_ en el menú de la cuenta, activar `arielbenz/civictechar` y correr una vez _Actions → Datos mensuales → Run workflow_: el release que se publica aparece en Zenodo con su DOI. Después, sumar el DOI al README. Hecho el 9/12/2026: DOI 10.5281/zenodo.24990587. La primera versión en Zenodo (`datos-2026-12`) guardó el código y no los datos; si querés que no confunda, se le puede corregir el título y el tipo a mano en Zenodo.

## Monitoreo

- [ ] Sumar un monitor externo de que el sitio responde. Los avisos de error salen del propio sitio y el inicio del panel muestra si el robot de links dejó de correr, pero si se cae Vercel entero no avisa nadie. Con [UptimeRobot](https://uptimerobot.com) (gratis): crear una cuenta, _Add New Monitor_ → HTTP(s), URL `https://civictech.ar/`, cada 5 minutos, y en _Alert Contacts_ el mail de quien tiene que enterarse. Si querés que avise también cuando la página carga pero sin datos, elegí _Keyword_ y la palabra `Cota Cero` (una ficha que siempre está en la home).

## Más adelante

- [ ] Abrir Problemas sin resolver: poner `PROBLEMAS_ABIERTO` en `true` en `src/lib/flags.ts` y volver a sumar la página a `public/llms.txt`. Los 6 problemas iniciales ya están en la base (migración `0005_problemas_iniciales.sql`).
- [ ] Actualizar a TypeScript 7 y ESLint 10 cuando `eslint-config-next` los acepte (hoy sus plugins piden ESLint 9 y TypeScript menor a 6.1).
- [ ] Antes del 1/11/2027: renovar la fecha `Expires` de `public/.well-known/security.txt` (vence cada año).
