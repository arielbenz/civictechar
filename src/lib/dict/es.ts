import type { ArticuloSlug } from "../articulos";

/**
 * Textos del sitio en castellano. Es la fuente: en.ts tiene que tener exactamente las mismas claves
 * (TypeScript avisa si falta alguna).
 */
export const es = {
  meta: {
    homeTitle: "civictech.ar — Tecnología cívica argentina, por provincia",
    homeDescription:
      "Mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos de toda la Argentina.",
    sumarTitle: "Sumá un proyecto",
    sumarDescription:
      "¿Hiciste un mapa, una alerta o una herramienta para tu ciudad? Sumalo al mapa de la tecnología cívica argentina. Lo revisamos antes de publicarlo.",
    problemasTitle: "Problemas sin resolver",
    problemasDescription:
      "Lo que tu ciudad necesita y nadie construyó todavía. Votá, proponé y encará un problema.",
    problemasSoonDescription:
      "Próximamente: los problemas de tu ciudad que todavía no tienen herramienta, para que alguien los encare. Anotate y te avisamos cuando abra.",
    legalesTitle: "Términos, privacidad y cookies",
    legalesDescription:
      "Términos de uso de civictech.ar, qué datos personales juntamos y para qué, qué cookies usamos y cómo pedir que borremos tus datos.",
    archivoTitle: "Proyecto del mes: el archivo",
    archivoDescription:
      "Todos los proyectos de tecnología cívica argentina que destacamos, mes a mes: qué hacen, quién los hace y dónde verlos.",
    colaborarTitle: "Colaborar",
    metodologiaTitle: "Cómo trabajamos",
    quienesTitle: "Quiénes somos",
    quienesDescription:
      "Quién hace civictech.ar, el directorio abierto de la tecnología cívica argentina: Ariel Benz lo arma y lo mantiene desde Santa Fe. Cómo contactarnos.",
    metodologiaDescription:
      "Cómo se arma el mapa de la tecnología cívica argentina: qué entra, de dónde salen los proyectos, cómo se revisan y se mantienen al día, y cómo usar los datos.",
    datosTitle: "Datos abiertos",
    datosDescription:
      "El directorio de tecnología cívica argentina como dato abierto: API en JSON, CSV, copias mensuales con DOI, qué trae cada campo, ejemplos y cómo citarlo.",
    colaborarDescription:
      "civictech.ar es gratis y de código abierto. Ayudá a que el mapa crezca: sumá proyectos, corregí fichas, metele código o difundilo.",
    estadisticasTitle: "Estadísticas abiertas",
    estadisticasDescription:
      "Cuántos proyectos de tecnología cívica hay en cada provincia, quién los hace, de qué temas y cuántos siguen activos.",
    recursosTitle: "Recursos",
    recursosDescription:
      "Charlas, datos abiertos, guías para pedir información pública y comunidades para arrancar un proyecto de tecnología cívica.",
    confirmarTitle: "Confirmá tu suscripción",
    bajaTitle: "Baja del newsletter",
    articulosTitle: "Artículos",
    articulosDescription:
      "Qué es la tecnología cívica, cómo funciona y quién la hace en la Argentina, contado con los datos del directorio.",
    provTitle: (name: string) => `Tecnología cívica en ${name}`,
  },

  common: {
    moreOrgs: (n: number) =>
      n === 1 ? "y 1 organización más" : `y ${n} organizaciones más`,
    helpWantedTitle: "Buscan ayuda",
    wantToHelp: "Quiero ayudar",
    nationwide: "Nacional",
    liveThisMonth: "activo este mes",
    project: ["proyecto", "proyectos"] as [string, string],
    problem: ["problema", "problemas"] as [string, string],
    sumarCta: "Sumá un proyecto",
    sumarShort: "Sumar",
    sumarCtaArrow: "Sumá un proyecto →",
    visit: "Visitar",
    addLink: "Sumá el link",
    addLinkTitle: "Este proyecto no tiene link. Si lo conocés, avisanos.",
    inSpanish: "Todavía sin traducir: está en castellano",
    visitNamed: (name: string) => `Visitar ${name}`,
    backToMap: "Volver al mapa",
    allArgentina: "Toda la Argentina",
    theArgentina: "la Argentina",
    openSource: "Código abierto",
    openData: "Datos públicos",
    verifiedOn: (month: string) => `Revisado en ${month}`,
    reviewedAbbr: "revisado",
    helpWanted: "Buscan ayuda:",
    likeLabel: "Me sirvió",
    copied: "Copiado ✓",
  },

  header: {
    navLabel: "Principal",
    explore: "Explorar",
    problems: "Problemas sin resolver",
    collaborate: "Colaborar",
    data: "Datos",
    theme: "Cambiar entre modo claro y oscuro",
    skip: "Saltar al contenido",
    menu: "Menú",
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
    stats: "Estadísticas",
    resources: "Recursos",
    articles: "Artículos",
    contact: "Contacto",
    sources: "Fuentes",
    naturalEarth: "Natural Earth (límites provinciales)",
    citizenScience: "Mapeo nacional de ciencia ciudadana",
    press: "Notas de prensa de cada provincia",
    byProvince: "Tecnología cívica por provincia",
    provincesLabel: "Provincias",
    madeIn: "Hecho en Santa Fe por",
    legalLabel: "Legales",
    terms: "Términos",
    privacy: "Privacidad",
    cookies: "Cookies",
  },

  hero: {
    kicker: "El mapa de la tecnología cívica argentina",
    titleA: "Lo que la gente",
    titleB: "construye para",
    titleLabel: "Lo que la gente construye para tu ciudad",
    explore: "Explorar el mapa",
    statProjects: (local: number, national: number) =>
      `proyectos en el directorio: ${local} en provincias y ${national} nacionales`,
    statRunning: "siguen en marcha: activos o en prototipo",
    proof:
      "Cada proyecto pasa por moderación y un robot revisa sus links todas las semanas.",
    proofLink: "Cómo lo hacemos",
    provRunning: (name: string) => `en marcha en ${name}`,
    provTitleA: "Tecnología cívica",
    provTitleB: "en",
    provText: (name: string) =>
      `Mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos de ${name}. Filtralos por tema o por quién los hace.`,
    provEmpty: (name: string) =>
      `Todavía no tenemos proyectos de ${name} en el mapa. Si conocés un mapa, una alerta o una herramienta hecha para la provincia, sumala.`,
    provStat: (n: number, name: string) =>
      `${n === 1 ? "proyecto" : "proyectos"} en ${name}`,
    provGoal: (name: string, running: number, missing: number) =>
      `${name} tiene ${running === 1 ? "1 proyecto en marcha" : `${running} proyectos en marcha`}: ${missing === 1 ? "le falta 1" : `le faltan ${missing}`} para llegar a 3, la meta del desafío de las provincias. ¿Conocés alguno?`,
    fresh: "Recién sumado",
    recent: "Ver los recientes",
    rank: (n: number) => `${n}.º`,
    rankCount: "de 24 en cantidad",
    rankCap: "cada 100 mil habitantes",
    cities: (n: number): string =>
      n === 1 ? "ciudad en el mapa" : "ciudades en el mapa",
    shapeLabel: (name: string, cities: string) =>
      `Silueta de ${name}${cities ? ` con ${cities}` : ""}`,
  },

  home: {
    featuredLabel: "Proyecto del mes",
    featuredLast: "El último proyecto del mes",
    featuredArchive: "Ver los anteriores",
    whatTitle: "Qué entra en el mapa",
    howWeWork: "Cómo armamos el mapa, paso a paso",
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
        "Un robot revisa los links",
        "Una vez por semana un robot revisa que cada link responda. Si el de un proyecto activo falla tres semanas seguidas, pasa a “sin novedades” hasta que alguien confirme que sigue vivo.",
      ],
    ] as [string, string][],
    apiKicker: "Datos abiertos",
    apiTitle: "El mapa también es un dato abierto",
    apiText:
      "Todo el directorio está disponible como JSON, sin registro. Usalo para tu propio mapa, una investigación o un bot. Licencia CC BY-NC-SA: citá la fuente, sin uso comercial, y compartí igual.",
    apiCopy: "Copiar el link de los datos",
    apiDoi: "Copia mensual con DOI",
    apiCite: "Cómo citar",
    apiReviewed: (date: string) => `Última revisión de una ficha: ${date}`,
    apiCsv: "Descargar en CSV",
    apiDocs: "Cómo usar los datos",
  },

  quickView: {
    close: "Cerrar",
    status: "Estado",
    checked: "Revisado",
    notYet: "Todavía no",
    code: "Código abierto",
    seeCode: "Sí, ver el código",
    data: "Datos abiertos",
    yes: "Sí",
    notKnown: "No, que sepamos",
    full: "Ficha completa",
    visit: "Visitar el sitio",
    noUrl: "Todavía sin link",
    report: "Avisar un cambio",
    mayNotWork: "Puede que ya no esté funcionando.",
  },

  explorer: {
    popover: {
      summaryProjects: (n: number) =>
        n === 1 ? "1 proyecto" : `${n} proyectos`,
      summaryRunning: (n: number) => `${n} en marcha`,
      rankLabel: "Puesto",
      rankValue: (n: number) => `${n}.º de 24`,
      tie: "empate",
      seeList: (n: number) =>
        n === 1 ? "Ver el proyecto" : `Ver los ${n} proyectos`,
      per100k: "Cada 100 mil hab.",
      per100kValue: (x: string) => `${x} proyectos`,
      withFilters: (n: number) => `${n} con estos filtros`,
      seePage: (name: string) => `Ir a la página de ${name}`,
      gap: (n: number) =>
        `Le ${n === 1 ? "falta 1 proyecto" : `faltan ${n} proyectos`} en marcha para el desafío. ¿Conocés uno?`,
      gapCta: "Sumalo",
    },
    voteThanks: (prov: string | null) =>
      `¡Gracias por votar! ¿Conocés otro de ${prov ?? "tu provincia"}?`,
    voteCta: "Sumalo",
    sortLabel: "Ordenar",
    sorts: {
      activos: "En marcha primero",
      votos: "Más votados",
      recientes: "Recientes",
      az: "A–Z",
    },
    ofTotal: (n: number, total: number) =>
      `${n} de ${total} ${total === 1 ? "proyecto" : "proyectos"}`,
    search: "Buscar",
    searchPh: "Nombre, tema o autor",
    province: "Provincia",
    tema: "Tema",
    who: "Quién lo hace",
    all: "Todos",
    extraFilters: "Filtros extra",
    showFilters: "Más filtros",
    filtersMobile: "Filtros",
    hideFilters: "Menos filtros",
    onlyActive: "Solo en marcha",
    change: "Cambiar",
    openSource: "Código abierto",
    helpWanted: "Buscan ayuda",
    removeFilter: (l: string) => `Quitar filtro ${l}`,
    clearAll: "Sacar búsqueda y filtros",
    seeAllArgentina: "Ver toda la Argentina",
    pickProvince: "Elegí una provincia",
    compareHint: "Elegí otra provincia para verla",
    mapSummary: (n: number) => `${n} en provincias`,
    mapOfTotal: (n: number, total: number, nat = 0) =>
      `${n} de ${total} en provincias${nat ? ` (+${nat} ${nat === 1 ? "nacional" : "nacionales"})` : ""}`,
    legendCity: "Ciudad con proyectos",
    mapLabel:
      "Mapa de Argentina por provincia. Usá también el selector de provincia.",
    malvinas: "Islas Malvinas",
    legendNone: "Sin proyectos",
    legendNoneFiltered: "Ninguno con estos filtros",
    trust:
      "Entran herramientas abiertas que resuelven algo concreto de un lugar. Cada provincia cuenta sus proyectos locales; los nacionales van aparte.",
    trustLink: "Cómo lo hacemos",
    citeLink: "Cómo citar los datos",
    legendMany: "10 o más",
    profile: "Proyectos de",
    seeAll: "Ver todos",
    openDataFor: (name: string) => `Datos abiertos para construir en ${name}:`,
    emptyTitle: (name: string) => `Todavía no hay proyectos de ${name}`,
    emptyText:
      "¿Conocés uno? Un mapa, una alerta, un archivo o una herramienta hecha para la provincia.",
    emptyCta: "Sumá el primero",
    noMatchQuery: (q: string) => `Ningún proyecto coincide con “${q}”`,
    noMatch: "Ningún proyecto coincide con estos filtros",
    noMatchIn: (name: string) => `Buscamos en ${name}.`,
    noMatchText: "Probá con otras palabras o sacá algún filtro.",
    noMatchWide: "Probá con otras palabras o buscá en todo el país.",
    noMatchWords: "Probá con otras palabras.",
    noMatchNowhere:
      "Tampoco hay en el resto del país: probá con otras palabras.",
    noneHere: "Sin proyectos acá",
    noMatchFilters: "Sacá algún filtro para ver más.",
    seeNationwide: (n: number) =>
      n === 1 ? "Ver 1 en todo el país" : `Ver ${n} en todo el país`,
    knowOne: (name: string) => `¿Conocés uno de ${name}?`,
    knowOneAny: "¿Conocés uno?",
    skipToRanking: "Saltar al ranking de provincias",
    clearSearch: "Borrar la búsqueda",
    clearFilters: "Sacar los filtros",
    nationalTitle: "Nacionales",
    nationalCount: (n: number) => (n === 1 ? "1 proyecto" : `${n} proyectos`),
    nationalOf: (n: number, total: number) => `${n} de ${total}`,
    nationalRunning: "En marcha",
    nationalStopped: "Los que no están en marcha",
    nationalAll: (n: number) => `Ver los ${n}`,
    nationalLess: "Ver menos",
    nationalText:
      "Funcionan en todo el país: podés participar desde cualquier provincia.",
    sourcesNote:
      "Armado a partir de notas de prensa de todo el país, del mapeo nacional de ciencia ciudadana, del Civic Tech Field Guide y de lo que suma la gente.",
    loadMore: (n: number) => `Ver ${n} más`,
    loadAll: (n: number) => `Ver los ${n}`,
  },

  race: {
    kicker: "La carrera por provincia",
    title: "¿De qué provincia conocemos más proyectos?",
    text: "Contamos todos los proyectos de cada provincia que hay en el mapa, en marcha o no; el desafío cuenta solo los en marcha. Mide lo que encontramos, no todo lo que existe. Por habitante, las provincias chicas también pueden ganar.",
    mode: "Cómo contar",
    total: "Total",
    perPerson: "Por habitante",
    per100k: "c/100 mil hab.",
    seeAll: (n: number) => `Ver las ${n} provincias`,
    seeLess: "Ver menos",
    source: "Población: Censo 2022 (INDEC).",
    share: "Compartir el ranking",
    copied: "¡Link copiado!",
    shareText:
      "¿De qué provincia hay más tecnología cívica en el mapa? Mirá el ranking en civictech.ar",
    gapKicker: "Desafío",
    gapTitle: "Que cada provincia tenga 3 proyectos en marcha",
    gapProgress: (n: number) => `${n} de 24 ya tienen 3 o más en marcha`,
    gapRule: "En marcha: activos o en prototipo.",
    gapTable: "Ver la tabla del desafío",
    gapAlmost: "Ya tienen alguno en marcha:",
    gapNone: "Todavía sin proyectos en marcha:",
    gapCta: "Sumá uno de tu provincia",
    gapOr: "¿Conocés uno que ya exista? Sumalo igual, también cuenta.",
    complete: "¡Las 24 provincias tienen 3 o más en marcha!",
    tie: "empate",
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
    download: "Descargar la imagen",
    downloadHint: (name: string) =>
      `La imagen de ${name} para compartir en redes o usar en una nota.`,
    whatsapp: "WhatsApp",
    x: "X",
    menuLabel: (name: string) => `Compartir ${name}`,
    projectText: (name: string) =>
      `${name}, en civictech.ar: el mapa de la tecnología cívica argentina`,
  },

  newsletter: {
    label: "Un proyecto por mes, en tu mail",
    hint: "Sin spam. Cortás cuando quieras.",
    privacy: "Privacidad",
    placeholder: "vos@mail.com",
    submit: "Suscribirme",
    sending: "Suscribiendo…",
    done: "Te mandamos un mail: abrilo y confirmá la suscripción.",
  },

  sumar: {
    mapLabel: (name: string) => `Mapa de Argentina con ${name} marcada`,
    mapLabelAll: "Mapa de Argentina con todo el país marcado",
    mapNote: (name: string) =>
      `Va a aparecer en ${name}. Cuando lo publiquemos, la provincia se pinta en el mapa.`,
    thanksTitle: (name: string) => `¡Gracias por sumar ${name}!`,
    thanksTextA: "Lo revisamos y te escribimos a",
    thanksTextB: (place: string) => `cuando aparezca en el mapa de ${place}.`,
    wholeCountryLower: "todo el país",
    wholeCountry: "Todo el país",
    another: "Sumar otro",
    badgeOpenData: "Datos públicos",
    badgeOss: "Código abierto",
    badgeAuthor: "Cargado por su autor",
    kicker: "Sumá un proyecto",
    title: "¿Hiciste algo para tu ciudad?",
    intro:
      "También podés sumar un proyecto que conozcas aunque no sea tuyo. Revisamos cada uno antes de ponerlo en el mapa.",
    optional: "(opcional)",
    dupText: (name: string) => `${name} ya está en el mapa:`,
    dupLink: "mirá su ficha",
    dupHint:
      "Si hay algo para corregir, avisalo desde ahí. Si es otro proyecto que se llama igual, seguí nomás.",
    draftRestored: "Recuperamos lo que habías escrito.",
    draftClear: "Empezar de cero",
    legendProject: "El proyecto",
    name: "Nombre",
    link: "Link",
    problem: "¿Qué problema resuelve?",
    problemHint: "Una o dos líneas, en criollo.",
    problemPh:
      "Ej.: te avisa cuándo pasa el colectivo y cuánto falta para que llegue.",
    namePh: "Ej.: Cota Cero",
    linkPh: "Ej.: cotacerosf.com",
    placePh: "Ej.: Rosario",
    charsLeft: (n: number) => `${n} caracteres disponibles`,
    province: "Provincia",
    place: "Ciudad o zona",
    tema: "Tema",
    who: "¿Quién lo hace?",
    whoLabel: "Quién lo hace",
    maker: "Hecho por",
    makerPh: "Ej.: Municipalidad de Rosario o Ana Pérez",
    makerUrl: "Link de quien lo hace",
    makerUrlPh: "Su sitio o LinkedIn",
    status: "Estado",
    help: "¿Buscan ayuda?",
    helpHint: "Elegí lo que necesitan, si necesitan algo.",
    helpLabel: "Buscan ayuda",
    usesOpenData: "Usa o publica datos públicos",
    isOss: "El código es abierto",
    repo: "Repositorio",
    repoPh: "Ej.: github.com/usuario/proyecto",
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
    previewNote: "Se actualiza mientras escribís.",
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
    lastCheck: "Última verificación",
    alsoOn: "También en",
    neverChecked: "Todavía no",
    fix: {
      title: "¿Algo cambió?",
      text: "Si sos parte del proyecto o ves un dato desactualizado, avisanos. Lo revisamos antes de cambiar la ficha.",
      open: "Avisar un cambio",
      kindLabel: "Qué pasa",
      kinds: {
        cerro: "Cerró o ya no funciona",
        link: "Cambió el link",
        datos: "Hay un dato mal",
        novedades: "Sigue activo o tiene novedades",
      } as Record<string, string>,
      message: "Contanos qué cambió",
      messagePh: "Por ejemplo: el sitio nuevo es…, ahora lo hace…",
      member: "Soy parte del proyecto",
      email: "Tu email (opcional)",
      emailHint: "Solo para avisarte cuando actualicemos la ficha.",
      submit: "Mandar",
      sending: "Mandando…",
      cancel: "Cancelar",
      thanks: "¡Gracias! Lo revisamos y actualizamos la ficha.",
    },
    badge: {
      title: "¿Es tu proyecto?",
      text: "Sumá la insignia a tu sitio o a tu README: lleva a esta ficha y ayuda a que más gente encuentre el mapa.",
      html: "Copiar HTML",
      markdown: "Copiar Markdown",
      dark: "Para fondo oscuro, cambiá el final de la imagen por &tema=oscuro.",
    },
    moreIn: (name: string) => `Más tecnología cívica en ${name}`,
    moreNational: "Más proyectos de alcance nacional",
    newsletterTitle: "Un proyecto como este, cada mes",
    newsletterText:
      "Para conocer lo que se hace en otras provincias: cada mes elegimos un proyecto del mapa y te lo contamos por mail.",
    allIn: (name: string) => `Ver todos los proyectos de ${name} →`,
    keyword: "tecnología cívica",
    /** Nota arriba del botón "Visitar" cuando el proyecto no está andando. */
    // [qué pasa, qué esperar del sitio]: la segunda parte solo si la ficha tiene link.
    statusNote: {
      Pausado: [
        "Este proyecto está pausado",
        "puede que el sitio no tenga novedades por un tiempo",
      ],
      "Sin novedades": [
        "Hace tiempo que no vemos novedades de este proyecto",
        "el sitio puede no responder",
      ],
      Archivado: [
        "Este proyecto ya no se mantiene",
        "el sitio puede no funcionar o estar desactualizado",
      ],
    } as Record<string, [string, string]>,
    stillRunning: "¿Sigue activo? Avisanos",
    moreTema: (tema: string) => `Más sobre ${tema.toLowerCase()}`,
    moreTemaText: "Proyectos del mismo tema en otros lugares.",
    allTema: (tema: string) => `Ver todo sobre ${tema.toLowerCase()} →`,
    inProvince: (n: number) =>
      n === 1 ? "1 proyecto en el mapa" : `${n} proyectos en el mapa`,
    visitShort: "Visitar",
    actionsLabel: "Acciones del proyecto",
  },

  confirmar: {
    confirmTitle: "Confirmá tu suscripción",
    confirmText:
      "Apretá el botón y te empieza a llegar un proyecto de tecnología cívica por mes.",
    confirmButton: "Confirmar",
    okTitle: "¡Listo, ya estás suscripto!",
    okText:
      "Te mandamos un mail de bienvenida. El próximo proyecto del mes te llega a principio de mes.",
    badTitle: "Ese link no funciona",
    badText:
      "Puede que te hayas dado de baja después. Si querés suscribirte, hacelo de nuevo desde la home.",
    processing: "Procesando…",
  },
  baja: {
    confirmTitle: "¿Te damos de baja?",
    confirmText:
      "Vas a dejar de recibir el proyecto del mes. Podés volver a suscribirte cuando quieras desde la home.",
    confirmButton: "Darme de baja",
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
    updated: "Última actualización: 7 de diciembre de 2026",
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

  temas: {
    indexTitle: "Temas de la tecnología cívica en la Argentina",
    indexH1: "Proyectos por tema",
    indexText:
      "Reclamos, datos abiertos, inundaciones, transparencia: los proyectos del mapa agrupados por el problema que resuelven.",
    crumbs: "Temas",
    projectsIn: (n: number) => (n === 1 ? "1 proyecto" : `${n} proyectos`),
    aliveIn: (n: number) => (n === 1 ? "1 activo" : `${n} activos`),
    provincesIn: (n: number) =>
      n === 1 ? "en 1 provincia" : `en ${n} provincias`,
    byProvince: "Por provincia",
    national: "Alcance nacional",
    missing: "¿Falta un proyecto de este tema?",
    missingCta: "Sumalo al mapa",
    otherTemas: "Otros temas",
    genericTitle: (tema: string) =>
      `${tema}: tecnología cívica en la Argentina`,
    genericIntro: (tema: string) =>
      `Proyectos de tecnología cívica de la Argentina sobre ${tema.toLowerCase()}, con quién los hace y en qué estado están.`,
    pages: {
      Reclamos: {
        title: "Apps de reclamos municipales en la Argentina",
        intro:
          "Apps y mapas para avisar baches, luminarias apagadas, basurales o calles rotas, hechos por municipios, vecinos y emprendedores. En algunas el reclamo llega directo al municipio; en otras queda público en un mapa para que todos lo vean.",
      },
      "Datos abiertos": {
        title: "Portales y apps de datos abiertos en la Argentina",
        intro:
          "Portales oficiales, APIs y herramientas que publican datos públicos en formatos que cualquiera puede descargar y reusar: presupuestos, transporte, salud, elecciones y más, de la Nación, las provincias y los municipios.",
      },
      Ambiente: {
        title: "Proyectos ambientales ciudadanos en la Argentina",
        intro:
          "Mapas, monitoreos y apps para cuidar el ambiente: calidad del aire, residuos, reciclaje y espacios verdes, muchas veces armados por vecinos, universidades y organizaciones.",
      },
      Participación: {
        title: "Plataformas de participación ciudadana en la Argentina",
        intro:
          "Presupuestos participativos, consultas públicas y plataformas para proponer y votar ideas para la ciudad, de gobiernos locales y de organizaciones.",
      },
      Trámites: {
        title: "Apps y bots para trámites del Estado en la Argentina",
        intro:
          "Chatbots, apps y portales para hacer trámites, sacar turnos y encontrar información de servicios públicos sin ir a una oficina.",
      },
      Transparencia: {
        title: "Herramientas de transparencia del Estado en la Argentina",
        intro:
          "Proyectos que siguen lo que hace el Estado: información pública de municipios, el Congreso, el financiamiento de la política y los datos oficiales, ordenada para que cualquiera la pueda controlar.",
      },
      Inundaciones: {
        title: "Alertas y mapas de inundaciones en la Argentina",
        intro:
          "Alertas por la altura de los ríos, mapas de zonas inundadas y registros ciudadanos de crecidas, para saber cuándo hay riesgo y dónde.",
      },
      Biodiversidad: {
        title: "Ciencia ciudadana de biodiversidad en la Argentina",
        intro:
          "Plataformas donde cualquiera sube fotos de plantas y animales para mapear la biodiversidad del país: los registros quedan como datos abiertos que usan investigadores y áreas protegidas.",
      },
      Patrimonio: {
        title: "Mapas y archivos del patrimonio en la Argentina",
        intro:
          "Mapas colaborativos, archivos digitales y recorridos para conocer y cuidar el patrimonio histórico, cultural y arquitectónico de las ciudades.",
      },
      Seguridad: {
        title: "Mapas ciudadanos de seguridad en la Argentina",
        intro:
          "Mapas y alertas armados por vecinos para compartir dónde pasan hechos de inseguridad o controles, y organizarse en el barrio.",
      },
    },
  },
  orgs: {
    indexTitle: "Organizaciones de tecnología cívica en la Argentina",
    indexH1: "Quién hace la tecnología cívica",
    indexText:
      "Gobiernos, organizaciones, universidades, emprendimientos y comunidades que hacen los proyectos del mapa, con todo lo que hace cada una.",
    crumbs: "Organizaciones",
    count: (n: number) => (n === 1 ? "1 organización" : `${n} organizaciones`),
    kinds: {
      Gobierno: "Gobiernos",
      ONG: "Organizaciones de la sociedad civil",
      Universidad: "Universidades y ciencia",
      Emprendimiento: "Emprendimientos",
      Comunidad: "Comunidades",
      "Espacio político": "Espacios políticos",
      "Organismo internacional": "Organismos internacionales",
    } as Record<string, string>,
    kind: {
      Gobierno: "Gobierno",
      ONG: "Organización de la sociedad civil",
      Universidad: "Universidad o ciencia",
      Emprendimiento: "Emprendimiento",
      Comunidad: "Comunidad",
      "Espacio político": "Espacio político",
      "Organismo internacional": "Organismo internacional",
    } as Record<string, string>,
    title: (name: string) => `${name}: proyectos de tecnología cívica`,
    titleShort: (name: string) => `${name}: tecnología cívica`,
    intro: (name: string, n: number) =>
      n === 1
        ? `El proyecto de tecnología cívica de ${name} en el mapa y en qué estado está.`
        : `Los ${n} proyectos de tecnología cívica de ${name} en el mapa y en qué estado está cada uno.`,
    site: "Sitio web",
    projects: "Proyectos",
    missing: "¿Falta un proyecto de esta organización, o un dato está mal?",
    missingCta: "Sumalo al mapa",
    label: "Organizaciones",
  },

  error: {
    kicker: "Algo falló",
    title: "No pudimos cargar esta página",
    text: "Fue un error nuestro, no tuyo. Probá de nuevo en un momento.",
    code: "Si sigue fallando, escribinos a hola@civictech.ar con este código:",
    retry: "Probar de nuevo",
  },

  notFound: {
    title: "Esta página no está en el mapa",
    text: "Puede que el link esté mal escrito o que la página se haya mudado. Si estabas buscando un proyecto que falta, mejor todavía: sumalo.",
    kicker: "Error 404",
    addIt: "¿Lo sumamos?",
    mapLabel: (name: string) =>
      `Mapa de Argentina al que le falta ${name}, que flota afuera`,
  },

  metodologia: {
    kicker: "Cómo trabajamos",
    title: "Cómo armamos el mapa",
    intro:
      "Qué entra, de dónde sale cada proyecto, cómo lo revisamos y lo mantenemos al día, y cómo usar los datos. Para que sepas qué hay detrás de cada ficha.",
    numbers: (projects: number, orgs: number) =>
      `Hoy: ${projects} proyectos y ${orgs} organizaciones, revisados uno por uno.`,
    tocLabel: "En esta página",
    sections: [
      {
        id: "que-entra",
        title: "Qué entra en el mapa",
        body: ["Un proyecto entra si cumple las cuatro condiciones:"],
        list: [
          "Resuelve algo concreto de un lugar de la Argentina, una ciudad o una provincia, o tiene alcance nacional. Los de alcance nacional no suman en ninguna provincia, aunque tengan base en una.",
          "Está online y es abierto: cualquiera puede usarlo o consultarlo sin pagar.",
          "Se sabe quién lo hace: vecinos, emprendimientos, organizaciones, universidades, gobiernos o espacios políticos. Todos entran, con una etiqueta que lo dice. Si no hay un autor con nombre, entra cuando el sitio es identificable y muestra de dónde salen sus datos; en ese caso figura con el nombre del sitio.",
          "Es una herramienta: un mapa, una app, un portal, un bot, una plataforma o un archivo de datos.",
        ],
        after:
          "No entran las organizaciones sin una herramienta concreta, los eventos, los cursos, las notas periodísticas ni los servicios de consumo. Las organizaciones tienen su propia página, con todos sus proyectos.",
      },
      {
        id: "de-donde",
        title: "De dónde salen los proyectos",
        body: [
          "De dos lados. Cualquiera puede sumar uno desde el formulario: entra como pendiente y nadie lo ve hasta que lo revisamos.",
          "El resto sale de relevamientos: notas de prensa de todo el país, el mapeo nacional de ciencia ciudadana, el Civic Tech Field Guide, los portales de datos abiertos de provincias y municipios, y las apps de los municipios. Cada proyecto que se carga así lleva su fuente, y los relevamientos se repiten para encontrar lo que falta.",
        ],
      },
      {
        id: "revision",
        title: "Cómo se revisa cada envío",
        body: [
          "Nada se publica sin que lo apruebe una persona. Quien modera chequea que el proyecto exista, que cumpla las condiciones y que no esté repetido, y corrige el nombre, la descripción, el lugar o el tema si hace falta.",
          "Para eso hay un asistente de inteligencia artificial que lee el sitio del proyecto y propone la ficha. Solo propone: decide la persona, y al asistente no le llegan ni el mail ni el nombre de quien lo sumó.",
          "Si un envío no entra, se rechaza con un motivo, y a quien lo sumó le llega un mail con la respuesta.",
        ],
      },
      {
        id: "estados",
        title: "Qué dice el estado de cada proyecto",
        body: [
          "Cada ficha muestra en qué estado está el proyecto y cuándo lo revisamos por última vez.",
        ],
      },
      {
        id: "al-dia",
        title: "Cómo lo mantenemos al día",
        body: [
          "Las fichas que pasan más de seis meses sin revisar, o que tienen problemas con el link, quedan marcadas en el panel para volver a mirarlas.",
          "Además, un robot revisa una vez por semana que cada link responda. Si un sitio rechaza al robot, como hacen algunos de gobierno, cuenta como vivo. Si el link de un proyecto activo falla tres semanas seguidas, pasa a “sin novedades”; si después vuelve a responder, nos avisa para que alguien confirme que sigue. También avisa cuando un link termina en otro sitio, por ejemplo si se venció el dominio.",
        ],
      },
      {
        id: "correcciones",
        title: "Cómo se corrige una ficha",
        body: [
          "Cada ficha tiene un botón “Avisar un cambio”, para contar que un proyecto cerró, cambió el link, tiene un dato mal o sigue activo. El aviso queda pendiente hasta que lo revisamos y, si dejás tu mail, te contamos cuando actualizamos la ficha.",
        ],
      },
      {
        id: "datos",
        title: "Los datos",
        body: [
          "Todo el directorio es un dato abierto: está en JSON y en CSV, sin registro, con las organizaciones de cada proyecto. El día 1 de cada mes se guarda una copia en Zenodo con un DOI, para que una investigación pueda citar una versión fija.",
          "La licencia es CC BY-NC-SA 4.0: podés usar los datos citando a civictech.ar, sin fines comerciales y compartiendo lo que hagas con la misma licencia. Es esa porque parte de la información viene del Civic Tech Field Guide, que se publica así.",
        ],
      },
      {
        id: "quien",
        title: "Quién lo hace",
        body: [
          "civictech.ar lo mantiene Ariel Benz, desde Santa Fe, en sus ratos libres. El código es abierto (AGPL-3.0) y está en GitHub: cualquiera puede ver cómo funciona y proponer cambios.",
          "Si querés dar una mano, encontraste un error o conocés un proyecto que falta, escribinos a hola@civictech.ar.",
        ],
      },
    ] as {
      id: string;
      title: string;
      body: string[];
      list?: string[];
      after?: string;
    }[],
    estados: {
      Activo: "Funciona y hay señales recientes de que lo mantienen.",
      Prototipo: "Una primera versión o una prueba, todavía sin terminar.",
      Pausado:
        "Sus responsables lo frenaron por un tiempo; el sitio puede seguir en línea.",
      "Sin novedades":
        "Hace tiempo que no vemos novedades, o el link dejó de responder tres semanas seguidas.",
      Archivado: "Ya no se mantiene. Queda en el mapa como registro.",
      "Sin revisar": "Todavía no lo chequeamos.",
    } as Record<string, string>,
    links: {
      sumar: "Sumá un proyecto",
      orgs: "Ver las organizaciones",
      json: "Datos en JSON",
      csv: "Datos en CSV",
      doi: "Copias en Zenodo (DOI)",
      legales: "Licencia y privacidad",
      repo: "El código en GitHub",
      colaborar: "Cómo colaborar",
      datos: "Cómo usar los datos",
    },
  },

  datos: {
    kicker: "Datos abiertos",
    title: "Usá los datos del mapa",
    intro:
      "Todo el directorio es un dato abierto: cada proyecto, con su provincia, su tema, quién lo hace y en qué estado está. Sin registro y sin clave. Usalo para una investigación, una nota, tu propio mapa o un bot.",
    numbers: (projects: number) =>
      `Hoy: ${projects} proyectos, actualizados cada vez que se publica o se corrige una ficha.`,
    tocLabel: "En esta página",
    sections: {
      descargar: "Descargar",
      campos: "Qué trae cada campo",
      ejemplos: "Ejemplos",
      mcp: "Desde un asistente de IA",
      licencia: "Licencia y cómo citar",
      contanos: "¿Hiciste algo con los datos?",
    },
    descargar: {
      json: "API en JSON",
      jsonText:
        "Todos los proyectos publicados, en una lista. Con CORS abierto, así se puede pedir desde una página web.",
      csv: "CSV",
      csvText:
        "Las mismas columnas, para abrir en una planilla. Los sí/no salen como “sí” y “no”, y las listas, separadas por punto y coma.",
      zenodo: "Copias mensuales en Zenodo",
      zenodoText:
        "El día 1 de cada mes se guarda una copia con un DOI, para que una investigación pueda citar una versión fija.",
      github: "Historial en GitHub",
      githubText:
        "Las mismas copias, una por mes, en la rama datos del repositorio.",
      filtro:
        "Para traer una parte, sumá filtros: ?provincia= con el id de la provincia (el mismo que en la dirección de su página), ?tema= con el tema (como en la dirección de su página: datos-abiertos) y ?estado= (activo, prototipo, pausado…). Se pueden combinar y funcionan en el JSON, en el CSV y en el feed RSS (/feed.xml), para seguir solo los proyectos nuevos de un tema o de una provincia.",
      ids: "Los ids de las provincias",
    },
    campos: {
      intro:
        "El JSON y el CSV traen las mismas columnas, en este orden. Los nombres de los campos están en castellano también en la versión en inglés del sitio.",
      field: "Campo",
      type: "Tipo",
      desc: "Qué es",
      types: {
        texto: "texto",
        "texto o null": "texto o null",
        "sí/no": "sí/no",
        "fecha o null": "fecha o null",
        lista: "lista",
      } as Record<string, string>,
      rows: {
        nombre: "El nombre del proyecto.",
        slug: "Su identificador: la ficha está en civictech.ar/proyecto/[slug].",
        provincia:
          "El nombre de la provincia. Puede estar vacío si el proyecto es nacional.",
        provincia_id:
          "El id de la provincia, el que usa el filtro ?provincia=.",
        lugar:
          "La ciudad o la zona, si el proyecto es de un lugar más chico que la provincia.",
        alcance_nacional: "Si sirve para todo el país.",
        quien:
          "Quién lo hace: Vecinos, Emprendimiento, ONG, Universidad, Ciencia ciudadana, Gobierno o Espacio político.",
        hecho_por: "El nombre de quien lo hace, como figura en la ficha.",
        tema: "El problema que resuelve, por ejemplo Inundaciones o Transporte.",
        descripcion: "Qué hace, en castellano.",
        descripcion_en:
          "Qué hace, en inglés. Vacío si todavía no está traducido.",
        estado:
          "Activo, Prototipo, Pausado, Sin novedades, Archivado o Sin revisar. Qué quiere decir cada uno está en Cómo trabajamos.",
        revisado:
          "La fecha de la última vez que revisamos la ficha (AAAA-MM-DD).",
        url: "El link al proyecto.",
        repositorio: "El link al código, si es abierto.",
        datos_abiertos: "Si el proyecto usa o publica datos públicos.",
        buscan_ayuda:
          "En qué buscan ayuda, por ejemplo Programación, Datos o Difusión. Vacío si no buscan.",
        organizaciones:
          "Las organizaciones que lo hacen, con su página en el sitio.",
      } as Record<string, string>,
      estadosLink: "Qué quiere decir cada estado",
    },
    ejemplos: {
      intro:
        "Tres formas de empezar. Cambiá santa-fe por la provincia que quieras, o sacá el filtro para traer todo el país.",
      curl: "En la terminal, con curl y jq: los proyectos activos de Santa Fe",
      python: "En Python, con pandas: cuántos proyectos hay por provincia",
      js: "En JavaScript, desde el navegador o Node: los que buscan ayuda",
    },
    mcp: {
      intro:
        "civictech.ar tiene un servidor MCP (Model Context Protocol): conectalo a Claude, ChatGPT, Cursor u otro asistente y va a poder buscar en el directorio por su cuenta. Es público, de solo lectura y sin clave, con los mismos datos que la API.",
      claude: "En Claude Code, con un comando:",
      other: "En otros clientes, con esta dirección (transporte HTTP):",
      tools: "Qué puede hacer el asistente:",
      list: {
        buscar_proyectos:
          "buscar proyectos por texto, provincia, tema, estado o quién los hace;",
        ver_proyecto: "ver la ficha completa de un proyecto;",
        provincias:
          "ver las 24 provincias, con sus proyectos y cómo van en el desafío;",
        temas: "ver los temas y cuántos proyectos tiene cada uno;",
        organizaciones: "buscar las organizaciones y sus proyectos.",
      } as Record<string, string>,
    },
    licencia: {
      body: [
        "Los datos se publican con la licencia CC BY-NC-SA 4.0. Podés usarlos, copiarlos y transformarlos si cumplís tres condiciones: citar a civictech.ar, no usarlos con fines comerciales y publicar lo que hagas con la misma licencia.",
        "Es esa licencia porque parte de la información viene del Civic Tech Field Guide, que publica así.",
        "Para citar el directorio en una investigación, usá el DOI: apunta siempre a la última copia, y desde Zenodo podés elegir la de una fecha.",
      ],
      cite: (year: number, doi: string) =>
        `civictech.ar (${year}). Directorio de tecnología cívica de la Argentina [Conjunto de datos]. Zenodo. ${doi}`,
      copy: "Copiar la cita",
      legales: "El texto completo de la licencia",
    },
    contanos: {
      body: "Si usaste los datos para una investigación, una nota, un mapa o una app, contanos: queremos mostrar lo que se hace con ellos y saber qué datos te faltaron.",
      cta: "Escribinos a hola@civictech.ar",
    },
  },

  quienes: {
    kicker: "Quiénes somos",
    title: "Quién hace civictech.ar",
    intro:
      "civictech.ar es un directorio abierto de los proyectos de tecnología cívica de la Argentina, provincia por provincia. Lo hace y lo mantiene una persona, desde Santa Fe, en sus ratos libres.",
    personRole: "Lo arma y lo mantiene",
    personText: [
      "Ariel Benz hizo el sitio, carga y revisa los proyectos, escribe los artículos y modera lo que suma la gente antes de publicarlo.",
      "El sitio es independiente: no lo hace ninguna de las organizaciones que aparecen en el mapa.",
    ],
    linkedin: "LinkedIn",
    github: "GitHub",
    openTitle: "Abierto",
    openText:
      "El código es abierto (AGPL-3.0) y los datos también (CC BY-NC-SA 4.0): cualquiera puede ver cómo funciona, proponer cambios y usar el directorio citando la fuente.",
    contactTitle: "Contacto",
    contactText:
      "Si conocés un proyecto que falta, encontraste un error o querés dar una mano, escribinos a hola@civictech.ar.",
    links: {
      metodologia: "Cómo trabajamos",
      datos: "Los datos",
      colaborar: "Colaborar",
      repo: "El código en GitHub",
    },
  },
  articulos: {
    kicker: "Artículos",
    alsoRead: "Para entender más",
    title: "Para entender la tecnología cívica",
    intro:
      "Qué es la tecnología cívica, cómo funciona y quién la hace en la Argentina, contado con los números del directorio.",
    crumbs: "Artículos",
    published: (date: string) => `Publicado el ${date}`,
    by: "Por",
    updated: (date: string) => `Actualizado el ${date}`,
    read: "Leer el artículo",
    keepExploring: "Seguí explorando",
    items: {
      "antes-de-hacer-tu-app": {
        title: "Antes de hacer tu app cívica, mirá lo que ya se probó",
        description:
          "En la Argentina hay al menos cinco sitios que muestran cómo vota el Congreso, y los que invitaban a comentar las leyes están pausados. Qué ya existe, dónde está el hueco y cinco preguntas antes de arrancar.",
      },
      "tecnologia-civica-argentina-2026": {
        title: "La tecnología cívica en la Argentina en 2026: el informe",
        description:
          "Foto al 18/12/2026 de 211 proyectos, quién los hace, dónde y cuánto duran. El Estado hace el 36 %, solo la mitad de los proyectos de ONG sigue andando y, por habitante, el interior le gana a Buenos Aires.",
      },
      "que-es-la-civic-tech": {
        title: "Qué es la civic tech (tecnología cívica)",
        description:
          "La civic tech son herramientas digitales para entender y mejorar lo público: mapas, apps de reclamos, alertas y datos abiertos. Qué es, quién la hace y ejemplos de la Argentina.",
      },
    } as Record<ArticuloSlug, { title: string; description: string }>,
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

  stats: {
    kicker: "Estadísticas abiertas",
    title: "Cómo está la tecnología cívica en Argentina",
    intro:
      "Los números salen del mismo directorio del mapa y se actualizan solos. Usalos para una nota, una investigación o para ver dónde falta hacer cosas.",
    download: "Descargar los datos en JSON",
    downloadCsv: "o en CSV, para abrir en una planilla",
    tileTotal: "proyectos en el directorio",
    tileProvinces: "provincias con al menos uno",
    tileActive: (n: number, total: number) =>
      `siguen activos (${n} de ${total})`,
    tileNational: "de alcance nacional, para participar desde cualquier lugar",
    byProvince: "Por provincia",
    measureLabel: "Medida",
    total: "Total",
    perCapita: "Cada 100 mil habitantes",
    mapTitleTotal: "Proyectos por provincia",
    mapTitleCap: "Proyectos cada 100 mil habitantes",
    mapSubTotal: (a: string, b: string, pct: number) =>
      `${a} y ${b} concentran el ${pct}% de los proyectos con provincia.`,
    mapSubCap:
      "Ajustado por población: las provincias chicas con varios proyectos suben al frente.",
    mapLabel:
      "Mapa de Argentina coloreado según la cantidad de proyectos de cada provincia",
    none: "Sin proyectos",
    upTo: (v: string) => `Hasta ${v}`,
    moreThan: (v: string) => `Más de ${v}`,
    perCapitaShort: "c/100 mil hab.",
    statusKicker: "Estado",
    statusTitle: "¿Siguen vivos?",
    statusText:
      "Un robot revisa cada semana que los links respondan: si uno falla tres semanas seguidas, el proyecto pasa a “sin novedades” hasta que alguien confirme si sigue. Los “sin revisar” todavía no los chequeamos.",
    growthKicker: "Crecimiento",
    growthTitle: "Cómo crece el mapa",
    growthText: (first: string) =>
      `Proyectos publicados en el directorio, día por día. El mapa arrancó el ${first}: los primeros saltos son las cargas del relevamiento inicial, y con los meses la curva va a mostrar cuánto crece el campo.`,
    growthLabel: (a: number, from: string, b: number, to: string) =>
      `Curva de proyectos publicados: ${a} el ${from} y ${b} el ${to}.`,
    growthLastWeek: "publicados en los últimos 7 días",
    linksChecked: (n: number) =>
      `links revisados por el robot, de ${n} proyectos que tienen uno. Los recién sumados esperan a la próxima revisión.`,
    linksOk: "de los links revisados responden",
    linksFailing:
      "fallaron en la última revisión. Si siguen así tres semanas, el proyecto pasa a “sin novedades”.",
    linksLast: (d: string) => `Última revisión del robot: ${d}.`,
    statusHistory:
      "Desde el 11 de diciembre de 2026 guardamos cada cambio de estado. En unos meses vamos a poder mostrar cuánto dura un proyecto.",
    runningLegend: "En marcha (activos o en prototipo)",
    restLegend: "El resto",
    ofTotal: (n: number) => ` de ${n}`,
    openKicker: "Apertura",
    openTitle: "¿Se puede reusar?",
    openText:
      "Un proyecto con datos abiertos o con el código publicado puede servir en otra ciudad, o seguir aunque su equipo lo deje.",
    openData:
      "usan o publican datos públicos. Quedan muchos esperando una herramienta.",
    openRepo: "publican su código. El resto no se puede reusar en otra ciudad.",
    openFieldGuide:
      "están también en el Civic Tech Field Guide, el directorio internacional de tecnología cívica.",
    openTableCaption: "Por quién lo hace",
    openTableWho: "Quién lo hace",
    openTableTotal: "Proyectos",
    openTableData: "Datos públicos",
    openTableRepo: "Código",
    whoKicker: "Quién lo hace",
    whoTitle: "Vecinos, organizaciones, universidades y gobiernos",
    temaKicker: "Temas",
    temaTitle: "De qué se ocupan",
    temaRest: (n: number) =>
      `Y ${n} ${n === 1 ? "tema más" : "temas más"} con menos proyectos.`,
    challengeKicker: "El desafío de las provincias",
    challengeTitle: "¿Qué provincias tienen 3 proyectos en marcha?",
    challengeText: (n: number) =>
      `La meta es que cada provincia tenga al menos 3 proyectos en marcha, es decir, activos o en prototipo. Hoy llegan ${n} de 24.`,
    challengeProvince: "Provincia",
    challengeRunning: "En marcha",
    challengeTotal: "En total",
    challengeState: "Desafío",
    challengeDone: "Llegó",
    challengeMissing: (n: number) => (n === 1 ? "Falta 1" : `Faltan ${n}`),
    challengeCta: "Sumá uno de tu provincia",
    gapsKicker: "Lo que falta",
    gapsTitle: "Dónde hay lugar para hacer cosas",
    gapEmpty: (n: number, names: string) =>
      `${n === 1 ? "provincia" : "provincias"} sin ningún proyecto en el mapa: ${names}. ¿Conocés alguno?`,
    gapEmptyNone: "Todas las provincias tienen al menos un proyecto.",
    gapEmptyCta: "Sumalo",
    gapOpenCta: "Ver datos para arrancar",
    gapNoUrl:
      "todavía no tienen un link verificado. Si conocés la web de alguno, avisanos.",
    note: "Población: Censo 2022 (INDEC). Cada proyecto local cuenta en su provincia, igual que en el mapa: los de alcance nacional no suman en ninguna, aunque tengan base en una (por ejemplo, en CABA). Licencia CC BY-NC-SA: podés usar estos números citando a civictech.ar y sin fines comerciales.",
  },

  recursos: {
    kicker: "Recursos",
    title: "Todo para arrancar tu proyecto",
    intro:
      "Charlas para inspirarte, datos públicos para usar, guías para pedirle información al Estado y comunidades donde encontrar gente que hace lo mismo.",
    filterLabel: "Filtrar recursos",
    all: "Todo",
    videos: "Videos",
    data: "Datos abiertos",
    dataSub: "para usar en tu proyecto",
    guides: "Guías",
    guidesSub: "para pedir, abrir y construir",
    community: "Comunidad",
    communitySub: "gente que hace lo mismo",
    portalText: (prov: string) => `Portal de datos abiertos de ${prov}.`,
    videoCredit: "Imágenes: TED (CC BY-NC-ND 4.0).",
    videoItems: [
      {
        t: "El desconocido potencial de los datos abiertos",
        d: "Fredi Vivas cuenta qué se puede construir con los datos que ya publica el Estado.",
        src: "TEDxRosario",
        url: "https://www.ted.com/talks/el_desconocido_potencial_de_los_datos_abiertos",
        img: "/recursos/ted-vivas.jpg",
      },
      {
        t: "Cómo actualizar la democracia para la era de internet",
        d: "Pia Mancini, cofundadora del Partido de la Red y DemocracyOS, sobre participar más allá de votar. En inglés, con subtítulos.",
        src: "TED",
        url: "https://www.ted.com/talks/pia_mancini_how_to_upgrade_democracy_for_the_internet_era",
        img: "/recursos/ted-mancini.jpg",
      },
      {
        t: "Exigí un gobierno de código abierto",
        d: "Beth Noveck sobre gobiernos que colaboran con la ciudadanía. En inglés, con subtítulos.",
        src: "TED",
        url: "https://www.ted.com/talks/beth_noveck_demand_a_more_open_source_government",
        img: "/recursos/ted-noveck.jpg",
      },
    ],
    dataItems: [
      {
        t: "Datos Argentina",
        d: "El portal nacional: miles de datasets de organismos públicos, para descargar.",
        tag: "Nacional",
        url: "https://datos.gob.ar",
      },
      {
        t: "API de Series de Tiempo",
        d: "Indicadores oficiales listos para consultar desde tu código.",
        tag: "API",
        url: "https://datos.gob.ar/series",
      },
      {
        t: "API Georef",
        d: "Normalizá direcciones y obtené provincias, municipios y calles oficiales.",
        tag: "API",
        url: "https://apis.datos.gob.ar/georef",
      },
    ],
    apiItem: {
      t: "API de civictech.ar",
      d: "Todo el directorio de este mapa en JSON, sin registro.",
      tag: "API",
    },
    guideItems: [
      {
        t: "Cómo pedir información pública",
        d: "Cualquier persona puede pedirle datos al Estado nacional, sin explicar para qué (Ley 27.275).",
        tag: "AAIP",
        url: "https://www.argentina.gob.ar/aaip",
      },
      {
        t: "Acceso a la información en municipios",
        d: "Guía de la Provincia de Buenos Aires con un modelo de pedido y una ordenanza modelo.",
        tag: "PDF",
        url: "https://www.gba.gob.ar/static/gobierno/docs/Guia_de_Acceso_al_Informacion_Publica_para_Municipios.pdf",
      },
      {
        t: "No lo construyas",
        d: "Guía práctica para equipos de tecnología cívica: qué hacer antes de escribir código.",
        tag: "MIT GOV/LAB",
        url: "https://mitgovlab.org/wp-content/uploads/2021/04/GrassrootMIT_No-lo-desarrolles_V2.pdf",
      },
      {
        t: "Estado abierto a través de datos abiertos",
        d: "Manual del curso de ILDA (2019) sobre gobierno abierto y datos abiertos.",
        tag: "PDF",
        url: "https://doi.org/10.5281/zenodo.3243389",
      },
    ],
    communityItems: [
      {
        t: "Civic Tech Field Guide",
        d: "La colección de proyectos de tecnología cívica más grande del mundo.",
        tag: "Global",
        url: "https://civictech.guide",
      },
      {
        t: "Abrelatam / Condatos",
        d: "El encuentro latinoamericano sobre datos abiertos y tecnología cívica.",
        tag: "Evento",
        url: "https://abrelatam.org",
      },
      {
        t: "Civic House",
        d: "Organización que impulsa proyectos de innovación cívica en América Latina.",
        tag: "ONG",
        url: "https://www.civic.house",
      },
    ],
    suggestTitle: "¿Falta algo?",
    suggestText:
      "Un video, un dataset de tu provincia, una guía que te sirvió. Mandalo y lo sumamos.",
    suggestCta: "Sugerir un recurso",
    suggestSubject: "Recurso para civictech.ar",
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
    saved: "✓ Guardado:",
    savedAll: "necesarias y analítica.",
    savedNecessary: "solo necesarias.",
  },

  errors: {
    email: "Revisá el email.",
    robot: "No pudimos verificar que no seas un robot.",
    robotDown:
      "No pudimos verificar el formulario (el servicio anti-spam no respondió). Probá de nuevo en un rato.",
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
    tellUs: "Contanos qué te gustaría que exista y por qué.",
    tooLong: "Es un poco largo: acortalo.",
    saveProblem: "No pudimos guardarlo. Probá de nuevo en un rato.",
    reportKind: "Elegí qué pasa con el proyecto.",
    reportMessage: "Contanos qué cambió (al menos 5 caracteres).",
    saveReport: "No pudimos mandar el aviso. Probá de nuevo en un rato.",
  },

  og: {
    homeAlt:
      "civictech.ar: mapa de la tecnología cívica argentina, provincia por provincia",
    homeTitle: "El mapa de la tecnología cívica",
    homeAccent: "argentina",
    homeSubtitle:
      "Lo que vecinos, ONG, universidades y gobiernos construyen para su ciudad.",
    homeProjects: "proyectos",
    homeProvinces: "provincias",
    provSubtitle: (n: number) =>
      n > 0
        ? `${n === 1 ? "1 proyecto hecho" : `${n} proyectos hechos`} por vecinos, organizaciones y gobiernos`
        : "Todavía no hay proyectos. Sumá el primero.",
    projectFallback: (where: string) => `Tecnología cívica de ${where}`,
    provTitle: "Tecnología cívica",
    provAccent: (name: string) => `en ${name}`,
    provProjects: (n: number): string => (n === 1 ? "proyecto" : "proyectos"),
    provRunning: "en marcha",
    provGoalDone: "Llegó a la meta del desafío: 3 en marcha",
    provGoalMissing: (n: number) =>
      `${n === 1 ? "Le falta 1" : `Le faltan ${n}`} para la meta del desafío: 3 en marcha`,
    provAlt: (name: string) =>
      `Tecnología cívica en ${name}: proyectos, cuántos siguen en marcha y el mapa de la Argentina con la provincia resaltada`,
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
      "Sin novedades": "Sin novedades",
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
