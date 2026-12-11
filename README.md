# civictech.ar

[![CI](https://github.com/arielbenz/civictechar/actions/workflows/ci.yml/badge.svg)](https://github.com/arielbenz/civictechar/actions/workflows/ci.yml)
[![Código: AGPL-3.0](https://img.shields.io/badge/c%C3%B3digo-AGPL--3.0-blue)](LICENSE)
[![Datos: CC BY-NC-SA 4.0](https://img.shields.io/badge/datos-CC%20BY--NC--SA%204.0-blue)](LICENSE-DATA.md)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24990587.svg)](https://doi.org/10.5281/zenodo.24990587)
[![Good first issues](https://img.shields.io/github/issues/arielbenz/civictechar/good%20first%20issue?label=good%20first%20issues)](https://github.com/arielbenz/civictechar/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

**[civictech.ar](https://civictech.ar)** es el mapa de la tecnología cívica argentina: un directorio abierto de mapas, alertas, archivos y herramientas que vecinos, organizaciones, universidades y gobiernos hicieron para su ciudad o su provincia.

Sirve para encontrar qué existe en cada provincia, ver si sigue vivo y sumar lo que falta. Cada proyecto se revisa antes de publicarse, y un robot chequea todas las semanas que los links respondan. Está en castellano y en inglés.

[![El mapa de civictech.ar con los proyectos por provincia](docs/mapa.jpg)](https://civictech.ar)

## Índice

- [Cómo ayudar sin programar](#cómo-ayudar-sin-programar)
- [Usar los datos](#usar-los-datos)
- [Arrancar en local](#arrancar-en-local)
- [Cómo está armado](#cómo-está-armado)
- [Páginas](#páginas)
- [Producción](#producción-vercel--neon)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

## Cómo ayudar sin programar

- **Sumá un proyecto** que falte con el formulario de [civictech.ar/sumar](https://civictech.ar/sumar). No hace falta que sea tuyo.
- **Pasanos un link.** Hay proyectos publicados sin link: si conocés el sitio o la app de alguno, dejalo en el [issue #3](https://github.com/arielbenz/civictechar/issues/3).
- **Contanos si un proyecto sigue vivo.** Los que figuran "Sin revisar" están en el [issue #4](https://github.com/arielbenz/civictechar/issues/4).
- **Difundilo** entre periodistas, docentes, organizaciones y gente que hace cosas para su ciudad.

Más formas de ayudar en [civictech.ar/colaborar](https://civictech.ar/colaborar).

## Usar los datos

Todo el directorio está disponible como JSON y CSV, sin registro. Qué trae cada campo, ejemplos y cómo citarlo: [civictech.ar/datos](https://civictech.ar/datos).

```bash
curl https://civictech.ar/api/proyectos.json
curl "https://civictech.ar/api/proyectos.json?provincia=santa-fe"
curl -o proyectos.csv https://civictech.ar/api/proyectos.csv
```

Para citar una versión fija: el día 1 de cada mes se publica una copia en JSON y CSV en la rama [`datos`](https://github.com/arielbenz/civictechar/tree/datos) y en Zenodo, con DOI. [10.5281/zenodo.24990587](https://doi.org/10.5281/zenodo.24990587) apunta siempre a la última versión.

Los datos tienen licencia [CC BY-NC-SA 4.0](LICENSE-DATA.md): citá "civictech.ar" como fuente, sin uso comercial y compartiendo con la misma licencia. En [civictech.ar/estadisticas](https://civictech.ar/estadisticas) están los números por provincia, estado, tema y quién hace cada proyecto.

## Arrancar en local

Next.js 16 (App Router, Cache Components) + Postgres (Neon) + Tailwind 4.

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

| Script                                | Qué hace                                                                          |
| ------------------------------------- | --------------------------------------------------------------------------------- |
| `npm run db:up`                       | Postgres 17 en Docker (`docker-compose.yml`)                                      |
| `npm run db:migrate`                  | Aplica las migraciones de `db/migrations` que falten                              |
| `npm run db:setup`                    | Migraciones + datos iniciales (`db/seed.sql`), solo si la base está vacía         |
| `npm run admin:add -- email "Nombre"` | Agrega o actualiza un admin                                                       |
| `npm run cruce:field-guide`           | Cruza el directorio con el Civic Tech Field Guide y escribe un informe (solo lee) |
| `npm run validate`                    | Lint, formato y tests: correlo antes de abrir un PR (es lo mismo que el CI)       |
| `npm test`                            | Tests con Vitest (`src/**/*.test.ts`)                                             |
| `npm run format`                      | Formatea todo con Prettier                                                        |

Después de traer cambios, corré `npm run db:migrate`: aplica las migraciones de `db/migrations` que le falten a tu base.

## Cómo está armado

| Dónde            | Qué hay                                                     |
| ---------------- | ----------------------------------------------------------- |
| `src/app/[lang]` | Las páginas públicas, en castellano y en inglés             |
| `src/app/admin`  | El panel de moderación                                      |
| `src/app/api`    | La API pública y el robot semanal de links                  |
| `src/components` | Los componentes: mapa, fichas, formularios, header y footer |
| `src/lib`        | Datos, idiomas, mails, login, SEO y estadísticas            |
| `src/lib/dict`   | Los textos del sitio (`es.ts` y `en.ts`)                    |
| `db/migrations`  | Las migraciones de la base, numeradas                       |

Cinco cosas para saber antes de tocar el código:

- **Idiomas.** El castellano va sin prefijo (`/sumar`) y el inglés bajo `/en`. Cada texto se cambia en `es.ts` y en `en.ts` a la vez.
- **Modo demo.** Sin `DATABASE_URL` el sitio corre con datos de ejemplo y no guarda nada. Así corre también el CI.
- **Migraciones a mano.** El deploy no las aplica: se corren con `npm run db:migrate`.
- **Colores del tema.** Se usan los tokens de `src/app/globals.css` (`text-ink`, `bg-soft`…) y no colores fijos, para que funcione el modo oscuro. Los botones, campos y links ya armados se ven en [/design](https://civictech.ar/design).
- **Analytics con consentimiento.** Google Analytics se carga solo si la persona acepta las cookies.

El detalle de cada parte está en [docs/arquitectura.md](docs/arquitectura.md).

## Páginas

| Ruta                    | Qué es                                                                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `/`                     | Home: proyecto del mes, newsletter, mapa 3D con filtros, API                                                            |
| `/provincia/[id]`       | La home con la provincia elegida, con título y descripción propios para Google                                          |
| `/sumar`                | Formulario para sumar un proyecto (queda pendiente de moderación)                                                       |
| `/colaborar`            | Formas de ayudar: sumar datos, meter código (link al repo) y difundir                                                   |
| `/problemas`            | Problemas sin resolver. Por ahora "Próximamente" (ver `src/lib/flags.ts`)                                               |
| `/proyecto-del-mes`     | Archivo con todos los proyectos del mes, del más nuevo al más viejo                                                     |
| `/estadisticas`         | Estadísticas abiertas: proyectos por provincia (total y cada 100 mil habitantes), estado, quién y tema                  |
| `/recursos`             | Charlas, datos abiertos (con los portales provinciales de la base), guías y comunidad                                   |
| `/datos`                | Cómo usar los datos abiertos: descargas, qué trae cada campo, ejemplos, licencia y cómo citar                           |
| `/legales`              | Privacidad, cookies y términos                                                                                          |
| `/admin`                | Panel de moderación (login por link mágico, solo admins)                                                                |
| `/admin/posts`          | Posts con #civictech que se muestran en la home (se eligen a mano)                                                      |
| `/newsletter/baja`      | Baja del newsletter (link que va en cada mail)                                                                          |
| `/mcp`                  | Servidor MCP (para asistentes de IA): buscar proyectos, provincias, temas y organizaciones. Ver `/datos#mcp`            |
| `/api/proyectos`        | API pública en JSON (`/api/proyectos.json` también anda) y en CSV (`/api/proyectos.csv`). Filtro: `?provincia=santa-fe` |
| `/api/cron/check-links` | Robot semanal que revisa los links (Vercel Cron, ver `vercel.json`)                                                     |

Todas las páginas públicas existen también en inglés bajo `/en` (`/en/sumar`, `/en/provincia/jujuy`, etc.).

## Producción (Vercel + Neon)

1. Creá la base en Neon y corré `DATABASE_URL=… npm run db:setup` y `npm run admin:add` apuntando a ella.
2. En Vercel cargá `DATABASE_URL` (la pooled), `NEXT_PUBLIC_SITE_URL`, `BREVO_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY`.
3. En Brevo verificá el dominio `civictech.ar` (Senders, Domains & Dedicated IPs → Domains) para poder mandar desde `hola@civictech.ar`, y desactivá el bloqueo de IPs para las claves API (Seguridad → IP autorizadas): Vercel cambia de IP todo el tiempo y, si no, Brevo responde `401 unrecognised IP address` y no sale ningún mail.
4. El cron de `vercel.json` corre el robot de links los lunes a la mañana.
5. Mails entrantes: lo que llega a `hola@civictech.ar` lo reenvía Forward Email con registros DNS (MX y un TXT `forward-email=`). El DNS está en Vercel (Domains → civictech.ar), y el SPF tiene que incluir a Forward Email y a Brevo.

`main` está protegida: los cambios entran por PR y el CI (lint, formato, tests y build) tiene que pasar.

## Contribuir

Mirá [CONTRIBUTING.md](CONTRIBUTING.md). Los issues marcados [good first issue](https://github.com/arielbenz/civictechar/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) son un buen lugar para empezar. Las vulnerabilidades se avisan en privado ([SECURITY.md](SECURITY.md)).

Lo que falta hacer en el proyecto está en [docs/pendientes.md](docs/pendientes.md). Hacia dónde va, en [docs/roadmap.md](docs/roadmap.md).

## Licencia

- **Código**: [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0). Podés usarlo, modificarlo y publicar tu propia versión, pero si la ponés en un sitio tenés que publicar el código con tus cambios, bajo la misma licencia.
- **Datos** de los proyectos y problemas: [CC BY-NC-SA 4.0](LICENSE-DATA.md), la misma que declaran `/legales` y la API. Citá "civictech.ar" como fuente, sin uso comercial y con la misma licencia.
- **Tipografías**: Inter y Space Grotesk, bajo [SIL Open Font License 1.1](https://openfontlicense.org).
- **Marca**: el nombre "civictech.ar", el logo y el dominio no entran en estas licencias. Si publicás un fork, usá otro nombre y otro logo.
