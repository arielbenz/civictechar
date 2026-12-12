# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Cuatro públicos, todos de primer orden (confirmado):

- **Vecinos y usuarios**: buscan qué herramienta existe para su ciudad o su provincia (un mapa, una alerta, un trámite) y si sigue andando.
- **Quienes hacen tecnología cívica**: organizaciones, devs, universidades, gobiernos y espacios políticos que suman un proyecto, avisan un cambio en una ficha o buscan con quién colaborar.
- **Periodistas e investigadores**: citan el directorio y usan la API, el CSV y la copia mensual con DOI.
- **Financiadores y ecosistema**: fundaciones, el Civic Tech Field Guide, ILDA y otros directorios que miran el campo argentino de conjunto.

Además, quienes moderan entran al panel (`/admin`) para publicar o rechazar envíos y editar fichas. Hoy lo mantiene una sola persona.

## Product Purpose

civictech.ar es el mapa de la tecnología cívica argentina: un directorio abierto de mapas, alertas, archivos y herramientas que vecinos, organizaciones, universidades y gobiernos hicieron para su ciudad o su provincia. Sirve para encontrar qué existe en cada provincia, ver si sigue vivo y sumar lo que falta.

La meta (docs/roadmap.md): que cualquier persona que haga, use, financie o investigue tecnología cívica en la Argentina empiece por civictech.ar. Se cumple con tres condiciones: está todo (cobertura), es la fuente que se cita (confianza) y la gente vuelve y aporta (comunidad).

## Positioning

**Confianza y estados honestos** es lo que más pesa (confirmado). Cada proyecto se revisa antes de publicarse. Cada ficha muestra cuándo se verificó contra fuentes, y un robot revisa todas las semanas que los links respondan. Si un proyecto terminó, la ficha lo dice ("Archivado", "Sin novedades") en lugar de esconderlo. El Civic Tech Field Guide lo destacó por eso.

También lo sostienen los datos abiertos y citables (API, CSV, copia mensual en Zenodo con DOI) y la mirada federal: las 24 provincias y el desafío de que cada una tenga al menos 3 proyectos en marcha.

## Operating Context

- Se llega sobre todo buscando por provincia, por tema o por un proyecto concreto, y desde el newsletter del Field Guide (público en inglés).
- Las fichas se comparten como links y con su imagen para redes. Los proyectos ponen la insignia "Estamos en civictech.ar" en su sitio.
- Los datos se consumen fuera del sitio: `curl`, planillas, investigaciones, un servidor MCP en `/mcp` y `llms.txt`.
- La moderación pasa por el panel, con un asistente de IA que solo propone (ADR 0005).

## Capabilities and Constraints

- Mapa por provincia, fichas de proyecto, páginas de provincia, tema y organización, estadísticas, proyecto del mes, artículos, recursos, metodología, datos, el formulario "Sumá un proyecto" y "Avisar un cambio" en cada ficha. "Problemas" está cerrada detrás de `PROBLEMAS_ABIERTO`.
- Bilingüe: castellano (rioplatense, con "vos") sin prefijo e inglés bajo `/en`. Todo texto nuevo va en los dos diccionarios.
- Modo claro y oscuro, con colores solo a través de los tokens del tema.
- Modo demo sin base de datos (ADR 0001). Login con link por mail, sin contraseñas (ADR 0004). Plazos de borrado de datos personales (ADR 0006).
- Vocabulario fijo en `GLOSSARY.md`: ficha ≠ proyecto, estado ≠ moderación ≠ verificada, aviso, en marcha, desafío de las provincias.
- Stack: Next.js 16 (App Router), Postgres (Neon), Tailwind v4, deploy en Vercel.

## Brand Commitments

- Nombre: **civictech.ar**, en minúscula.
- Voz: castellano rioplatense, directo, honesto con lo que falta ("Todavía no tenemos proyectos de…", "¿Conocés alguno?"). Invita a sumar y a corregir. No exagera.
- Iniciativa abierta: código AGPL-3.0, datos CC BY-NC-SA 4.0. "Hecho en Santa Fe".
- Tipografías incluidas en `assets/fonts` (Inter, Space Grotesk) para las imágenes generadas.

## Evidence on Hand

- Directorio real: unos 153 proyectos (44 nacionales) en 24 provincias y 20 temas, y 105 organizaciones (roadmap al 9/12/2026). En modo demo hay 76 proyectos de ejemplo.
- Mención en el newsletter del Civic Tech Field Guide ("New Launches", 11/12/2026).
- DOI en Zenodo: 10.5281/zenodo.24990587.
- Captura del mapa: `docs/mapa.jpg`.
- No hay testimonios ni casos de uso publicados, y la tracción todavía es baja (6 clics desde Google en 28 días). No inventar números, citas ni logos de terceros.

## Product Principles

1. **La verdad antes que el volumen.** Un estado honesto y una fecha de verificación valen más que una ficha más. Nunca se presenta como vivo algo que no se sabe si vive.
2. **Abierto para que otros construyan.** Todo lo publicado se puede descargar, citar y reusar sin registro.
3. **Federal de verdad.** Cada provincia cuenta, y una provincia vacía se muestra como invitación, no se esconde.
4. **Aportar tiene que ser fácil.** Sumar un proyecto o avisar un cambio está a un paso, y todo pasa por moderación antes de publicarse.
5. **Las palabras significan una sola cosa.** El glosario manda en la interfaz, el código y los textos.

## Accessibility & Inclusion

WCAG 2.2 AA en todo el sitio (confirmado), en castellano y en inglés y en modo claro y oscuro.
