/**
 * Textos del sitio en castellano. Es la fuente: en.ts tiene que tener exactamente las mismas claves
 * (TypeScript avisa si falta alguna).
 */
export const es = {
  meta: {
    homeTitle: "civictech.ar — Tecnología cívica, provincia por provincia",
    homeDescription:
      "Mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos de toda la Argentina.",
    sumarTitle: "Sumá un proyecto",
    sumarDescription:
      "¿Hiciste algo para tu ciudad? Sumalo al mapa de la tecnología cívica argentina.",
    problemasTitle: "Problemas sin resolver",
    problemasDescription:
      "Lo que tu ciudad necesita y nadie construyó todavía. Votá, proponé y encará un problema.",
    problemasSoonDescription:
      "Próximamente: los problemas de tu ciudad que todavía no tienen herramienta, para que alguien los encare. Anotate y te avisamos cuando abra.",
    legalesTitle: "Términos, privacidad y cookies",
    legalesDescription:
      "Cómo funciona civictech.ar, qué datos juntamos y qué cookies usamos.",
    archivoTitle: "Proyecto del mes: el archivo",
    archivoDescription:
      "Todos los proyectos de tecnología cívica que destacamos, mes a mes.",
    colaborarTitle: "Colaborar",
    colaborarDescription:
      "civictech.ar es gratis y abierto. Ayudá sumando datos, metiendo código o difundiéndolo.",
    bajaTitle: "Baja del newsletter",
    provTitle: (name: string) => `Tecnología cívica en ${name}`,
    provDescription: (name: string, n: number) =>
      n > 0
        ? `${n} ${n === 1 ? "proyecto" : "proyectos"} de tecnología cívica en ${name}: mapas, alertas y herramientas hechas por vecinos, organizaciones y gobiernos.`
        : `Todavía no hay proyectos de tecnología cívica de ${name} en el mapa. Sumá el primero.`,
  },

  common: {
    project: ["proyecto", "proyectos"] as [string, string],
    problem: ["problema", "problemas"] as [string, string],
    sumarCta: "Sumá un proyecto",
    sumarShort: "Sumar",
    sumarCtaArrow: "Sumá un proyecto →",
    visit: "Visitar",
    by: "Por",
    visitNamed: (name: string) => `Visitar ${name}`,
    backToMap: "Volver al mapa",
    allArgentina: "Toda la Argentina",
    theArgentina: "la Argentina",
    nationalScope: "Alcance nacional",
    openSource: "Código abierto",
    openData: "Datos públicos",
    reviewed: "revisado",
    helpWanted: "Buscan ayuda:",
    likeLabel: "Me sirvió",
    copied: "Copiado ✓",
    langName: "English",
    langSwitch: "Read in English",
    langCode: "EN",
  },

  header: {
    navLabel: "Principal",
    explore: "Explorar",
    problems: "Problemas sin resolver",
    collaborate: "Colaborar",
    soon: "Pronto",
    theme: "Cambiar entre modo claro y oscuro",
    skip: "Saltar al contenido",
  },

  footer: {
    home: "civictech.ar, inicio",
    tagline:
      "El mapa de la tecnología cívica argentina. Una iniciativa abierta: si falta un proyecto o hay un dato mal, avisanos.",
    explore: "Explorar",
    theMap: "El mapa",
    whatGoesIn: "Qué entra",
    problems: "Problemas sin resolver",
    openApi: "API abierta",
    archive: "Proyecto del mes",
    contact: "Contacto",
    sources: "Fuentes",
    naturalEarth: "Natural Earth (límites provinciales)",
    citizenScience: "Mapeo nacional de ciencia ciudadana",
    press: "Notas de prensa de cada provincia",
    byProvince: "Tecnología cívica por provincia",
    provincesLabel: "Provincias",
    madeIn: "Hecho en Santa Fe, para toda la Argentina.",
    legalLabel: "Legales",
    terms: "Términos",
    privacy: "Privacidad",
    cookies: "Cookies",
    cookieSettings: "Configurar cookies",
    language: "Idioma",
  },

  hero: {
    kicker: "El mapa de la tecnología cívica argentina",
    titleA: "Lo que la gente",
    titleB: "construye para",
    titleLabel: "Lo que la gente construye para tu ciudad",
    explore: "Explorar el mapa →",
    statProjects: "proyectos en el mapa",
    statProvinces: "provincias con proyectos",
    statNational: "para participar desde todo el país",
    provTitleA: "Tecnología cívica",
    provTitleB: "en",
    provText: (name: string) =>
      `Mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos de ${name}. Filtralos por tema o por quién los hace.`,
    provEmpty: (name: string) =>
      `Todavía no tenemos proyectos de ${name} en el mapa. Si conocés un mapa, una alerta o una herramienta hecha para la provincia, sumala.`,
    provStat: (n: number, name: string) =>
      `${n === 1 ? "proyecto" : "proyectos"} en ${name}`,
  },

  home: {
    featuredLabel: "Proyecto del mes",
    featuredArchive: "Ver los anteriores",
    whatTitle: "Qué entra en el mapa",
    what: [
      [
        "Resuelve algo de un lugar",
        "Baches, inundaciones, patrimonio, transporte, ambiente: un problema concreto de una ciudad o provincia.",
      ],
      [
        "Está online y es abierto",
        "Cualquiera puede usarlo o consultarlo, sin pagar. Si usa datos públicos, mejor.",
      ],
      [
        "Dice quién lo hace y si sigue vivo",
        "Vecinos, emprendimientos, organizaciones, universidades, gobiernos o espacios políticos: todos entran, con una etiqueta clara. Cada ficha muestra si está activa, pausada o archivada, y cuándo la revisamos.",
      ],
      [
        "Lo chequeamos solos",
        "Una vez por semana un robot revisa que cada link responda. Si un proyecto deja de responder, pasa a “pausado” hasta que alguien confirme que sigue vivo.",
      ],
    ] as [string, string][],
    apiKicker: "API abierta",
    apiTitle: "El mapa también es un dato abierto",
    apiText:
      "Todo el directorio está disponible como JSON, sin registro. Usalo para tu propio mapa, una investigación o un bot. Licencia CC BY-NC-SA: citá la fuente y compartí igual.",
    apiCopy: "Copiar el endpoint",
    ctaTitle: "¿Hiciste algo para tu ciudad?",
    ctaText: "Sumalo al mapa. Revisamos cada proyecto antes de publicarlo.",
  },

  explorer: {
    showingAll: "Mostrando todo el país",
    inProvince: (n: string) => `${n} en la provincia`,
    search: "Buscar",
    searchPh: "Nombre, tema o quién lo hace",
    province: "Provincia",
    tema: "Tema",
    allTemas: "Todos los temas",
    who: "Quién lo hace",
    all: "Todos",
    extraFilters: "Filtros extra",
    onlyActive: "Solo activos",
    openSource: "Código abierto",
    helpWanted: "Buscan ayuda",
    removeFilter: (l: string) => `Quitar filtro ${l}`,
    clearAll: "Limpiar todo",
    pickProvince: "Elegí una provincia",
    hoverHint: "Pasá el mouse o tocá el mapa",
    mapLabel:
      "Mapa de Argentina por provincia. Usá también el selector de provincia.",
    malvinas: "Islas Malvinas",
    legendNone: "Sin proyectos",
    legendMany: "6 o más",
    profile: "Perfil",
    seeAll: "Ver todos ✕",
    openDataFor: (name: string) => `Datos abiertos para construir en ${name}:`,
    nationPortal: "datos.gob.ar (Nación)",
    emptyTitle: (name: string) => `Todavía no hay proyectos de ${name}`,
    emptyText:
      "¿Conocés uno? Un mapa, una alerta, un archivo o una herramienta hecha para la provincia.",
    emptyCta: "Sumá el primero",
    nationalTitle: "En todo el país",
    nationalText:
      "Proyectos de alcance nacional en los que podés participar desde cualquier provincia. Los que tienen base en Buenos Aires también aparecen en CABA.",
    sourcesNote:
      "Primera carga armada a partir de notas de prensa de todo el país, del mapeo nacional de ciencia ciudadana y del Civic Tech Field Guide. Falta verificar los datos uno por uno.",
    descNote: "",
    seeMakerProjects: "Ver todos sus proyectos",
    pagination: "Páginas de proyectos",
    showing: (a: number, b: number, n: number) => `Mostrando ${a}–${b} de ${n}`,
    prevPage: "Página anterior",
    nextPage: "Página siguiente",
    pageN: (n: number) => `Página ${n}`,
  },

  race: {
    kicker: "La carrera por provincia",
    title: "¿Qué provincia construye más para su gente?",
    text: "Contamos los proyectos de cada provincia. Por habitante, las provincias chicas también pueden ganar.",
    mode: "Cómo contar",
    total: "Total",
    perPerson: "Por habitante",
    perMillion: "por millón",
    seeAll: (n: number) => `Ver las ${n} provincias`,
    seeLess: "Ver menos",
    source: "Población: Censo 2022 (INDEC).",
    share: "Compartir el ranking",
    copied: "¡Link copiado!",
    shareText:
      "¿Qué provincia construye más tecnología cívica? Mirá el ranking en civictech.ar",
    gapKicker: "Desafío",
    gapTitle: (n: number) =>
      n === 1
        ? "Falta 1 provincia para completar el mapa"
        : `Faltan ${n} provincias para completar el mapa`,
    gapProgress: (n: number) => `${n} de 24 provincias con proyectos`,
    gapText:
      "Todavía nadie cargó un proyecto de estas provincias. El primero de cada una queda en el mapa como fundador.",
    gapZero: "0 proyectos",
    gapCta: "Sé el primero",
    gapOr: "¿Conocés uno que ya exista? Sumalo igual, también cuenta.",
    complete: "¡Las 24 provincias tienen proyectos!",
  },

  buzz: {
    title: "Lo que se dice de",
    more: "Ver más en X",
    demo: "Modo demo: los posts son ejemplos.",
  },

  share: {
    button: "Compartir",
    title: (name: string) => `Tecnología cívica en ${name}`,
    text: (name: string, n: number) =>
      n > 0
        ? `${n} ${n === 1 ? "proyecto" : "proyectos"} de tecnología cívica en ${name}, en civictech.ar`
        : `¿Conocés tecnología cívica hecha en ${name}? Sumala a civictech.ar`,
    copy: "Copiar link",
    copied: "¡Link copiado!",
    whatsapp: "WhatsApp",
    x: "X",
    menuLabel: (name: string) => `Compartir ${name}`,
  },

  newsletter: {
    label: "Un proyecto por mes, en tu mail",
    hint: "Sin spam. Cortás cuando quieras.",
    privacy: "Privacidad",
    placeholder: "vos@mail.com",
    submit: "Suscribirme",
    sending: "Suscribiendo…",
    done: "¡Listo! El mes que viene te llega el próximo.",
  },

  sumar: {
    thanksTitle: (name: string) => `¡Gracias por sumar ${name}!`,
    thanksTextA: "Lo revisamos y te escribimos a",
    thanksTextB: (place: string) => `cuando aparezca en el mapa de ${place}.`,
    wholeCountryLower: "todo el país",
    wholeCountry: "Todo el país",
    another: "Sumar otro",
    badgeOpenData: "Datos abiertos",
    badgeOss: "Código abierto",
    badgeAuthor: "Cargado por su autor",
    kicker: "Sumá un proyecto",
    title: "¿Hiciste algo para tu ciudad?",
    intro:
      "También podés sumar un proyecto que conozcas aunque no sea tuyo. Revisamos cada uno antes de ponerlo en el mapa.",
    legendProject: "El proyecto",
    name: "Nombre",
    link: "Link",
    problem: "¿Qué problema resuelve?",
    problemHint: "Una o dos líneas, en criollo.",
    problemPh:
      "Te avisa cuándo pasa el colectivo y cuánto falta para que llegue.",
    charsLeft: (n: number) => `${n} caracteres disponibles`,
    province: "Provincia",
    place: "Ciudad o zona",
    tema: "Tema",
    who: "¿Quién lo hace?",
    whoLabel: "Quién lo hace",
    status: "Estado",
    help: "¿Buscan ayuda?",
    helpHint: "Elegí lo que necesitan, si necesitan algo.",
    helpLabel: "Buscan ayuda",
    usesOpenData: "Usa datos abiertos o públicos",
    isOss: "El código es abierto",
    repo: "Repositorio",
    repoPh: "github.com/usuario/proyecto",
    legendWho: "Quién lo carga",
    relationLabel: "Tu relación con el proyecto",
    iMadeIt: "Lo hice yo",
    iKnowIt: "Lo conozco",
    yourName: "Tu nombre",
    yourNamePh: "Nombre y apellido",
    yourEmail: "Tu email",
    sent: "Enviado",
    sending: "Enviando…",
    submit: "Sumar al mapa →",
    legalA: "No publicamos tu email. Al enviarlo aceptás los",
    legalTerms: "términos",
    legalAnd: "y la",
    legalPrivacy: "política de privacidad",
    previewLabel: "Vista previa",
    previewTitle: "Así se va a ver en el mapa",
    previewName: "Tu proyecto",
    previewDesc: "Una o dos líneas sobre qué problema resuelve.",
    previewNote:
      "Se actualiza mientras escribís. Cuando lo publiquemos, la provincia se pinta en el mapa.",
  },

  problemas: {
    kicker: "Problemas sin resolver",
    title: "Lo que tu ciudad necesita y nadie construyó",
    intro:
      "Los vecinos cuentan un problema de su ciudad que todavía no tiene herramienta. Quien sabe construir elige uno y avisa que lo encara. Cuando hay algo andando, pasa al mapa.",
    demo: "Modo demo: los problemas y votos son ejemplos.",
    soonBadge: "Próximamente",
    soonText:
      "Estamos preparando esta sección. Anotate al newsletter y te avisamos cuando abra.",
    count: (n: number) => (n === 1 ? "1 problema" : `${n} problemas`),
    inCountry: " en todo el país",
    inPlace: (p: string) => ` en ${p}`,
    province: "Provincia",
    all: "Todas",
    order: "Ordenar",
    mostVoted: "Más pedidos",
    newest: "Más nuevos",
    meToo: "a mí también",
    meTooLabel: "A mí también me pasa",
    takers: (n: number) =>
      n === 0
        ? "Nadie lo está encarando todavía"
        : n === 1
          ? "1 persona lo está encarando"
          : `${n} personas lo están encarando`,
    taking: "Lo estás encarando ✓",
    take: "Yo lo encaro",
    emptyTitle: (p: string) => `Todavía nadie contó un problema de ${p}`,
    emptyText: "Sé el primero: usá el formulario de al lado.",
    thanks: "¡Gracias!",
    thanksText:
      "Lo revisamos y en uno o dos días aparece en la lista. Después compartilo para que más vecinos digan “a mí también”.",
    another: "Contar otro",
    formTitle: "Contá un problema",
    what: "¿Qué te gustaría que exista?",
    whatPh: "Saber cuándo pasa el colectivo",
    tell: "Contalo en dos líneas",
    tellPh: "Los horarios cambian y nadie avisa…",
    city: "Ciudad",
    cityPh: "Tu ciudad",
    sending: "Enviando…",
    submit: "Enviar problema",
    note: "No pedimos tu nombre. Lo revisamos antes de publicarlo.",
    goal: 50,
    goalLeft: (n: number) =>
      n === 1
        ? "Falta 1 voto para abrirlo como desafío"
        : `Faltan ${n} votos para abrirlo como desafío`,
    goalOpen: "Desafío abierto: buscamos quién lo haga",
    voted: (left: number) =>
      left > 0
        ? `¡Sumaste tu voto! Compartilo: faltan ${left} para abrir el desafío.`
        : "¡Sumaste tu voto! Compartilo para que alguien lo encare.",
    shareText: (n: number, place: string, title: string) =>
      `${n} ${n === 1 ? "persona" : "personas"} en ${place} quieren esto: “${title}”. ¿Te pasa también? Votá en civictech.ar`,
    copyLink: "Copiar link",
    copied: "Copiado ✓",
  },

  project: {
    metaTitle: (name: string, where: string) =>
      `${name}, tecnología cívica en ${where}`,
    metaFallback: (name: string, where: string) =>
      `${name}: proyecto de tecnología cívica de ${where}.`,
    province: "Provincia",
    place: "Lugar",
    scope: "Alcance",
    wholeCountry: "Todo el país",
    tema: "Tema",
    who: "Quién lo hace",
    maker: "Hecho por",
    status: "Estado",
    crumbsLabel: "Estás en",
    home: "Inicio",
    noDescription:
      "Todavía no tenemos una descripción de este proyecto. Si lo conocés, contanos de qué se trata.",
    seeCode: "Ver el código ↗",
    helpWith: "Buscan ayuda con:",
    helpViaSite: "Escribiles desde su sitio.",
    helpViaUs: "Escribinos y te ponemos en contacto.",
    fixA: "¿Sos parte de este proyecto o ves un dato mal?",
    fixLink: "Escribinos",
    fixB: "y lo corregimos.",
    fixSubject: (name: string) => `Corrección: ${name}`,
    moreIn: (name: string) => `Más tecnología cívica en ${name}`,
    moreNational: "Más proyectos de alcance nacional",
    allIn: (name: string) => `Ver todos los proyectos de ${name} →`,
    keyword: "tecnología cívica",
  },

  baja: {
    okTitle: "Listo, te dimos de baja",
    okText:
      "No te vamos a mandar más mails. Si fue sin querer, podés volver a suscribirte desde la home.",
    badTitle: "Ese link no funciona",
    badText:
      "Puede que ya te hayas dado de baja. Si seguís recibiendo mails, escribinos a hola@civictech.ar.",
    processing: "Procesando…",
  },

  legal: {
    kicker: "Legales",
    title: "Términos, privacidad y cookies",
    intro:
      "Lo escribimos en criollo para que se entienda. Si algo no queda claro, escribinos a hola@civictech.ar.",
    updated: "Última actualización: 1 de diciembre de 2026",
    onThisPage: "En esta página",
    privacy: "Privacidad",
    cookies: "Cookies",
    terms: "Términos de uso",
    translationNote: "",
  },

  archivo: {
    kicker: "Proyecto del mes",
    title: "Un proyecto por mes, desde el primero",
    intro:
      "Cada mes elegimos un proyecto de tecnología cívica para contar en el newsletter. Acá están todos, del más nuevo al más viejo.",
    current: "Este mes",
    seeProject: "Ver la ficha",
    empty: "Todavía no destacamos ningún proyecto.",
    subscribeTitle: "¿Querés recibir el próximo?",
  },

  notFound: {
    title: "Esta página no existe",
    text: "Puede que el link esté mal o que el proyecto ya no esté en el mapa.",
  },

  colaborar: {
    kicker: "Colaborar",
    title: "El mapa lo hacemos entre todos",
    intro:
      "civictech.ar es gratis, abierto y lo mantiene una sola persona en sus ratos libres. Hay muchas formas de darle una mano, y la mayoría no cuestan plata.",
    datosTitle: "Sumá datos",
    datosText:
      "¿Conocés un proyecto que falta? ¿Un link caído o un dato mal? Cada aviso hace el mapa más confiable.",
    datosCta: "Sumá un proyecto",
    codigoTitle: "Meté código",
    codigoText:
      "El sitio es de código abierto. Hay issues para todos los niveles: desde corregir un texto hasta mejorar el mapa.",
    codigoCta: "Ver el repo en GitHub",
    difundirTitle: "Difundilo",
    difundirText:
      "Compartilo con quien hace cosas para su ciudad: periodistas, docentes, organizaciones, gente de tu barrio.",
    difundirCta: "Copiar link",
  },

  cookies: {
    region: "Aviso de cookies",
    title: "¿Nos dejás medir?",
    text: "Usamos cookies de analítica para saber qué partes del mapa sirven. Solo se activan si aceptás.",
    see: "Ver cookies",
    necessary: "Necesarias",
    necessaryShort: "Hacen funcionar el sitio.",
    necessaryLong: "Hacen funcionar el sitio. No se pueden apagar.",
    alwaysOn: "Siempre activas",
    analytics: "Analítica",
    analyticsShort: "Google Analytics, sin tu IP.",
    analyticsLong: "Nos ayuda a saber qué partes del mapa sirven.",
    analyticsLabel: "Cookies de analítica",
    onlyNecessary: "Solo necesarias",
    acceptAll: "Aceptar todas",
    save: "Guardar mi elección",
    choose: "Elegir qué aceptar",
    reopen: "Configurar cookies",
    saved: "✓ Guardado:",
    savedAll: "necesarias y analítica.",
    savedNecessary: "solo necesarias.",
  },

  errors: {
    email: "Revisá el email.",
    robot: "No pudimos verificar que no seas un robot.",
    subscribe: "No pudimos suscribirte. Probá de nuevo.",
    missing: (fields: string[]) => `Falta completar ${fields.join(", ")}.`,
    fName: "el nombre",
    fProblem: "qué problema resuelve",
    fLink: "el link",
    fEmail: "un email válido",
    descLong: "La descripción tiene que tener hasta 160 caracteres.",
    badLink: "El link tiene que empezar con http:// o https://.",
    pickWho: "Elegí quién lo hace.",
    badHelp: "Opción de ayuda inválida.",
    saveProject: "No pudimos guardar el proyecto. Probá de nuevo en un rato.",
    badVote: "Voto inválido.",
    badProject: "Proyecto inválido.",
    badProblem: "Problema inválido.",
    notSaved: "No se pudo guardar.",
    tellUs: "Contanos qué te gustaría que exista y por qué.",
    tooLong: "Es un poco largo: acortalo.",
    saveProblem: "No pudimos guardarlo. Probá de nuevo en un rato.",
  },

  og: {
    provSubtitle: (n: number) =>
      n > 0
        ? `${n === 1 ? "1 proyecto hecho" : `${n} proyectos hechos`} por vecinos, organizaciones y gobiernos`
        : "Todavía no hay proyectos. Sumá el primero.",
    projectFallback: (where: string) => `Tecnología cívica de ${where}`,
    provAlt: "Mapa de la Argentina con la provincia resaltada",
    projectAlt:
      "Ficha del proyecto en el mapa de la tecnología cívica argentina",
  },

  data: {
    unclassified: "Sin clasificar",
    tipos: {
      Vecinos: "Vecinos",
      Emprendimiento: "Emprendimiento",
      ONG: "ONG",
      Universidad: "Universidad",
      "Ciencia ciudadana": "Ciencia ciudadana",
      Gobierno: "Gobierno",
      "Espacio político": "Espacio político",
    } as Record<string, string>,
    estados: {
      Activo: "Activo",
      Prototipo: "Prototipo",
      Pausado: "Pausado",
      Archivado: "Archivado",
      "Sin revisar": "Sin revisar",
    } as Record<string, string>,
    temas: {} as Record<string, string>,
    help: {} as Record<string, string>,
  },

  months: {
    short: [
      "ene",
      "feb",
      "mar",
      "abr",
      "may",
      "jun",
      "jul",
      "ago",
      "sep",
      "oct",
      "nov",
      "dic",
    ],
    long: [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre",
    ],
  },
};
