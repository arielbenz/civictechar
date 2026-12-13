---
name: arranque-proyecto
description: Arranque de un proyecto nuevo, como blueprint: la forma de trabajar (ramas y PRs, validate, migraciones a mano, castellano rioplatense, críticas de diseño en tandas) y, si es un sitio web, el stack y las lecciones de civictech.ar. Usar al empezar un repo desde cero o al ordenar uno recién creado.
---

# Arranque de un proyecto

Blueprint para empezar un proyecto con lo que ya probamos en civictech.ar (Next.js + Postgres en Neon + Vercel). No es una plantilla para copiar: es una lista de decisiones y trampas para **adaptar** al proyecto nuevo. Si algo no aplica, se saltea y se dice por qué.

## Forma de trabajar (todo proyecto)

- **Idioma**: commits, PRs, comentarios del código y textos en castellano rioplatense (vos, "sumá", "mirá"), salvo que el proyecto pida otra cosa.
- **`main` protegida**: cada cambio en una rama con PR y CI ("check": lint, formato, tests y build). Antes de abrir el PR, `npm run validate` (lint + formato + tests). Un PR por tema; si dos PRs tocan los mismos archivos, probar que se mergeen juntos.
- **Proponer y esperar**: ante "buscá mejoras", recorrer el checklist de **Mantenimiento** de [`SITIO-WEB.md`](SITIO-WEB.md), listar lo encontrado con el porqué y esperar el "dale"; cuando dice "dale con todo", hacer todo. Después del merge ("ya mergeé", "listo che"): `git switch main && git pull` y borrar la rama local. Si piden rebasear un PR después de mergear otro: `git rebase --autostash origin/main` (el autostash cuida los cambios locales, como el bloque de Next en `AGENTS.md`).
- **Migraciones**: numeradas en `db/migrations`, se aplican a mano. En producción se corren **solo** cuando lo pide explícitamente, y después se confirma en `schema_migrations`. Si el código lee una columna o tabla nueva, la migración va **antes del merge**: el deploy compila contra la base y falla si falta (en civictech.ar se cayó un deploy por mergear un minuto antes de correrla). El PR lo avisa arriba de todo. "Corré la migración" es eso y nada más: lo que borra o cambia datos (una limpieza, un backfill a mano) va aparte y con su propio "dale". Antes y después, mirar con consultas de solo lectura qué cambió.
- **Acciones hacia afuera** (mails a gente real, publicar, servicios externos): primero el texto o la lista, y se manda solo con su confirmación.
- **Críticas de diseño en tandas** (con el skill `impeccable`, `/impeccable critique`): crítica → informe con hallazgos priorizados → la persona elige con `AskUserQuestion` → un PR por tanda → verificar en el navegador → merge → otra vuelta. Lo que la persona decide no cambiar va a `.impeccable/critique/ignore.md`, así la próxima crítica no lo vuelve a proponer. Cuando dice "esto es lo último", se corta la serie.
- **Commitear solo lo propio**: nombrar los archivos uno por uno. Si un archivo tiene cambios ajenos y propios (por ejemplo, `AGENTS.md` con el bloque de Next), pasar al índice solo lo propio: armar la versión `HEAD` + el cambio en un archivo aparte, `git hash-object -w` y `git update-index --cacheinfo` (el `git add -p` interactivo no está disponible).
- **Verificar antes de decir "listo"**: tests, un build y una prueba en el navegador (escritorio y 390 px). Si algo no se pudo probar (por ejemplo, una API sin clave), decirlo.
- **Datos con evidencia**: cuando se carga o corrige información del mundo real, cada dato lleva fuente y fecha; lo dudoso se deja afuera y se explica. Si se delega en agentes, seguir **Investigación con agentes** en [`SITIO-WEB.md`](SITIO-WEB.md).

## Pasos

### 1. Entender el proyecto

Preguntar lo que no esté claro (con `AskUserQuestion`, de a pocas preguntas):

- Qué es, para quién, y qué tiene que poder hacer la primera versión.
- ¿Es un sitio web con base de datos? Si es así, seguir también [`SITIO-WEB.md`](SITIO-WEB.md).
- Idiomas (¿castellano solo, o castellano + inglés?).
- Quién lo mantiene y quién modera o administra.
- Servicios ya decididos (dominio, hosting, mails, analítica).

**Listo cuando**: están las cinco respuestas (o la decisión explícita de dejar alguna para después).

### 2. Repo y forma de trabajar

- Repo con `main` protegida y el workflow de CI "check".
- Scripts: `validate` (lint + formato + tests) y, si hay base, `db:migrate`.
- `AGENTS.md` con las secciones que apliquen: **Cómo trabajar**, **Idiomas**, **Estilos**, **Base de datos**, **Servicios externos**. Ahí van las convenciones y trampas propias del proyecto (lo que no se deduce del código), no lo que ya dicen `package.json` o la config.
- `.env.example` con cada variable comentada: para qué es y si es pública.
- `GLOSSARY.md` desde el primer día: las palabras del dominio y su nombre en la interfaz, el código y la base (sobre todo las que suenan parecido y son distintas). Y `docs/adr/` con una decisión por archivo (contexto, decisión, consecuencias) cada vez que se elige algo de fondo. `AGENTS.md` apunta a los dos.
- `docs/roadmap.md` con la meta, cómo se mide (números de hoy y metas, revisados cada mes) y las etapas; lo que no es código, en `docs/pendientes.md`. Al proponer mejoras se parte de ahí, y los números se ponen al día con cada tanda.
- Formato de PR en `AGENTS.md`: **Summary** (lo mínimo: árbol, antes y después, diagrama), **Evidence** (antes y después) y **Merge Danger** (*one-way* o *two-way*, y qué alcanza).

**Listo cuando**: el primer PR pasa el CI y `AGENTS.md` describe cómo trabajar en el repo.

### 3. Stack y estructura (si es un sitio web)

Recorrer [`SITIO-WEB.md`](SITIO-WEB.md) sección por sección y decidir cada punto: aplica, se adapta o no aplica. Armar el checklist del proyecto con esas decisiones y mostrarlo antes de escribir código.

**Listo cuando**: cada sección de `SITIO-WEB.md` tiene una decisión anotada.

### 4. Cierre del arranque

- `npm run validate` y build pasan; el sitio corre en modo demo sin variables de entorno.
- Lista para la persona de lo que tiene que hacer a mano: DNS, variables en el hosting, crear la base, correr las migraciones en producción, claves de servicios.

**Listo cuando**: el PR de arranque está abierto y la lista de pasos manuales está entregada.
