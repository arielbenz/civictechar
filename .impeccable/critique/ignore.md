# Hallazgos que la crítica no tiene que contar

Decisiones tomadas a propósito. Si una crítica las vuelve a marcar, se descartan sin sumar ni restar puntaje.

## Home (`src/app/[lang]/page.tsx`)

- **El hero ocupa la primera pantalla entera y el mapa aparece recién al hacer scroll.** Decisión del 12/12/2026 (#136), registrada en DESIGN.md (Layout, "Hero de la home"). No marcar "el mapa no es lo primero", "el mapa queda debajo del pliegue" ni "el h1 ocupa demasiado alto" (detector `oversized-h1`) mientras el titular respete el Display de DESIGN.md.
- **Inter es la fuente principal del texto** (detector `overused-font`): DESIGN.md, "The Two Voices Rule".
- **La curva con rebote `cubic-bezier(0.3, 1.6, 0.5, 1)`** en lo que se toca (detector `bounce-easing`): DESIGN.md, Do's. Sí marcar si aparece en una entrada que no responde a un toque.
- **Texto `faint` en campos deshabilitados:** WCAG 1.4.3 exceptúa los controles deshabilitados.
- **El hero no tiene botón para pausar la animación** (WCAG 2.2.2). Decisión del 12/12/2026: se frena con el mouse encima o el foco adentro y no se mueve con "reducir movimiento". No marcar la falta del botón ni sugerir sacar el "Sumá un proyecto" del hero de vuelta.
- **El titular "Lo que la gente construye para…"** se queda aunque buena parte del directorio sea de Gobierno. Decisión de posicionamiento del 12/12/2026: no marcar el encuadre del titular.
- **El mapa del explorador tiene alto fijo** (deja lugar para la burbuja abajo). Decisión del 13/12/2026: a 1280×720 queda más chico (unos 309 px), a sabiendas. No marcar el tamaño del mapa en pantallas bajas.
- **Las tarjetas y Recién sumado no muestran la fecha de publicación.** Decisión del 13/12/2026: muchas fichas entraron juntas en la carga inicial y una fecha igual en todas confundía más de lo que ayudaba. Se muestra el mes de la última revisión. No marcar la falta de "publicado el…".
