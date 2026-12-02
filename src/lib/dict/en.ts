import type { Dict } from "../i18n";

/** English texts. Same keys as es.ts (TypeScript checks it). Project descriptions stay in Spanish. */
export const en: Dict = {
  meta: {
    homeTitle: "civictech.ar — Civic tech in Argentina, province by province",
    homeDescription:
      "Maps, alerts, archives and tools built by neighbors, organizations, universities and governments across Argentina.",
    sumarTitle: "Add a project",
    sumarDescription:
      "Built something for your city? Add it to the map of Argentina's civic tech.",
    problemasTitle: "Unsolved problems",
    problemasDescription:
      "What your city needs and nobody has built yet. Vote, suggest and take on a problem.",
    problemasSoonDescription:
      "Coming soon: the problems in your city that still have no tool, so someone can take them on. Sign up and we'll let you know when it opens.",
    legalesTitle: "Terms, privacy and cookies",
    legalesDescription:
      "How civictech.ar works, what data we collect and which cookies we use.",
    archivoTitle: "Project of the month: the archive",
    archivoDescription:
      "Every civic tech project we've featured, month by month.",
    colaborarTitle: "Get involved",
    colaborarDescription:
      "civictech.ar is free and open. Help by adding data, writing code or spreading the word.",
    estadisticasTitle: "Open statistics",
    estadisticasDescription:
      "How many civic tech projects each province has, who makes them, what they're about and how many are still active.",
    recursosTitle: "Resources",
    recursosDescription:
      "Talks, open data, guides to request public information and communities to get a civic tech project started.",
    bajaTitle: "Unsubscribe from the newsletter",
    provTitle: (name: string) => `Civic tech in ${name}`,
    provDescription: (name: string, n: number) =>
      n > 0
        ? `${n} civic tech ${n === 1 ? "project" : "projects"} in ${name}: maps, alerts and tools built by neighbors, organizations and governments.`
        : `There are no civic tech projects from ${name} on the map yet. Add the first one.`,
  },

  common: {
    liveThisMonth: "active this month",
    project: ["project", "projects"],
    problem: ["problem", "problems"],
    sumarCta: "Add a project",
    sumarShort: "Add",
    sumarCtaArrow: "Add a project →",
    visit: "Visit",
    by: "By",
    visitNamed: (name: string) => `Visit ${name}`,
    backToMap: "Back to the map",
    allArgentina: "All of Argentina",
    theArgentina: "Argentina",
    nationalScope: "Nationwide",
    openSource: "Open source",
    openData: "Open data",
    reviewed: "checked",
    helpWanted: "Looking for help:",
    likeLabel: "Useful",
    copied: "Copied ✓",
    langName: "Español",
    langSwitch: "Leer en español",
    langCode: "ES",
  },

  header: {
    navLabel: "Main",
    explore: "Explore",
    problems: "Unsolved problems",
    collaborate: "Get involved",
    soon: "Soon",
    theme: "Switch between light and dark mode",
    skip: "Skip to content",
  },

  footer: {
    home: "civictech.ar, home",
    tagline:
      "The map of Argentina's civic tech. An open initiative: if a project is missing or something is wrong, let us know.",
    explore: "Explore",
    theMap: "The map",
    whatGoesIn: "What goes in",
    problems: "Unsolved problems",
    openApi: "Open API",
    archive: "Project of the month",
    stats: "Statistics",
    resources: "Resources",
    contact: "Contact",
    sources: "Sources",
    naturalEarth: "Natural Earth (province borders)",
    citizenScience: "National citizen science survey",
    press: "Local press from every province",
    byProvince: "Civic tech by province",
    provincesLabel: "Provinces",
    madeIn: "Made in Santa Fe, for all of Argentina.",
    legalLabel: "Legal",
    terms: "Terms",
    privacy: "Privacy",
    cookies: "Cookies",
    cookieSettings: "Cookie settings",
    language: "Language",
  },

  hero: {
    kicker: "The map of Argentina's civic tech",
    titleA: "What people",
    titleB: "build for",
    titleLabel: "What people build for their city",
    explore: "Explore the map →",
    statProjects: "projects on the map",
    statProvinces: "provinces with projects",
    statNational: "open to everyone in the country",
    provTitleA: "Civic tech",
    provTitleB: "in",
    provText: (name: string) =>
      `Maps, alerts, archives and tools built by neighbors, organizations, universities and governments in ${name}. Filter them by topic or by who makes them.`,
    provEmpty: (name: string) =>
      `We don't have any projects from ${name} on the map yet. If you know a map, an alert or a tool built for the province, add it.`,
    provStat: (n: number, name: string) =>
      `${n === 1 ? "project" : "projects"} in ${name}`,
    fresh: "Just added",
    rank: (n: number) => {
      const s = ["th", "st", "nd", "rd"];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    },
    rankCount: "of 24 by number of projects",
    rankCap: "per 100,000 people",
    cities: (n: number) => (n === 1 ? "city on the map" : "cities on the map"),
    shapeLabel: (name: string, cities: string) =>
      `Outline of ${name}${cities ? ` with ${cities}` : ""}`,
  },

  home: {
    featuredLabel: "Project of the month",
    featuredArchive: "See previous ones",
    whatTitle: "What goes on the map",
    what: [
      [
        "It solves something about a place",
        "Potholes, floods, heritage, transport, environment: a concrete problem of a city or province.",
      ],
      [
        "It's online and open",
        "Anyone can use it or look it up, for free. Even better if it uses public data.",
      ],
      [
        "It says who makes it and whether it's still alive",
        "Neighbors, startups, organizations, universities, governments or political groups: they all go in, with a clear label. Each card shows whether it's active, paused or archived, and when we last checked it.",
      ],
      [
        "We check it automatically",
        "Once a week a bot checks that every link still works. If a project stops responding, it's marked “paused” until someone confirms it's still alive.",
      ],
    ] as [string, string][],
    apiKicker: "Open API",
    apiTitle: "The map is open data too",
    apiText:
      "The whole directory is available as JSON, no sign-up needed. Use it for your own map, a research project or a bot. CC BY-NC-SA license: credit the source and share alike.",
    apiCopy: "Copy the endpoint",
    ctaTitle: "Built something for your city?",
    ctaText: "Add it to the map. We review every project before publishing it.",
  },

  explorer: {
    showingAll: "Showing the whole country",
    inProvince: (n: string) => `${n} in the province`,
    search: "Search",
    searchPh: "Name, topic or who makes it",
    province: "Province",
    tema: "Topic",
    allTemas: "All topics",
    who: "Who makes it",
    all: "All",
    extraFilters: "More filters",
    onlyActive: "Active only",
    openSource: "Open source",
    helpWanted: "Looking for help",
    removeFilter: (l: string) => `Remove filter ${l}`,
    clearAll: "Clear all",
    pickProvince: "Pick a province",
    hoverHint: "Hover or tap the map",
    mapLabel:
      "Map of Argentina by province. You can also use the province selector.",
    malvinas: "Malvinas Islands",
    legendNone: "No projects",
    legendMany: "6 or more",
    profile: "Profile",
    seeAll: "See all ✕",
    openDataFor: (name: string) => `Open data to build on in ${name}:`,
    nationPortal: "datos.gob.ar (national)",
    emptyTitle: (name: string) => `No projects from ${name} yet`,
    emptyText:
      "Know one? A map, an alert, an archive or a tool built for the province.",
    emptyCta: "Add the first one",
    nationalTitle: "Nationwide",
    nationalText:
      "Nationwide projects you can join from any province. The ones based in Buenos Aires also show up under CABA.",
    sourcesNote:
      "First batch put together from local press across the country, the national citizen science survey and the Civic Tech Field Guide. The data still needs to be checked one by one. Project descriptions are in Spanish.",
    descNote: "",
    seeMakerProjects: "See all their projects",
    pagination: "Project pages",
    showing: (a: number, b: number, n: number) => `Showing ${a}–${b} of ${n}`,
    prevPage: "Previous page",
    nextPage: "Next page",
    pageN: (n: number) => `Page ${n}`,
  },

  race: {
    kicker: "The province race",
    title: "Which province builds the most for its people?",
    text: "We count each province's projects. Per person, small provinces can win too.",
    mode: "How to count",
    total: "Total",
    perPerson: "Per person",
    perMillion: "per million",
    seeAll: (n: number) => `See all ${n} provinces`,
    seeLess: "Show less",
    source: "Population: 2022 Census (INDEC).",
    share: "Share the ranking",
    copied: "Link copied!",
    shareText:
      "Which Argentine province builds the most civic tech? See the ranking on civictech.ar",
    gapKicker: "Challenge",
    gapTitle: (n: number) =>
      n === 1
        ? "1 province left to complete the map"
        : `${n} provinces left to complete the map`,
    gapProgress: (n: number) => `${n} of 24 provinces have projects`,
    gapText:
      "Nobody has added a project from these provinces yet. The first one from each stays on the map as a founder.",
    gapZero: "0 projects",
    gapCta: "Be the first",
    gapOr: "Know one that already exists? Add it anyway, it counts too.",
    complete: "All 24 provinces have projects!",
  },

  buzz: {
    title: "What people are saying about",
    more: "See more on X",
    demo: "Demo mode: these posts are examples.",
  },

  share: {
    button: "Share",
    title: (name: string) => `Civic tech in ${name}`,
    text: (name: string, n: number) =>
      n > 0
        ? `${n} civic tech ${n === 1 ? "project" : "projects"} in ${name}, on civictech.ar`
        : `Know any civic tech built in ${name}? Add it to civictech.ar`,
    copy: "Copy link",
    copied: "Link copied!",
    whatsapp: "WhatsApp",
    x: "X",
    menuLabel: (name: string) => `Share ${name}`,
  },

  newsletter: {
    label: "One project a month, in your inbox",
    hint: "No spam. Unsubscribe anytime.",
    privacy: "Privacy",
    placeholder: "you@email.com",
    submit: "Subscribe",
    sending: "Subscribing…",
    done: "Done! The next one arrives next month.",
  },

  sumar: {
    mapLabel: (name: string) => `Map of Argentina with ${name} highlighted`,
    mapLabelAll: "Map of Argentina with the whole country highlighted",
    mapNote: (name: string) =>
      `It will show up in ${name}. Once we publish it, the province lights up on the map.`,
    thanksTitle: (name: string) => `Thanks for adding ${name}!`,
    thanksTextA: "We'll review it and write to",
    thanksTextB: (place: string) => `when it shows up on the map of ${place}.`,
    wholeCountryLower: "the whole country",
    wholeCountry: "Whole country",
    another: "Add another",
    badgeOpenData: "Open data",
    badgeOss: "Open source",
    badgeAuthor: "Added by its author",
    kicker: "Add a project",
    title: "Built something for your city?",
    intro:
      "You can also add a project you know even if it isn't yours. We review each one before putting it on the map.",
    legendProject: "The project",
    name: "Name",
    link: "Link",
    problem: "What problem does it solve?",
    problemHint: "One or two lines, in plain words.",
    problemPh:
      "Tells you when the bus is coming and how long until it gets there.",
    charsLeft: (n: number) => `${n} characters left`,
    province: "Province",
    place: "City or area",
    tema: "Topic",
    who: "Who makes it?",
    whoLabel: "Who makes it",
    status: "Status",
    help: "Looking for help?",
    helpHint: "Pick what they need, if anything.",
    helpLabel: "Looking for help",
    usesOpenData: "Uses open or public data",
    isOss: "The code is open source",
    repo: "Repository",
    repoPh: "github.com/user/project",
    legendWho: "Who's adding it",
    relationLabel: "Your relationship with the project",
    iMadeIt: "I made it",
    iKnowIt: "I know it",
    yourName: "Your name",
    yourNamePh: "First and last name",
    yourEmail: "Your email",
    sent: "Sent",
    sending: "Sending…",
    submit: "Add to the map →",
    legalA: "We don't publish your email. By sending it you accept the",
    legalTerms: "terms",
    legalAnd: "and the",
    legalPrivacy: "privacy policy",
    previewLabel: "Preview",
    previewTitle: "This is how it will look on the map",
    previewName: "Your project",
    previewDesc: "One or two lines about what problem it solves.",
    previewNote: "It updates as you type.",
  },

  problemas: {
    kicker: "Unsolved problems",
    title: "What your city needs and nobody has built",
    intro:
      "Neighbors share a problem in their city that doesn't have a tool yet. Someone who can build picks one and says they're on it. Once something is up and running, it goes on the map.",
    demo: "Demo mode: problems and votes are examples.",
    soonBadge: "Coming soon",
    soonText:
      "We're getting this section ready. Join the newsletter and we'll let you know when it opens.",
    count: (n: number) => (n === 1 ? "1 problem" : `${n} problems`),
    inCountry: " across the country",
    inPlace: (p: string) => ` in ${p}`,
    province: "Province",
    all: "All",
    order: "Sort by",
    mostVoted: "Most wanted",
    newest: "Newest",
    meToo: "me too",
    meTooLabel: "This happens to me too",
    takers: (n: number) =>
      n === 0
        ? "Nobody is working on it yet"
        : n === 1
          ? "1 person is working on it"
          : `${n} people are working on it`,
    taking: "You're on it ✓",
    take: "I'll take it",
    emptyTitle: (p: string) => `Nobody has shared a problem from ${p} yet`,
    emptyText: "Be the first: use the form next to this.",
    thanks: "Thanks!",
    thanksText:
      "We'll review it and it'll show up on the list in a day or two. Then share it so more neighbors say “me too”.",
    another: "Share another",
    formTitle: "Share a problem",
    what: "What would you like to exist?",
    whatPh: "Know when the bus is coming",
    tell: "Tell us in two lines",
    tellPh: "Schedules change and nobody lets you know…",
    city: "City",
    cityPh: "Your city",
    sending: "Sending…",
    submit: "Send problem",
    note: "We don't ask for your name. We review it before publishing.",
    goal: 50,
    goalLeft: (n: number) =>
      n === 1
        ? "1 vote left to open it as a challenge"
        : `${n} votes left to open it as a challenge`,
    goalOpen: "Open challenge: looking for someone to build it",
    voted: (left: number) =>
      left > 0
        ? `Vote added! Share it: ${left} to go to open the challenge.`
        : "Vote added! Share it so someone takes it on.",
    shareText: (n: number, place: string, title: string) =>
      `${n} ${n === 1 ? "person" : "people"} in ${place} want this: “${title}”. Does it happen to you too? Vote on civictech.ar`,
    copyLink: "Copy link",
    copied: "Copied ✓",
  },

  project: {
    metaTitle: (name: string, where: string) =>
      `${name}, civic tech in ${where}`,
    metaFallback: (name: string, where: string) =>
      `${name}: a civic tech project from ${where}.`,
    province: "Province",
    place: "Place",
    scope: "Scope",
    wholeCountry: "Whole country",
    tema: "Topic",
    who: "Who makes it",
    maker: "Made by",
    status: "Status",
    crumbsLabel: "You are here",
    home: "Home",
    noDescription:
      "We don't have a description of this project yet. If you know it, tell us what it's about.",
    seeCode: "See the code ↗",
    helpWith: "Looking for help with:",
    helpViaSite: "Reach out through their site.",
    helpViaUs: "Write to us and we'll put you in touch.",
    fixA: "Are you part of this project or see something wrong?",
    fixLink: "Write to us",
    fixB: "and we'll fix it.",
    fixSubject: (name: string) => `Correction: ${name}`,
    moreIn: (name: string) => `More civic tech in ${name}`,
    moreNational: "More nationwide projects",
    allIn: (name: string) => `See all projects from ${name} →`,
    keyword: "civic tech",
  },

  baja: {
    okTitle: "Done, you're unsubscribed",
    okText:
      "We won't send you any more emails. If it was a mistake, you can subscribe again from the home page.",
    badTitle: "That link doesn't work",
    badText:
      "You may have already unsubscribed. If you keep getting emails, write to us at hola@civictech.ar.",
    processing: "Processing…",
  },

  legal: {
    kicker: "Legal",
    title: "Terms, privacy and cookies",
    intro:
      "We wrote it in plain language so it's easy to follow. If anything is unclear, write to us at hola@civictech.ar.",
    updated: "Last updated: December 1, 2026",
    onThisPage: "On this page",
    privacy: "Privacy",
    cookies: "Cookies",
    terms: "Terms of use",
    translationNote:
      "This is a translation to make it easier to read. civictech.ar runs under Argentine law, so if the English and Spanish versions differ, the Spanish one applies.",
  },

  archivo: {
    kicker: "Project of the month",
    title: "One project a month, since the first one",
    intro:
      "Every month we pick a civic tech project to feature in the newsletter. Here they all are, newest first.",
    current: "This month",
    seeProject: "See the project",
    empty: "We haven't featured any project yet.",
    subscribeTitle: "Want to get the next one?",
  },

  notFound: {
    title: "This page isn't on the map",
    text: "The link may be mistyped or the page may have moved. If you were looking for a project that's missing, even better: add it.",
    kicker: "Error 404",
    addIt: "Shall we add it?",
    mapLabel: (name: string) =>
      `Map of Argentina missing ${name}, which floats outside`,
  },

  colaborar: {
    kicker: "Get involved",
    title: "We build the map together",
    intro:
      "civictech.ar is free, open and run by a single person in their spare time. There are lots of ways to lend a hand, and most of them don't cost money.",
    datosTitle: "Add data",
    datosText:
      "Know a project that's missing? A broken link or a wrong detail? Every report makes the map more reliable.",
    datosCta: "Add a project",
    codigoTitle: "Write code",
    codigoText:
      "The site is open source. There are issues for every level, from fixing a typo to improving the map.",
    codigoCta: "See the repo on GitHub",
    difundirTitle: "Spread the word",
    difundirText:
      "Share it with people who build things for their city: journalists, teachers, organizations, your neighbors.",
    difundirCta: "Copy link",
  },

  stats: {
    kicker: "Open statistics",
    title: "The state of civic tech in Argentina",
    intro:
      "The numbers come from the same directory as the map and update on their own. Use them for an article, a research project or to see where there's work to do.",
    download: "Download the data as JSON",
    tileTotal: "projects in the directory",
    tileProvinces: "provinces with at least one",
    tileActive: (n: number, total: number) =>
      `are still active (${n} of ${total})`,
    tileNational: "nationwide, open to everyone in the country",
    byProvince: "By province",
    measureLabel: "Measure",
    total: "Total",
    perCapita: "Per 100,000 people",
    mapTitleTotal: "Projects by province",
    mapTitleCap: "Projects per 100,000 people",
    mapSubTotal: (a: string, b: string, pct: number) =>
      `${a} and ${b} account for ${pct}% of the projects with a province.`,
    mapSubCap:
      "Adjusted for population: small provinces with several projects move to the top.",
    mapLabel:
      "Map of Argentina shaded by the number of projects in each province",
    none: "No projects",
    upTo: (v: string) => `Up to ${v}`,
    moreThan: (v: string) => `More than ${v}`,
    perCapitaShort: "per 100k people",
    statusKicker: "Status",
    statusTitle: "Are they still alive?",
    statusText:
      "A bot checks every week that the links still work. The “not checked” ones don't have a confirmed link yet.",
    whoKicker: "Who makes it",
    whoTitle: "Neighbors, organizations, universities and governments",
    temaKicker: "Topics",
    temaTitle: "What they work on",
    temaRest: (n: number) =>
      `And ${n} more ${n === 1 ? "topic" : "topics"} with fewer projects.`,
    gapsKicker: "What's missing",
    gapsTitle: "Where there's room to build",
    gapEmpty: (n: number, names: string) =>
      `${n === 1 ? "province" : "provinces"} without a single project on the map: ${names}. Know one?`,
    gapEmptyNone: "Every province has at least one project.",
    gapEmptyCta: "Add it",
    gapRepo: "publish their code. The rest can't be reused in another city.",
    gapOpen:
      "use or publish open data. There's plenty of public data waiting for a tool.",
    gapOpenCta: "See data to get started",
    gapNoUrl:
      "don't have a verified link yet. If you know the website of one, let us know.",
    note: "Population: 2022 Census (INDEC). Each project counts in its province, as on the map: nationwide projects based in a province count there too (for example, in CABA). CC BY-NC-SA license: you can use these numbers crediting civictech.ar.",
  },

  recursos: {
    kicker: "Resources",
    title: "Everything to get your project started",
    intro:
      "Talks to get inspired, public data to use, guides to request information from the government and communities where you'll find people doing the same. Most resources are in Spanish.",
    filterLabel: "Filter resources",
    all: "All",
    videos: "Videos",
    data: "Open data",
    dataSub: "to use in your project",
    guides: "Guides",
    guidesSub: "to request, open and build",
    community: "Community",
    communitySub: "people doing the same",
    portalText: (prov: string) => `Open data portal for ${prov}.`,
    videoCredit: "Images: TED (CC BY-NC-ND 4.0).",
    videoItems: [
      {
        t: "The untapped potential of open data",
        d: "Fredi Vivas on what you can build with the data the government already publishes. In Spanish.",
        src: "TEDxRosario",
        url: "https://www.ted.com/talks/el_desconocido_potencial_de_los_datos_abiertos",
        img: "/recursos/ted-vivas.jpg",
      },
      {
        t: "How to upgrade democracy for the Internet era",
        d: "Pia Mancini, co-founder of the Net Party and DemocracyOS, on taking part beyond voting.",
        src: "TED",
        url: "https://www.ted.com/talks/pia_mancini_how_to_upgrade_democracy_for_the_internet_era",
        img: "/recursos/ted-mancini.jpg",
      },
      {
        t: "Demand a more open-source government",
        d: "Beth Noveck on governments that work together with citizens.",
        src: "TED",
        url: "https://www.ted.com/talks/beth_noveck_demand_a_more_open_source_government",
        img: "/recursos/ted-noveck.jpg",
      },
    ],
    dataItems: [
      {
        t: "Datos Argentina",
        d: "The national portal: thousands of datasets from public agencies, ready to download.",
        tag: "National",
        url: "https://datos.gob.ar",
      },
      {
        t: "Time Series API",
        d: "Official indicators ready to query from your code.",
        tag: "API",
        url: "https://datos.gob.ar/series",
      },
      {
        t: "Georef API",
        d: "Normalize addresses and get official provinces, municipalities and streets.",
        tag: "API",
        url: "https://apis.datos.gob.ar/georef",
      },
    ],
    apiItem: {
      t: "civictech.ar API",
      d: "This map's whole directory as JSON, no sign-up needed.",
      tag: "API",
    },
    guideItems: [
      {
        t: "How to request public information",
        d: "Anyone can ask the national government for data, without explaining why (Law 27,275).",
        tag: "AAIP",
        url: "https://www.argentina.gob.ar/aaip",
      },
      {
        t: "Access to information in municipalities",
        d: "Buenos Aires Province guide with a sample request and a model ordinance.",
        tag: "PDF",
        url: "https://www.gba.gob.ar/static/gobierno/docs/Guia_de_Acceso_al_Informacion_Publica_para_Municipios.pdf",
      },
      {
        t: "Don't build it",
        d: "A practical guide for civic tech teams: what to do before writing code.",
        tag: "MIT GOV/LAB",
        url: "https://mitgovlab.org/wp-content/uploads/2021/04/GrassrootMIT_No-lo-desarrolles_V2.pdf",
      },
      {
        t: "Open state through open data",
        d: "Handbook of ILDA's 2019 course on open government and open data (in Spanish).",
        tag: "PDF",
        url: "https://doi.org/10.5281/zenodo.3243389",
      },
    ],
    communityItems: [
      {
        t: "Civic Tech Field Guide",
        d: "The world's largest collection of civic tech projects.",
        tag: "Global",
        url: "https://civictech.guide",
      },
      {
        t: "Abrelatam / Condatos",
        d: "The Latin American conference on open data and civic tech.",
        tag: "Event",
        url: "https://abrelatam.org",
      },
      {
        t: "Civic House",
        d: "An organization that backs civic innovation projects across Latin America.",
        tag: "NGO",
        url: "https://www.civic.house",
      },
    ],
    suggestTitle: "Something missing?",
    suggestText:
      "A video, a dataset from your province, a guide that helped you. Send it and we'll add it.",
    suggestCta: "Suggest a resource",
    suggestSubject: "Resource for civictech.ar",
  },

  cookies: {
    region: "Cookie notice",
    title: "Can we measure?",
    text: "We use analytics cookies to learn which parts of the map are useful. They're only turned on if you accept.",
    see: "See cookies",
    necessary: "Necessary",
    necessaryShort: "They make the site work.",
    necessaryLong: "They make the site work. They can't be turned off.",
    alwaysOn: "Always on",
    analytics: "Analytics",
    analyticsShort: "Google Analytics, without your IP.",
    analyticsLong: "Helps us know which parts of the map are useful.",
    analyticsLabel: "Analytics cookies",
    onlyNecessary: "Necessary only",
    acceptAll: "Accept all",
    save: "Save my choice",
    choose: "Choose what to accept",
    reopen: "Cookie settings",
    saved: "✓ Saved:",
    savedAll: "necessary and analytics.",
    savedNecessary: "necessary only.",
  },

  errors: {
    email: "Check your email address.",
    robot: "We couldn't verify that you're not a robot.",
    subscribe: "We couldn't subscribe you. Please try again.",
    missing: (fields: string[]) => `Please fill in ${fields.join(", ")}.`,
    fName: "the name",
    fProblem: "what problem it solves",
    fLink: "the link",
    fEmail: "a valid email",
    descLong: "The description can be up to 160 characters.",
    badLink: "The link has to start with http:// or https://.",
    pickWho: "Pick who makes it.",
    badHelp: "Invalid help option.",
    saveProject: "We couldn't save the project. Please try again in a while.",
    badVote: "Invalid vote.",
    badProject: "Invalid project.",
    badProblem: "Invalid problem.",
    notSaved: "Couldn't save.",
    tellUs: "Tell us what you'd like to exist and why.",
    tooLong: "It's a bit long: please shorten it.",
    saveProblem: "We couldn't save it. Please try again in a while.",
  },

  og: {
    provSubtitle: (n: number) =>
      n > 0
        ? `${n === 1 ? "1 project" : `${n} projects`} built by neighbors, organizations and governments`
        : "No projects yet. Add the first one.",
    projectFallback: (where: string) => `Civic tech from ${where}`,
    provAlt: "Map of Argentina with the province highlighted",
    projectAlt: "Project card on the map of Argentina's civic tech",
  },

  data: {
    unclassified: "Unclassified",
    tipos: {
      Vecinos: "Neighbors",
      Emprendimiento: "Startup",
      ONG: "NGO",
      Universidad: "University",
      "Ciencia ciudadana": "Citizen science",
      Gobierno: "Government",
      "Espacio político": "Political group",
    },
    estados: {
      Activo: "Active",
      Prototipo: "Prototype",
      Pausado: "Paused",
      Archivado: "Archived",
      "Sin revisar": "Not checked",
    },
    temas: {
      Reclamos: "Complaints",
      Calles: "Streets",
      Inundaciones: "Floods",
      Ambiente: "Environment",
      Transporte: "Transport",
      Seguridad: "Safety",
      Patrimonio: "Heritage",
      Historia: "History",
      Salud: "Health",
      Educación: "Education",
      Participación: "Participation",
      Transparencia: "Transparency",
      "Datos abiertos": "Open data",
      Otro: "Other",
      Residuos: "Waste",
      Agua: "Water",
      Caminos: "Roads",
      Biodiversidad: "Biodiversity",
      Aves: "Birds",
      Vinchucas: "Kissing bugs",
      Ríos: "Rivers",
      Semillas: "Seeds",
      "Financiamiento político": "Political funding",
      "Inteligencia artificial": "Artificial intelligence",
      Elecciones: "Elections",
      Congreso: "Congress",
      Urbanismo: "Urban planning",
      Turismo: "Tourism",
      Cultura: "Culture",
      Movilidad: "Mobility",
      Justicia: "Justice",
      Género: "Gender",
      Trabajo: "Work",
      Vivienda: "Housing",
      Energía: "Energy",
      Clima: "Climate",
      "Gobierno abierto": "Open government",
      Presupuesto: "Budget",
      Mapas: "Maps",
      Emergencias: "Emergencies",
      Accesibilidad: "Accessibility",
      Desinformación: "Disinformation",
      Periodismo: "Journalism",
      Alimentación: "Food",
      "Barrios populares": "Informal settlements",
      Conectividad: "Connectivity",
      "Datos sociales": "Social data",
      "Economía del conocimiento": "Knowledge economy",
      "Espacio urbano": "Urban space",
      "Espacios verdes": "Green spaces",
      Frontera: "Border",
      Inclusión: "Inclusion",
      Legislativo: "Legislature",
      Mascotas: "Pets",
      Memoria: "Memory",
      Reciclaje: "Recycling",
      Trámites: "Paperwork",
      Tránsito: "Traffic",
    },
    help: {
      Programación: "Programming",
      Diseño: "Design",
      Datos: "Data",
      Difusión: "Outreach",
      Testeo: "Testing",
      Financiamiento: "Funding",
    },
  },

  months: {
    short: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    long: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
  },
};
