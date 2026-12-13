---
name: civictech.ar
description: El mapa de la tecnología cívica argentina.
colors:
  tinta: "#111827"
  tinta-cuerpo: "#374151"
  tinta-apagada: "#4b5563"
  tinta-tenue: "#6b7280"
  azul-mapa: "#1d4ed8"
  azul-mapa-suave: "#eef3ff"
  papel: "#ffffff"
  papel-grisaceo: "#f5f6f8"
  linea: "#e3e6ea"
  linea-suave: "#eceef1"
  borde-campo: "#878f99"
  rojo-error: "#b91c1c"
  rojo-error-suave: "#fef2f2"
  verde-confirmacion: "#166534"
  verde-confirmacion-suave: "#f0fdf4"
  tinta-inversa: "#111827"
  sobre-tinta-inversa: "#ffffff"
  azul-mapa-sobre-inversa: "#5b93ff"
typography:
  display:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "clamp(48px, 7.5vw, 88px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "clamp(40px, 6vw, 64px)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  stat:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "clamp(44px, 8vw, 56px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
  section:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  subtitle:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  card-title:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.65
  body-long:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
  meta:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
  tag:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
  eyebrow:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0.04em"
  micro:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
rounded:
  etiqueta: "6px"
  globo: "8px"
  campo: "14px"
  panel: "16px"
  tarjeta: "24px"
  pastilla: "9999px"
spacing:
  pagina-x-movil: "20px"
  pagina-x: "32px"
  contenedor: "1240px"
  contenedor-ancho: "1360px"
  contenedor-angosto: "1040px"
  tarjeta-padding: "28px"
  tarjeta-gap: "20px"
components:
  button-primary:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.papel}"
    rounded: "{rounded.pastilla}"
    padding: "0 22px"
    height: "48px"
  button-accent:
    backgroundColor: "{colors.azul-mapa}"
    textColor: "{colors.papel}"
    rounded: "{rounded.pastilla}"
    padding: "0 22px"
    height: "48px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pastilla}"
    padding: "0 22px"
    height: "48px"
  button-quiet:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pastilla}"
    padding: "0 22px"
    height: "48px"
  button-toggle-on:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.papel}"
    rounded: "{rounded.pastilla}"
    padding: "0 22px"
    height: "48px"
  field:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.campo}"
    padding: "12px 14px"
    height: "50px"
  project-card:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.tarjeta}"
    padding: "28px"
  tag:
    backgroundColor: "{colors.papel-grisaceo}"
    textColor: "{colors.tinta-cuerpo}"
    typography: "{typography.tag}"
    rounded: "{rounded.pastilla}"
    padding: "5px 10px"
  help-panel:
    backgroundColor: "{colors.azul-mapa-suave}"
    textColor: "{colors.azul-mapa}"
    rounded: "{rounded.panel}"
    padding: "16px"
  tooltip:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.papel}"
    typography: "{typography.tag}"
    rounded: "{rounded.globo}"
    padding: "6px 10px"
---

# Design System: civictech.ar

## Overview

**Creative North Star: "El Atlas Vivo"**

civictech.ar es un atlas cívico que late. El mapa de las 24 provincias es el protagonista, y todo lo demás (tarjetas, fichas, estadísticas) se lee como la leyenda de ese mapa: qué hay en cada lugar, quién lo hace y si sigue andando. Lo "vivo" no es decoración: el punto de estado que late en una tarjeta significa que el proyecto está Activo y se verificó este mes. El movimiento existe para decir algo que es verdad.

La base es tinta casi negra sobre papel blanco, con un solo azul que viene del mapa. Los titulares en Space Grotesk, grandes y muy apretados, dan la voz. Inter, chico y cómodo, lleva la información. La superficie es plana: líneas finas, grises muy suaves y casi nada de sombra, hasta que algo se toca. Ahí aparecen el levante, el rebote y el dibujo de un contorno.

Rechaza cuatro mundos, confirmados: el **SaaS genérico** (gradientes violetas, glassmorphism, íconos 3D), el **portal de gobierno** (denso, burocrático, con banners institucionales), el **dashboard corporativo** (KPIs fríos por todos lados) y el **activismo estridente** (colores saturados, mayúsculas que gritan, tono de panfleto).

**Key Characteristics:**

- Tinta sobre papel, con un único acento: el Azul Mapa.
- Titulares de display muy apretados (tracking negativo de -0.02em a -0.045em) y con medida corta (12 a 18ch).
- Plano por defecto: líneas de 1px y fondos tonales, sombra solo al interactuar.
- Formas redondeadas y amables: pastillas para acciones y etiquetas, tarjetas de 24px.
- Movimiento con significado y siempre detrás de `prefers-reduced-motion`.
- Modo claro y oscuro con los mismos tokens: el oscuro cambia los valores, no los nombres.

## Colors

Una paleta de imprenta: tinta, papel, líneas finas y un solo azul que sale del mapa.

### Primary

- **Azul Mapa** (#1d4ed8; en oscuro #5b93ff): el único acento. Es el azul del punto del logo, de los links en el texto, del anillo de foco y del botón para la acción que tiene que destacar sobre todo (el hero). La provincia seleccionada en el mapa no va en Azul Mapa: conserva el color de su escala y se marca con borde de tinta y levante (ver Mapa). La escala del mapa (cinco pasos por cantidad de proyectos: 0, 1–2, 3–5, 6–9 y 10 o más; de #eef0f3 a #2148b6 en claro, en pasos parejos de luminancia, y de #1e2430 a #86afff en oscuro, con bordes #46506a) es la misma familia.
- **Azul Mapa sobre Inversa** (`bg-accent-inverse`, #5b93ff en los dos modos): el azul de los puntos y las barras sobre la superficie inversa, donde el Azul Mapa no llega a 3:1.
- **Azul Mapa Suave** (#eef3ff; en oscuro #15223d): fondo de lo que invita a participar ("Buscan ayuda") y halo del foco en los campos.

### Neutral

- **Tinta de Imprenta** (#111827; en oscuro #eef0f4): titulares, texto principal y botón principal.
- **Tinta Inversa** (`bg-inverse`, #111827; en oscuro #1b2230) con **Sobre Tinta Inversa** (`text-on-inverse`, `text-on-inverse-muted`): los bloques invertidos (el panel del desafío, el banner de una persona en el explorador, el ejemplo de la API). Siguen oscuros en modo oscuro; con `bg-ink` se volvían la superficie más clara de la página.
- **Tinta de Cuerpo** (#374151): texto de etiquetas y de los párrafos largos.
- **Tinta Apagada** (#4b5563): descripciones y datos secundarios.
- **Tinta Tenue** (#6b7280): placeholders y subrayados discretos.
- **Papel** (#ffffff; en oscuro #0c1017): fondo de página y de tarjetas.
- **Papel Grisáceo** (#f5f6f8; en oscuro #151a24): etiquetas de lugar y tema, campos deshabilitados, bandas suaves.
- **Línea** (#e3e6ea) y **Línea Suave** (#eceef1): bordes de tarjeta y separadores internos.
- **Borde de Campo** (#878f99; en oscuro #5e6677): bordes de inputs y botones suaves. Llega a 3:1 contra el blanco y contra el Papel Grisáceo (WCAG 1.4.11): con #d6dae0 (1,4:1) el buscador casi no se veía.

### Estados del sistema

- **Rojo Error** (#b91c1c) y **Verde Confirmación** (#166534), cada uno con su fondo suave: solo para errores, acciones destructivas y confirmaciones (publicar, aprobar). No son decoración.

### Colores de dato

- **Quién lo hace** (`TIPOS` en `src/lib/types.ts`): cada tipo tiene tinta, tinte y punto propios (Vecinos naranja, Emprendimiento celeste, ONG violeta, Universidad verde azulado, Ciencia ciudadana verde, Gobierno pizarra, Espacio político rosa). Son las únicas etiquetas con color, y el color codifica una categoría. Se aplican con la clase `.tipo-chip` y `tipoVars()`: en modo oscuro el color se mezcla con el fondo en lugar de quedar en pastel claro.
- **Estado** (`ESTADOS`): Activo #16a34a, Prototipo #2563eb, Pausado #d97706, Sin novedades #a78bfa, Archivado #9ca3af, Sin revisar #d1d5db. Siempre como un punto de 7px junto a la palabra, nunca solo. Sin revisar y Archivado llevan un borde fino (`statusDotRing()`), porque sobre blanco casi no se ven.

### Named Rules

**The One Blue Rule.** El Azul Mapa es el único acento de la interfaz. Si una pantalla necesita otro color, tiene que ser un color de dato (tipo o estado) o un estado del sistema (error, confirmación).

**The Token Rule.** Todo color de interfaz sale de un token del tema (`text-ink`, `bg-soft`, `border-line`…). Un hex fijo queda mal en modo oscuro. Los únicos hex en componentes son los colores de dato de `src/lib/types.ts`, y llegan a la interfaz a través de variables CSS.

**The Color Means Data Rule.** El color con significado (tipo, estado, escala del mapa) siempre va acompañado de una palabra. Nadie tiene que distinguir colores para entender una ficha.

## Typography

**Display Font:** Space Grotesk (fallback Inter, sans-serif), servida local con `next/font`. Grotesca geométrica con carácter: en peso 700 y muy apretada, es la voz del sitio.
**Body Font:** Inter (fallback system-ui, sans-serif). Neutra y legible en tamaños chicos, lleva todo el dato.
**Code Font:** la monoespaciada del sistema (`ui-monospace, Menlo, monospace`), solo para código y datos crudos (el ejemplo de la API, los campos de /datos, la tabla legal). No es una voz del sitio.

### Hierarchy

- **Display** (700, clamp(48px, 7.5vw, 88px), interlineado 1, -0.045em): solo el titular del hero.
- **Headline** (700, clamp(40px, 6vw, 56–64px), interlineado 0.98, -0.04em, medida de 12 a 18ch): el h1 de cada página.
- **Stat** (700, clamp(44px, 8vw, 56px), interlineado 1, -0.04em): las cifras del hero.
- **Section** (700, 40px, 1.05, -0.03em): los h2 de las bandas de la home y el nombre de la provincia en el explorador.
- **Title** (700, 30px, 1.15, -0.02em, hasta 30ch): los h2 de artículos y los títulos de paneles.
- **Subtitle** (700, 22px, 1.1, -0.02em): títulos de recuadros (lista nacional, estado vacío, burbuja del mapa, recursos).
- **Card title** (700, 20px, 1.15, -0.02em): el nombre del proyecto en la tarjeta.
- **Lead** (400, 19px, 1.65, hasta 56–60ch): la bajada debajo del h1 de cada página y la entrada de un artículo.
- **Body long** (400, 17px, 1.7, hasta 68ch): artículos, metodología y textos legales.
- **Body** (400, 15px, 1.6): descripciones en tarjetas y listas.
- **Label** (500, 14px): etiquetas de formulario y textos de error.
- **Meta** (600, 13px): autor, "Buscan ayuda", links de acción chicos.
- **Tag** (600, 12px): etiquetas en pastilla y el estado al pie de la tarjeta.
- **Eyebrow** (600, 13px, 0.04em, mayúsculas): rótulos sobre bloques, con moderación.
- **Micro** (600, 11px): contadores dentro de un círculo y la etiqueta "Pronto". Es el piso: nada de texto por debajo de 11px.

### Named Rules

**The Tight Display Rule.** Todo titular en Space Grotesk lleva tracking negativo y medida corta. Un titular de display con tracking normal o en una sola línea larga no es de este sistema.

**The Two Voices Rule.** Space Grotesk titula, Inter informa. Ningún párrafo va en la fuente de display y ningún h1 va en Inter.

## Layout

- **Contenedor:** 1240px de ancho máximo, centrado, con 20px de margen lateral en celular y 32px desde `sm`. Hay variantes de 1360px (el explorador del mapa) y 1040px (páginas de lectura).
- **Hero de la home:** ocupa la primera pantalla entera, menos el header (`min-h-[calc(100svh-69px)]`, `md:` 93px). El titular va centrado en el espacio, las cifras y "Recién sumado" apoyados abajo, y el explorador aparece recién al hacer scroll. Es una decisión explícita: la primera pantalla es la presentación, el mapa es lo que sigue. Si el contenido no entra (pantallas bajas), el hero crece; no se achica el texto.
- **Medida de lectura:** los párrafos se limitan a 58–68ch.
- **Ritmo:** la tarjeta usa 28px de padding y 20px entre bloques; las etiquetas, 6px entre sí. Las secciones respiran con márgenes grandes (56px antes de un h2 de artículo).
- **Grillas:** tarjetas en grilla fluida; las cifras del hero van en dos columnas, también en el celular, con un filete de tinta de 1.5px arriba de cada una.
- **Breakpoints:** los de Tailwind (`sm` 640px, `md` 768px, `lg` 1024px), El contorno de provincia del hero aparece desde `lg`, bien a la derecha, contra el borde del contenido.

## Elevation & Depth

Plano y tonal. La profundidad sale de líneas de 1px y de fondos grisáceos, no de sombras. La sombra aparece solo como respuesta a la interacción o para separar algo que flota.

**Shadow Vocabulary:**

- **Levante de tarjeta** (`0 22px 40px -26px rgba(17, 24, 39, 0.5)`; en oscuro `0 14px 30px -22px rgba(0, 0, 0, 0.8)`): solo en hover, junto con subir 4px.
- **Globo** (`0 8px 20px rgba(17, 24, 39, 0.2)`): tooltips y menús que flotan.
- **Provincia levantada** (`drop-shadow(0 10px 8px rgba(17, 24, 39, 0.28))`, subiendo 8px): la provincia bajo el cursor en el mapa 3D.
- **Halo de foco** (`0 0 0 4px` Azul Mapa Suave): campos con foco.

### Named Rules

**The Flat Until Touched Rule.** En reposo, nada tiene sombra. Si un elemento tiene sombra sin que nadie lo esté tocando, tiene que estar flotando de verdad (un globo, un menú).

## Shapes

Formas redondeadas y amables, en una escala corta:

- **Pastilla** (9999px): todos los botones, las etiquetas de tipo, lugar y tema, y el "Saltar al contenido".
- **Tarjeta** (24px): tarjetas de proyecto y bloques grandes.
- **Panel** (16px): paneles dentro de una tarjeta ("Buscan ayuda").
- **Campo** (14px): inputs, textareas y selects.
- **Globo** (8px): tooltips.
- **Etiqueta chica** (6px): las áreas de ayuda dentro del panel.

Los bordes son de 1px en tarjetas y separadores, y de 1.5px en campos y botones. El mapa 3D se inclina con `perspective(1500px) rotateX(18deg)`.

## Components

### Buttons

Pastillas firmes: oscuras para la acción principal, azules solo para la que tiene que destacar sobre todo.

- **Forma:** pastilla, 48px de alto (40px chico, 56px grande), 22px de padding lateral, 15px en peso 600, borde de 1.5px.
- **Variantes:** principal (tinta), acento (Azul Mapa), secundario (borde tinta), suave (borde gris, para filtros y "Cancelar"), fantasma (sin borde hasta el hover), peligro y confirmación, dos para fondos de tinta (`btn-on-ink`, `btn-on-ink-solid`) uno para la superficie inversa (`btn-on-inverse`), que sigue oscura en modo oscuro, y `btn-inverse`: igual al principal en claro y oscuro en modo oscuro (el "Sumá un proyecto" del header; el principal ahí se volvía una pastilla blanca).
- **Estados:** el hover mezcla el fondo hacia la tinta o el papel con `color-mix` en oklab; al apretar se hunde 1px y se achica al 98%; el foco es un anillo de 3px de Azul Mapa separado 2px; deshabilitado baja al 55% de opacidad y no reacciona.
- **Toggle:** apagado es como el suave; encendido (`aria-pressed`, `data-on` o un input marcado) se pone en tinta, o en Azul Mapa Suave con la variante `btn-toggle-soft`.

### Inputs

- **Forma:** 50px de alto, 12px × 14px de padding, borde de 1.5px en Borde de Campo, radio de 14px, texto de 16px (para que iOS no haga zoom).
- **Estados:** el hover oscurece el borde; el foco pone el borde en Azul Mapa con un halo suave de 4px; el error (`aria-invalid="true"`) va en Rojo Error, también el halo; deshabilitado pasa a Papel Grisáceo.
- **Etiqueta:** encima, 14px en peso 500, a 7px del campo. El error va debajo, en 14px rojo.
- **Filtros del explorador** (`.sel` y el buscador): mismo borde de Borde de Campo; el foco no lleva halo, sino el anillo de 3px de Azul Mapa separado 2px, como los botones (el halo suave apenas se veía sobre el papel).

### Links

- **En el texto** (`.link`): Azul Mapa, peso 600, subrayado de 1.5px separado 4px, que engorda a 2px en el hover.
- **Discreto** (`.link-quiet`): gris, subrayado solo al pasar.
- **Navegación:** hereda el color y se pone azul al pasar.
- **Con flecha** (`.arrow-link`): la flecha se corre al pasar; el subrayado no la alcanza.

### Project Card (componente distintivo)

La entrada del atlas: qué es, quién lo hace, dónde, y si sigue vivo.

- **Anatomía:** logo o iniciales, nombre (card title) y autor (meta, con link a su organización), etiquetas en pastilla (tipo con su color, lugar y tema en Papel Grisáceo), descripción (body en Tinta Apagada), el panel "Buscan ayuda" si corresponde, y un pie separado por Línea Suave con el estado y el voto "Me sirvió" (la palabra siempre a la vista; el número, recién cuando el directorio suma 10 votos).
- **Forma:** radio de 24px, borde de 1px, 28px de padding, sin sombra en reposo.
- **Hover:** sube 4px, aparece el levante y el punto del tipo crece 1.6× con rebote.
- **Estado vivo:** si el proyecto está Activo y se verificó este mes, el punto de estado late. Al tocar el estado se abre un globo con la fecha de verificación.

### Tags

Pastillas de 12px en peso 600, con 5px × 10px de padding. El tipo lleva su tinte y un punto de 6px; lugar y tema van en Papel Grisáceo con Tinta de Cuerpo.

### Signature: el mapa

El mapa de provincias en 3D, con una escala de cinco pasos por cantidad de proyectos (con filtros, la cantidad filtrada, y la leyenda lo dice; la leyenda va arriba del mapa, a la vista), la provincia seleccionada con el color de su escala, el borde de tinta y el levante (con un azul propio tapaba el 0 de un filtro y se confundía con "10 o más"), y trazos en el color del papel. Cada provincia cuenta solo sus proyectos locales: los nacionales no suman en ninguna, aunque tengan base en una (`isLocal` en `src/lib/types.ts`), así las provincias suman lo mismo que los "locales" del hero. Las provincias sin proyectos llevan borde punteado (`--map-empty`): la provincia vacía es una invitación y tiene que verse, no confundirse con "1–2". Al entrar, las provincias caen en cascada; al pasar el mouse, se levantan con sombra. Con el teclado se navega con un selector, no con las provincias. Los textos del mapa (CABA, Islas Malvinas) se agrandan cuando el mapa se achica, para no bajar de 11px, y CABA y Tucumán tienen un área de toque invisible de 24px (más grande, o en más provincias, les roba toques a las vecinas: con cinco provincias, al tocar Salta el 72 % de su superficie elegía otra).

### Ranking de provincias

Los puestos usan empates: 1 + las provincias con más. El mismo criterio en la lista, la burbuja del mapa y la página de cada provincia. En la lista, el puesto se escribe una vez por grupo de empate ("4.º" y las filas de abajo en blanco, con "(empate)" para el lector de pantalla); en la burbuja, "Puesto 4.º de 24 (empate)" en una fila de texto, al lado de "Cada 100 mil hab. 0,4 proyectos". En el celular, la barra va debajo del nombre.

### Explorador

El mapa va primero: a la izquierda en escritorio (fijo al hacer scroll) y arriba en el celular. Los filtros van arriba de la lista, en su columna: Buscar, Provincia y Tema a la vista; "Quién lo hace" y las casillas detrás de "Más filtros (n)", en todas las pantallas. "Explorar el mapa" del hero llega al mapa, no a un formulario. En el celular, con una provincia o un filtro elegido, una barra fija sobre la lista dice qué se está mirando ("Tucumán · 5 proyectos", Cambiar, ✕).

## Do's and Don'ts

### Do:

- **Do** usar los tokens del tema (`text-ink`, `text-muted`, `bg-soft`, `border-line`, `bg-accent`…) para todo color de interfaz, así el modo oscuro funciona solo.
- **Do** usar las clases `.btn`, `.field`, `.link` y `.label` de `globals.css` (catálogo en `/design`) en vez de rearmar botones y campos con utilidades sueltas.
- **Do** poner todo titular en Space Grotesk 700 con tracking negativo y medida corta.
- **Do** acompañar cada color con significado (tipo, estado, escala del mapa) con su palabra.
- **Do** envolver cada animación en `prefers-reduced-motion: no-preference`, o apagarla con `reduce`.
- **Do** frenar lo que se mueve solo en loop con el mouse encima y con el foco adentro, como el hero y "Recién sumado". El hero no tiene botón de pausa: es una decisión del 12/12/2026, a sabiendas de que WCAG 2.2.2 pide uno.
- **Do** usar las curvas del sistema: `cubic-bezier(0.2, 0.8, 0.2, 1)` para entrar y `cubic-bezier(0.3, 1.6, 0.5, 1)` para el rebote de lo que se toca.
- **Do** mantener el foco visible con el anillo de 3px de Azul Mapa.

### Don't:

- **Don't** sumar un segundo color de acento ni gradientes violetas, glassmorphism o íconos 3D: es el look de SaaS genérico.
- **Don't** armar pantallas densas, con banners y colores institucionales, como un portal de gobierno.
- **Don't** llenar las páginas de KPIs y gráficos fríos como un dashboard corporativo: los números van grandes, pocos y con su frase.
- **Don't** usar colores saturados ni mayúsculas que griten: el tono es honesto, no de panfleto.
- **Don't** poner sombra en reposo en tarjetas, botones ni campos.
- **Don't** escribir colores con hex en los componentes: los de dato viven en `src/lib/types.ts` y entran por `tipoVars()`.
- **Don't** usar `bg-ink` para un bloque oscuro: en modo oscuro se vuelve claro. Para eso está `bg-inverse`.
- **Don't** animar algo vivo que no lo esté: el latido del estado solo va si el proyecto está Activo y verificado este mes.
