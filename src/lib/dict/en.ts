import type { Dict } from "../i18n";

/** English texts. Same keys as es.ts (TypeScript checks it). Project descriptions stay in Spanish. */
export const en: Dict = {
  meta: {
    homeTitle: "civictech.ar — Civic tech in Argentina, province by province",
    homeDescription:
      "Maps, alerts, archives and tools built by residents, organizations, universities and governments across Argentina.",
    sumarTitle: "Add a project",
    sumarDescription:
      "Built a map, an alert or a tool for your city? Add it to the map of Argentina's civic tech. We review every project before publishing it.",
    problemasTitle: "Unsolved problems",
    problemasDescription:
      "What your city needs and nobody has built yet. Vote, suggest and take on a problem.",
    problemasSoonDescription:
      "Coming soon: the problems in your city that still have no tool, so someone can take them on. Sign up and we'll let you know when it opens.",
    legalesTitle: "Terms, privacy and cookies",
    legalesDescription:
      "civictech.ar terms of use, what personal data we collect and why, which cookies we use and how to ask us to delete your data.",
    archivoTitle: "Project of the month: the archive",
    archivoDescription:
      "Every Argentine civic tech project we've featured, month by month: what it does, who makes it and where to see it.",
    colaborarTitle: "Get involved",
    metodologiaTitle: "How we work",
    quienesTitle: "About us",
    quienesDescription:
      "Who makes civictech.ar, the open directory of civic tech in Argentina: Ariel Benz builds and maintains it from Santa Fe. How to reach us.",
    metodologiaDescription:
      "How the map of Argentine civic tech is built: what goes in, where projects come from, how they are reviewed and kept up to date, and how to use the data.",
    datosTitle: "Open data",
    datosDescription:
      "The directory of Argentine civic tech as open data: a JSON API, CSV, monthly copies with a DOI, what each field holds, examples and how to cite it.",
    colaborarDescription:
      "civictech.ar is free and open source. Help the map grow: add projects, fix listings, contribute code or spread the word.",
    estadisticasTitle: "Open statistics",
    estadisticasDescription:
      "How many civic tech projects each province has, who makes them, what they're about and how many are still active.",
    recursosTitle: "Resources",
    recursosDescription:
      "Talks, open data, guides to request public information and communities to get a civic tech project started.",
    confirmarTitle: "Confirm your subscription",
    bajaTitle: "Unsubscribe from the newsletter",
    articulosTitle: "Articles",
    articulosDescription:
      "What civic tech is, how it works and who builds it in Argentina, told with the directory's data.",
    provTitle: (name: string) => `Civic tech in ${name}`,
  },

  common: {
    moreOrgs: (n: number) =>
      n === 1 ? "and 1 more organization" : `and ${n} more organizations`,
    helpWantedTitle: "Looking for help",
    wantToHelp: "I want to help",
    nationwide: "Nationwide",
    liveThisMonth: "active this month",
    project: ["project", "projects"],
    problem: ["problem", "problems"],
    sumarCta: "Add a project",
    sumarShort: "Add",
    sumarCtaArrow: "Add a project →",
    visit: "Visit",
    addLink: "Add the link",
    addLinkTitle: "This project has no link. If you know it, let us know.",
    inSpanish: "Not translated yet: shown in Spanish",
    visitNamed: (name: string) => `Visit ${name}`,
    backToMap: "Back to the map",
    allArgentina: "All of Argentina",
    theArgentina: "Argentina",
    openSource: "Open source",
    openData: "Public data",
    verifiedOn: (month: string) => `Checked ${month}`,
    reviewedAbbr: "checked",
    helpWanted: "Looking for help:",
    likeLabel: "Useful",
    copied: "Copied ✓",
  },

  header: {
    navLabel: "Main",
    explore: "Explore",
    problems: "Unsolved problems",
    collaborate: "Get involved",
    data: "Data",
    theme: "Switch between light and dark mode",
    skip: "Skip to content",
    menu: "Menu",
  },

  footer: {
    home: "civictech.ar, home",
    tagline:
      "The map of Argentina's civic tech. An open initiative: if a project is missing or something is wrong, let us know.",
    explore: "Explore",
    theMap: "The map",
    whatGoesIn: "What we list",
    problems: "Unsolved problems",
    openApi: "Open API",
    archive: "Project of the month",
    stats: "Statistics",
    resources: "Resources",
    articles: "Articles",
    contact: "Contact",
    sources: "Sources",
    naturalEarth: "Natural Earth (province borders)",
    citizenScience: "National citizen science survey",
    press: "Local press from every province",
    byProvince: "Civic tech by province",
    provincesLabel: "Provinces",
    madeIn: "Made in Santa Fe by",
    legalLabel: "Legal",
    terms: "Terms",
    privacy: "Privacy",
    cookies: "Cookies",
  },

  hero: {
    kicker: "The map of Argentina's civic tech",
    titleA: "What people",
    titleB: "build for",
    titleLabel: "What people build for their city",
    explore: "Explore the map",
    statProjects: (local: number, national: number) =>
      `projects in the directory: ${local} in provinces and ${national} nationwide`,
    statRunning: "still running: active or in prototype",
    proof:
      "Every project goes through moderation and a robot checks its links every week.",
    proofLink: "How we do it",
    provRunning: (name: string) => `running in ${name}`,
    provTitleA: "Civic tech",
    provTitleB: "in",
    provText: (name: string) =>
      `Maps, alerts, archives and tools built by residents, organizations, universities and governments in ${name}. Filter them by topic or by who makes them.`,
    provEmpty: (name: string) =>
      `We don't have any projects from ${name} on the map yet. If you know a map, an alert or a tool built for the province, add it.`,
    provStat: (n: number, name: string) =>
      `${n === 1 ? "project" : "projects"} in ${name}`,
    provGoal: (name: string, running: number, missing: number) =>
      `${name} has ${running === 1 ? "1 running project" : `${running} running projects`}: ${missing === 1 ? "1 more" : `${missing} more`} to reach 3, the goal of the province challenge. Know one?`,
    fresh: "Just added",
    recent: "See the newest",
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
    featuredLast: "The latest project of the month",
    featuredArchive: "See previous ones",
    whatTitle: "What goes on the map",
    howWeWork: "How we build the map, step by step",
    what: [
      [
        "It solves a local problem",
        "Potholes, floods, heritage, transport, environment: a specific problem in a city or province.",
      ],
      [
        "It's online and open",
        "Anyone can use it or look it up, for free. Even better if it uses public data.",
      ],
      [
        "It says who makes it and whether it's still alive",
        "Residents, startups, organizations, universities, governments or political groups: they all go in, with a clear label. Each card shows whether it's active, paused or archived, and when we last checked it.",
      ],
      [
        "A robot checks the links",
        "Once a week a bot checks that every link still works. If an active project's link fails three weeks in a row, it's marked “activity unknown” until someone confirms it's still alive.",
      ],
    ] as [string, string][],
    apiKicker: "Open data",
    apiTitle: "The map is open data too",
    apiText:
      "The whole directory is available as JSON, no sign-up needed. Use it for your own map, a research project or a bot. CC BY-NC-SA license: credit the source, no commercial use, and share alike.",
    apiCopy: "Copy the data link",
    apiDoi: "Monthly copy with a DOI",
    apiCite: "How to cite",
    apiReviewed: (date: string) => `Latest review of a project: ${date}`,
    apiCsv: "Download as CSV",
    apiDocs: "How to use the data",
  },

  quickView: {
    close: "Close",
    status: "Status",
    checked: "Last checked",
    notYet: "Not yet",
    code: "Open source",
    seeCode: "Yes, see the code",
    data: "Open data",
    yes: "Yes",
    notKnown: "Not that we know of",
    full: "Full page",
    visit: "Visit the site",
    noUrl: "No link yet",
    report: "Report a change",
    mayNotWork: "It may no longer be working.",
  },

  explorer: {
    popover: {
      summaryProjects: (n: number) => (n === 1 ? "1 project" : `${n} projects`),
      summaryRunning: (n: number) => `${n} running`,
      rankLabel: "Rank",
      rankValue: (n: number) => `#${n} of 24`,
      tie: "tie",
      seeList: (n: number) =>
        n === 1 ? "See the project" : `See the ${n} projects`,
      per100k: "Per 100,000 people",
      per100kValue: (x: string) => `${x} projects`,
      withFilters: (n: number) => `${n} with these filters`,
      seePage: (name: string) => `Go to the ${name} page`,
      gap: (n: number) =>
        `Needs ${n === 1 ? "1 more running project" : `${n} more running projects`} to meet the challenge. Know one?`,
      gapCta: "Add it",
    },
    voteThanks: (prov: string | null) =>
      `Thanks for voting! Know another one from ${prov ?? "your province"}?`,
    voteCta: "Add it",
    sortLabel: "Sort",
    sorts: {
      activos: "Running first",
      votos: "Most voted",
      recientes: "Newest",
      az: "A–Z",
    },
    ofTotal: (n: number, total: number) =>
      `${n} of ${total} ${total === 1 ? "project" : "projects"}`,
    search: "Search",
    searchPh: "Name, topic or maker",
    province: "Province",
    tema: "Topic",
    who: "Who makes it",
    all: "All",
    extraFilters: "More filters",
    showFilters: "More filters",
    filtersMobile: "Filters",
    hideFilters: "Fewer filters",
    onlyActive: "Running only",
    change: "Change",
    openSource: "Open source",
    helpWanted: "Looking for help",
    removeFilter: (l: string) => `Remove filter ${l}`,
    clearAll: "Remove search and filters",
    seeAllArgentina: "See all of Argentina",
    pickProvince: "Pick a province",
    compareHint: "Pick another province to see it",
    mapSummary: (n: number) => `${n} in provinces`,
    mapOfTotal: (n: number, total: number, nat = 0) =>
      `${n} of ${total} in provinces${nat ? ` (+${nat} nationwide)` : ""}`,
    legendCity: "City with projects",
    mapLabel:
      "Map of Argentina by province. You can also use the province selector.",
    malvinas: "Malvinas Islands",
    legendNone: "No projects",
    legendNoneFiltered: "None with these filters",
    trust:
      "We include open tools that solve something concrete for a place. Each province counts its local projects; nationwide ones are listed separately.",
    trustLink: "How we do it",
    citeLink: "How to cite the data",
    legendMany: "10 or more",
    profile: "Projects by",
    seeAll: "See all",
    openDataFor: (name: string) => `Open data to build on in ${name}:`,
    emptyTitle: (name: string) => `No projects from ${name} yet`,
    emptyText:
      "Know one? A map, an alert, an archive or a tool built for the province.",
    emptyCta: "Add the first one",
    noMatchQuery: (q: string) => `No projects match “${q}”`,
    noMatch: "No projects match these filters",
    noMatchIn: (name: string) => `Searched in ${name}.`,
    noMatchText: "Try other words or remove a filter.",
    noMatchWide: "Try other words or search the whole country.",
    noMatchWords: "Try other words.",
    noMatchNowhere: "None in the rest of the country either: try other words.",
    noneHere: "None here",
    noMatchFilters: "Remove a filter to see more.",
    seeNationwide: (n: number) =>
      n === 1 ? "See 1 nationwide" : `See ${n} nationwide`,
    knowOne: (name: string) => `Know one from ${name}?`,
    knowOneAny: "Know one?",
    skipToRanking: "Skip to the province ranking",
    clearSearch: "Clear the search",
    clearFilters: "Remove the filters",
    nationalTitle: "Nationwide",
    nationalCount: (n: number) => (n === 1 ? "1 project" : `${n} projects`),
    nationalOf: (n: number, total: number) => `${n} of ${total}`,
    nationalRunning: "Running",
    nationalStopped: "Not running",
    nationalAll: (n: number) => `See all ${n}`,
    nationalLess: "See fewer",
    nationalText:
      "They work across the country: you can join from any province.",
    sourcesNote:
      "Built from press coverage across the country, the national citizen-science mapping, the Civic Tech Field Guide and what people add.",
    loadMore: (n: number) => `See ${n} more`,
    loadAll: (n: number) => `See all ${n}`,
  },

  race: {
    kicker: "The province race",
    title: "Which province do we know the most projects from?",
    text: "We count all of each province's projects on the map, running or not; the challenge counts only running ones. It measures what we've found, not everything that exists. Per person, small provinces can win too.",
    mode: "How to count",
    total: "Total",
    perPerson: "Per person",
    per100k: "per 100k people",
    seeAll: (n: number) => `See all ${n} provinces`,
    seeLess: "Show less",
    source: "Population: 2022 Census (INDEC).",
    share: "Share the ranking",
    copied: "Link copied!",
    shareText:
      "Which Argentine province has the most civic tech on the map? See the ranking on civictech.ar",
    gapKicker: "Challenge",
    gapTitle: "Every province with 3 running projects",
    gapProgress: (n: number) => `${n} of 24 already have 3 or more running`,
    gapRule: "Running: active or in prototype.",
    gapTable: "See the challenge table",
    gapAlmost: "Already have some running:",
    gapNone: "No projects running yet:",
    gapCta: "Add one from your province",
    gapOr: "Know one that already exists? Add it anyway, it counts too.",
    complete: "All 24 provinces have 3 or more running!",
    tie: "tie",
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
    download: "Download the image",
    downloadHint: (name: string) =>
      `The ${name} image, to share on social media or use in a story.`,
    whatsapp: "WhatsApp",
    x: "X",
    menuLabel: (name: string) => `Share ${name}`,
    projectText: (name: string) =>
      `${name}, on civictech.ar: the map of Argentina's civic tech`,
  },

  newsletter: {
    label: "One project a month, in your inbox",
    hint: "No spam. Unsubscribe anytime.",
    privacy: "Privacy",
    placeholder: "you@email.com",
    submit: "Subscribe",
    sending: "Subscribing…",
    done: "We sent you an email: open it to confirm your subscription.",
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
    badgeOpenData: "Public data",
    badgeOss: "Open source",
    badgeAuthor: "Added by its author",
    kicker: "Add a project",
    title: "Built something for your city?",
    intro:
      "You can also add a project you know even if it isn't yours. We review each one before putting it on the map.",
    optional: "(optional)",
    dupText: (name: string) => `${name} is already on the map:`,
    dupLink: "see its page",
    dupHint:
      "If something needs fixing, report it from there. If it's a different project with the same name, go ahead.",
    draftRestored: "We restored what you had written.",
    draftClear: "Start over",
    legendProject: "The project",
    name: "Name",
    link: "Link",
    problem: "What problem does it solve?",
    problemHint: "One or two lines, in plain words.",
    problemPh:
      "e.g. tells you when the bus is coming and how long until it gets there.",
    namePh: "e.g. Cota Cero",
    linkPh: "e.g. cotacerosf.com",
    placePh: "e.g. Rosario",
    charsLeft: (n: number) => `${n} characters left`,
    province: "Province",
    place: "City or area",
    tema: "Topic",
    who: "Who makes it?",
    whoLabel: "Who makes it",
    maker: "Made by",
    makerPh: "e.g. Municipalidad de Rosario or Ana Pérez",
    makerUrl: "Link to whoever makes it",
    makerUrlPh: "Their website or LinkedIn",
    status: "Status",
    help: "Looking for help?",
    helpHint: "Pick what they need, if anything.",
    helpLabel: "Looking for help",
    usesOpenData: "Uses or publishes public data",
    isOss: "The code is open source",
    repo: "Repository",
    repoPh: "e.g. github.com/user/project",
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
      "Residents share a problem in their city that doesn't have a tool yet. Someone who can build picks one and says they're on it. Once something is up and running, it goes on the map.",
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
      "We'll review it and it'll show up on the list in a day or two. Then share it so more people say “me too”.",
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
        ? `Vote added! Share it: ${left} to go until it opens as a challenge.`
        : "Vote added! Share it so someone takes it on.",
    shareText: (n: number, place: string, title: string) =>
      `${n} ${n === 1 ? "person" : "people"} in ${place} want this: “${title}”. Does it happen to you too? Vote on civictech.ar`,
    copyLink: "Copy link",
    copied: "Copied ✓",
  },

  project: {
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
    lastCheck: "Last checked",
    alsoOn: "Also on",
    neverChecked: "Not yet",
    fix: {
      title: "Has something changed?",
      text: "If you're part of the project or see outdated information, let us know. We check it before updating the page.",
      open: "Report a change",
      kindLabel: "What's going on",
      kinds: {
        cerro: "It closed or no longer works",
        link: "The link changed",
        datos: "Some information is wrong",
        novedades: "It's still active or has news",
      } as Record<string, string>,
      message: "Tell us what changed",
      messagePh: "For example: the new website is…, it's now run by…",
      member: "I'm part of the project",
      email: "Your email (optional)",
      emailHint: "Only to let you know when we update the page.",
      submit: "Send",
      sending: "Sending…",
      cancel: "Cancel",
      thanks: "Thanks! We'll check it and update the page.",
    },
    badge: {
      title: "Is this your project?",
      text: "Add the badge to your site or README: it links to this page and helps more people find the map.",
      html: "Copy HTML",
      markdown: "Copy Markdown",
      dark: "For dark backgrounds, add &tema=oscuro to the end of the image URL.",
    },
    moreIn: (name: string) => `More civic tech in ${name}`,
    moreNational: "More nationwide projects",
    newsletterTitle: "A project like this, every month",
    newsletterText:
      "See what people are building across Argentina: each month we pick a project from the map and tell you about it by email.",
    allIn: (name: string) => `See all projects from ${name} →`,
    keyword: "civic tech",
    /** Note above the "Visit" button when the project isn't running. */
    // [what's going on, what to expect from the site]: the second part only if there's a link.
    statusNote: {
      Pausado: [
        "This project is on hold",
        "the site may go without updates for a while",
      ],
      "Sin novedades": [
        "We haven't seen news from this project in a while",
        "the site may not respond",
      ],
      Archivado: [
        "This project is no longer maintained",
        "the site may not work or may be out of date",
      ],
    } as Record<string, [string, string]>,
    stillRunning: "Still running? Let us know",
    moreTema: (tema: string) => `More on ${tema.toLowerCase()}`,
    moreTemaText: "Projects on the same topic in other places.",
    allTema: (tema: string) => `See everything on ${tema.toLowerCase()} →`,
    inProvince: (n: number) =>
      n === 1 ? "1 project on the map" : `${n} projects on the map`,
    visitShort: "Visit",
    actionsLabel: "Project actions",
  },

  confirmar: {
    confirmTitle: "Confirm your subscription",
    confirmText:
      "Press the button and you'll start getting one civic tech project a month.",
    confirmButton: "Confirm",
    okTitle: "Done, you're subscribed!",
    okText:
      "We sent you a welcome email. The next project of the month arrives at the start of the month.",
    badTitle: "That link doesn't work",
    badText:
      "You may have unsubscribed since. If you want to subscribe, do it again from the home page.",
    processing: "Processing…",
  },
  baja: {
    confirmTitle: "Unsubscribe?",
    confirmText:
      "You'll stop getting the project of the month. You can subscribe again anytime from the home page.",
    confirmButton: "Unsubscribe me",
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
    updated: "Last updated: December 7, 2026",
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

  temas: {
    indexTitle: "Civic tech topics in Argentina",
    indexH1: "Projects by topic",
    indexText:
      "Issue reporting, open data, floods, transparency: the projects on the map grouped by the problem they solve.",
    crumbs: "Topics",
    projectsIn: (n: number) => (n === 1 ? "1 project" : `${n} projects`),
    aliveIn: (n: number) => (n === 1 ? "1 active" : `${n} active`),
    provincesIn: (n: number) =>
      n === 1 ? "in 1 province" : `in ${n} provinces`,
    byProvince: "By province",
    national: "Nationwide",
    missing: "Is a project on this topic missing?",
    missingCta: "Add it to the map",
    otherTemas: "Other topics",
    genericTitle: (tema: string) => `${tema}: civic tech in Argentina`,
    genericIntro: (tema: string) =>
      `Civic tech projects from Argentina about ${tema.toLowerCase()}, with who makes them and their status.`,
    pages: {
      Reclamos: {
        title: "Apps to report city issues in Argentina",
        intro:
          "Apps and maps to report potholes, broken streetlights, dumps or damaged streets, built by cities, residents and entrepreneurs. In some, the report goes straight to the city; in others it stays public on a map for everyone to see.",
      },
      "Datos abiertos": {
        title: "Open data portals and apps in Argentina",
        intro:
          "Official portals, APIs and tools that publish public data in formats anyone can download and reuse: budgets, transport, health, elections and more, from the national government, provinces and cities.",
      },
      Ambiente: {
        title: "Citizen environmental projects in Argentina",
        intro:
          "Maps, monitoring and apps to look after the environment: air quality, waste, recycling and green spaces, often built by residents, universities and organizations.",
      },
      Participación: {
        title: "Citizen participation platforms in Argentina",
        intro:
          "Participatory budgets, public consultations and platforms to propose and vote on ideas for the city, from local governments and organizations.",
      },
      Trámites: {
        title: "Apps and bots for government services in Argentina",
        intro:
          "Chatbots, apps and portals to handle paperwork, book appointments and find information about public services without going to an office.",
      },
      Transparencia: {
        title: "Government transparency tools in Argentina",
        intro:
          "Projects that keep track of what the government does: public information from cities, Congress, political financing and official data, organized so anyone can check it.",
      },
      Inundaciones: {
        title: "Flood alerts and maps in Argentina",
        intro:
          "Alerts based on river levels, maps of flooded areas and citizen records of floods, to know when there's risk and where.",
      },
      Biodiversidad: {
        title: "Citizen science for biodiversity in Argentina",
        intro:
          "Platforms where anyone uploads photos of plants and animals to map the country's biodiversity: the records become open data used by researchers and protected areas.",
      },
      Patrimonio: {
        title: "Heritage maps and archives in Argentina",
        intro:
          "Collaborative maps, digital archives and walks to discover and look after the historical, cultural and architectural heritage of cities.",
      },
      Seguridad: {
        title: "Citizen safety maps in Argentina",
        intro:
          "Maps and alerts built by residents to share where crimes or police checkpoints happen, and to get organized in the neighborhood.",
      },
    },
  },
  orgs: {
    indexTitle: "Civic tech organizations in Argentina",
    indexH1: "Who builds civic tech",
    indexText:
      "Governments, civil society organizations, universities, startups and communities behind the projects on the map, with everything each one does.",
    crumbs: "Organizations",
    count: (n: number) => (n === 1 ? "1 organization" : `${n} organizations`),
    kinds: {
      Gobierno: "Governments",
      ONG: "Civil society organizations",
      Universidad: "Universities and science",
      Emprendimiento: "Startups",
      Comunidad: "Communities",
      "Espacio político": "Political groups",
      "Organismo internacional": "International organizations",
    } as Record<string, string>,
    kind: {
      Gobierno: "Government",
      ONG: "Civil society organization",
      Universidad: "University or science",
      Emprendimiento: "Startup",
      Comunidad: "Community",
      "Espacio político": "Political group",
      "Organismo internacional": "International organization",
    } as Record<string, string>,
    title: (name: string) => `${name}: civic tech projects`,
    titleShort: (name: string) => `${name}: civic tech`,
    intro: (name: string, n: number) =>
      `${n === 1 ? "The civic tech project" : `The ${n} civic tech projects`} by ${name} on the map, and the status of each one.`,
    site: "Website",
    projects: "Projects",
    missing:
      "Is a project by this organization missing, or is something wrong?",
    missingCta: "Add it to the map",
    label: "Organizations",
  },

  error: {
    kicker: "Something went wrong",
    title: "We couldn't load this page",
    text: "It's our fault, not yours. Try again in a moment.",
    code: "If it keeps failing, write to hola@civictech.ar with this code:",
    retry: "Try again",
  },

  notFound: {
    title: "This page isn't on the map",
    text: "The link may be mistyped or the page may have moved. If you were looking for a project that's missing, even better: add it.",
    kicker: "Error 404",
    addIt: "Shall we add it?",
    mapLabel: (name: string) =>
      `Map of Argentina with ${name} missing, floating off to the side`,
  },

  metodologia: {
    kicker: "How we work",
    title: "How we build the map",
    intro:
      "What goes in, where each project comes from, how we review it and keep it up to date, and how to use the data. So you know what's behind every project page.",
    numbers: (projects: number, orgs: number) =>
      `Today: ${projects} projects and ${orgs} organizations, each one reviewed by hand.`,
    tocLabel: "On this page",
    sections: [
      {
        id: "que-entra",
        title: "What goes on the map",
        body: ["A project goes in if it meets all four conditions:"],
        list: [
          "It solves something concrete in a place in Argentina, a city or a province, or it works nationwide. Nationwide projects don't count in any province, even if they're based in one.",
          "It is online and open: anyone can use it or look it up for free.",
          "We know who builds it: residents, startups, organizations, universities, governments or political groups. All of them are welcome, with a label that says so. If there is no named author, it gets in when the site is identifiable and shows where its data comes from; it is then credited under the site's name.",
          "It is a tool: a map, an app, a portal, a bot, a platform or a data archive.",
        ],
        after:
          "Organizations without a concrete tool, events, courses, news stories and consumer services don't go in. Organizations have their own page, with all their projects.",
      },
      {
        id: "de-donde",
        title: "Where projects come from",
        body: [
          "From two places. Anyone can add one with the form: it goes in as pending and nobody sees it until we review it.",
          "The rest come from surveys: press coverage across the country, the national citizen-science mapping, the Civic Tech Field Guide, provincial and city open data portals, and city apps. Every project added this way keeps its source, and the surveys are repeated to find what's missing.",
        ],
      },
      {
        id: "revision",
        title: "How each submission is reviewed",
        body: [
          "Nothing is published without a person approving it. The moderator checks that the project exists, meets the conditions and isn't a duplicate, and fixes the name, description, place or topic if needed.",
          "To help with that, an AI assistant reads the project's site and suggests the entry. It only suggests: the person decides, and the assistant never gets the email or name of whoever submitted it.",
          "If a submission doesn't qualify, it is rejected with a reason, and the person who submitted it gets an email with the answer.",
        ],
      },
      {
        id: "estados",
        title: "What each project's status means",
        body: [
          "Every project page shows its status and when we last checked it.",
        ],
      },
      {
        id: "al-dia",
        title: "How we keep it up to date",
        body: [
          "Pages that go more than six months without a review, or that have link problems, are flagged in the admin panel to be checked again.",
          "On top of that, a bot checks every link once a week. If a site blocks the bot, as some government sites do, it counts as alive. If an active project's link fails three weeks in a row, it is marked “activity unknown”; if it comes back later, the bot lets us know so someone can confirm it's still running. It also flags links that end up on a different site, for example when a domain expires.",
        ],
      },
      {
        id: "correcciones",
        title: "How to fix a project page",
        body: [
          "Every project page has a “Report a change” button, to tell us a project closed, changed its link, has wrong information or is still active. The report stays pending until we review it and, if you leave your email, we let you know when the page is updated.",
        ],
      },
      {
        id: "datos",
        title: "The data",
        body: [
          "The whole directory is open data: JSON and CSV, no sign-up, with each project's organizations. On the 1st of every month a copy is saved to Zenodo with a DOI, so research can cite a fixed version.",
          "The license is CC BY-NC-SA 4.0: you can use the data crediting civictech.ar, for non-commercial purposes, sharing what you make under the same license. It's that one because part of the information comes from the Civic Tech Field Guide, which is published that way.",
        ],
      },
      {
        id: "quien",
        title: "Who builds it",
        body: [
          "civictech.ar is maintained by Ariel Benz, from Santa Fe, as a spare-time project. The code is open source (AGPL-3.0) and on GitHub: anyone can see how it works and suggest changes.",
          "If you want to help, found a mistake or know a missing project, write to hola@civictech.ar.",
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
      Activo: "It works and there are recent signs that someone maintains it.",
      Prototipo: "A first version or a pilot, not finished yet.",
      Pausado: "Its team has put it on hold; the site may still be online.",
      "Sin novedades":
        "We haven't seen news in a while, or its link failed three weeks in a row.",
      Archivado: "No longer maintained. It stays on the map as a record.",
      "Sin revisar": "We haven't checked it yet.",
    } as Record<string, string>,
    links: {
      sumar: "Add a project",
      orgs: "See the organizations",
      json: "Data as JSON",
      csv: "Data as CSV",
      doi: "Copies on Zenodo (DOI)",
      legales: "License and privacy",
      repo: "The code on GitHub",
      colaborar: "How to get involved",
      datos: "How to use the data",
    },
  },

  datos: {
    kicker: "Open data",
    title: "Use the map's data",
    intro:
      "The whole directory is open data: every project, with its province, topic, who makes it and its status. No sign-up, no key. Use it for research, a story, your own map or a bot.",
    numbers: (projects: number) =>
      `Today: ${projects} projects, updated every time a listing is published or corrected.`,
    tocLabel: "On this page",
    sections: {
      descargar: "Download",
      campos: "What each field holds",
      ejemplos: "Examples",
      mcp: "From an AI assistant",
      licencia: "License and how to cite",
      contanos: "Built something with the data?",
    },
    descargar: {
      json: "JSON API",
      jsonText:
        "Every published project, in one list. CORS is open, so you can request it from a web page.",
      csv: "CSV",
      csvText:
        "The same columns, to open in a spreadsheet. Yes/no values come out as “sí” and “no”, and lists are separated by semicolons.",
      zenodo: "Monthly copies on Zenodo",
      zenodoText:
        "On the 1st of every month a copy is saved with a DOI, so research can cite a fixed version.",
      github: "History on GitHub",
      githubText:
        "The same copies, one per month, on the repository's datos branch.",
      filtro:
        "To get just part of it, add filters: ?provincia= with the province's id (the same one as in its page's address), ?tema= with the topic, in Spanish as in its page's address (datos-abiertos), and ?estado= (activo, prototipo, pausado…). They can be combined and work for the JSON, the CSV and the RSS feed (/feed.xml?lang=en), to follow only the new projects on one topic or in one province.",
      ids: "Province ids",
    },
    campos: {
      intro:
        "The JSON and the CSV have the same columns, in this order. Field names are in Spanish, and so are the values of quien, tema and estado.",
      field: "Field",
      type: "Type",
      desc: "What it is",
      types: {
        texto: "text",
        "texto o null": "text or null",
        "sí/no": "yes/no",
        "fecha o null": "date or null",
        lista: "list",
      } as Record<string, string>,
      rows: {
        nombre: "The project's name.",
        slug: "Its identifier: the listing is at civictech.ar/en/proyecto/[slug].",
        provincia:
          "The province's name. It may be empty if the project is national.",
        provincia_id: "The province's id, the one the ?provincia= filter uses.",
        lugar:
          "The city or area, if the project covers somewhere smaller than the province.",
        alcance_nacional: "Whether it serves the whole country.",
        quien:
          "Who makes it: Vecinos (residents), Emprendimiento (startup), ONG (NGO), Universidad (university), Ciencia ciudadana (citizen science), Gobierno (government) or Espacio político (political group).",
        hecho_por: "The name of whoever makes it, as shown on the listing.",
        tema: "The problem it tackles, for example Inundaciones (floods) or Transporte (transport).",
        descripcion: "What it does, in Spanish.",
        descripcion_en:
          "What it does, in English. Empty if not translated yet.",
        estado:
          "Activo (active), Prototipo (prototype), Pausado (paused), Sin novedades (no news), Archivado (archived) or Sin revisar (unreviewed). What each means is in How we work.",
        revisado: "The date we last reviewed the listing (YYYY-MM-DD).",
        url: "The link to the project.",
        repositorio: "The link to its code, if it's open source.",
        datos_abiertos: "Whether the project uses or publishes public data.",
        buscan_ayuda:
          "What they need help with, for example Programación (coding), Datos (data) or Difusión (outreach). Empty if they don't.",
        organizaciones:
          "The organizations behind it, each with its own page on the site.",
      } as Record<string, string>,
      estadosLink: "What each status means",
    },
    ejemplos: {
      intro:
        "Three ways to get started. Swap santa-fe for any province, or drop the filter to get the whole country.",
      curl: "In the terminal, with curl and jq: active projects in Santa Fe",
      python: "In Python, with pandas: how many projects each province has",
      js: "In JavaScript, in the browser or Node: the ones looking for help",
    },
    mcp: {
      intro:
        "civictech.ar has an MCP server (Model Context Protocol): connect it to Claude, ChatGPT, Cursor or another assistant and it can search the directory on its own. It's public, read-only and needs no key, with the same data as the API.",
      claude: "In Claude Code, with one command:",
      other: "In other clients, with this address (HTTP transport):",
      tools: "What the assistant can do:",
      list: {
        buscar_proyectos:
          "search projects by text, province, topic, status or who makes them;",
        ver_proyecto: "see a project's full listing;",
        provincias:
          "see the 24 provinces, with their projects and how they're doing in the challenge;",
        temas: "see the topics and how many projects each one has;",
        organizaciones: "search organizations and their projects.",
      } as Record<string, string>,
    },
    licencia: {
      body: [
        "The data is published under CC BY-NC-SA 4.0. You can use, copy and adapt it on three conditions: credit civictech.ar, don't use it for commercial purposes, and publish what you make under the same license.",
        "It's that license because part of the information comes from the Civic Tech Field Guide, which publishes that way.",
        "To cite the directory in research, use the DOI: it always points to the latest copy, and on Zenodo you can pick the one from a given date.",
      ],
      cite: (year: number, doi: string) =>
        `civictech.ar (${year}). Directorio de tecnología cívica de la Argentina [Data set]. Zenodo. ${doi}`,
      copy: "Copy the citation",
      legales: "The full license text",
    },
    contanos: {
      body: "If you used the data for research, a story, a map or an app, tell us: we want to show what people build with it and learn what data you were missing.",
      cta: "Write to hola@civictech.ar",
    },
  },

  quienes: {
    kicker: "About us",
    title: "Who makes civictech.ar",
    intro:
      "civictech.ar is an open directory of civic tech projects in Argentina, province by province. One person builds and maintains it, from Santa Fe, as a spare-time project.",
    personRole: "Builds and maintains it",
    personText: [
      "Ariel Benz built the site, adds and reviews the projects, writes the articles and moderates what people submit before it goes live.",
      "The site is independent: none of the organizations on the map make it.",
    ],
    linkedin: "LinkedIn",
    github: "GitHub",
    openTitle: "Open",
    openText:
      "The code is open source (AGPL-3.0) and so is the data (CC BY-NC-SA 4.0): anyone can see how it works, suggest changes and use the directory by citing the source.",
    contactTitle: "Contact",
    contactText:
      "If you know a project that's missing, found a mistake or want to help, write to hola@civictech.ar.",
    links: {
      metodologia: "How we work",
      datos: "The data",
      colaborar: "Get involved",
      repo: "The code on GitHub",
    },
  },
  articulos: {
    kicker: "Articles",
    alsoRead: "To learn more",
    title: "Understanding civic tech",
    intro:
      "What civic tech is, how it works and who builds it in Argentina, told with the directory's numbers.",
    crumbs: "Articles",
    published: (date: string) => `Published ${date}`,
    by: "By",
    updated: (date: string) => `Updated ${date}`,
    read: "Read the article",
    keepExploring: "Keep exploring",
    items: {
      "antes-de-hacer-tu-app": {
        title: "Before you build a civic app, look at what was already tried",
        description:
          "Argentina already has at least five sites showing how Congress votes, and the ones that invited people to comment on bills are paused. What exists, where the gap is and five questions before you start.",
      },
      "tecnologia-civica-argentina-2026": {
        title: "Civic tech in Argentina in 2026: the report",
        description:
          "A snapshot of 211 projects as of Dec 18, 2026: who builds them, where and how long they last. The state builds 36%, only about half of NGO projects are still running and, per person, the provinces beat Buenos Aires.",
      },
      "que-es-la-civic-tech": {
        title: "What is civic tech?",
        description:
          "Civic tech is digital tools to understand and improve public life: maps, apps to report city issues, alerts and open data. What it is, who builds it and examples from Argentina.",
      },
    },
  },

  colaborar: {
    kicker: "Get involved",
    title: "We build the map together",
    intro:
      "civictech.ar is free, open and run by a single person in their spare time. There are lots of ways to lend a hand, and most of them are free.",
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
    downloadCsv: "or as CSV, for a spreadsheet",
    tileTotal: "projects in the directory",
    tileProvinces: "provinces with at least one",
    tileActive: (n: number, total: number) =>
      `are still active (${n} of ${total})`,
    tileNational: "nationwide: you can join from anywhere",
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
      "A bot checks every week that the links still work: if one fails three weeks in a row, the project moves to “activity unknown” until someone confirms whether it's still going. We haven't checked the “not checked” ones yet.",
    growthKicker: "Growth",
    growthTitle: "How the map grows",
    growthText: (first: string) =>
      `Projects published in the directory, day by day. The map started on ${first}: the first jumps are the initial survey uploads, and over the months the curve will show how much the field grows.`,
    growthLabel: (a: number, from: string, b: number, to: string) =>
      `Curve of published projects: ${a} on ${from} and ${b} on ${to}.`,
    growthLastWeek: "published in the last 7 days",
    linksChecked: (n: number) =>
      `links checked by the bot, out of ${n} projects that have one. Newly added ones wait for the next check.`,
    linksOk: "of the checked links respond",
    linksFailing:
      "failed in the latest check. If they keep failing for three weeks, the project moves to “activity unknown”.",
    linksLast: (d: string) => `Latest bot check: ${d}.`,
    statusHistory:
      "Since December 11, 2026 we record every status change. In a few months we'll be able to show how long a project lasts.",
    runningLegend: "Running (active or prototype)",
    restLegend: "The rest",
    ofTotal: (n: number) => ` of ${n}`,
    openKicker: "Openness",
    openTitle: "Can it be reused?",
    openText:
      "A project with open data or published code can serve another city, or keep going even if its team leaves.",
    openData:
      "use or publish public data. There's plenty more waiting for a tool.",
    openRepo: "publish their code. The rest can't be reused in another city.",
    openFieldGuide:
      "are also in the Civic Tech Field Guide, the international civic tech directory.",
    openTableCaption: "By who makes it",
    openTableWho: "Who makes it",
    openTableTotal: "Projects",
    openTableData: "Public data",
    openTableRepo: "Code",
    whoKicker: "Who makes it",
    whoTitle: "Residents, organizations, universities and governments",
    temaKicker: "Topics",
    temaTitle: "What they work on",
    temaRest: (n: number) =>
      `And ${n} more ${n === 1 ? "topic" : "topics"} with fewer projects.`,
    challengeKicker: "The province challenge",
    challengeTitle: "Which provinces have 3 running projects?",
    challengeText: (n: number) =>
      `The goal is for every province to have at least 3 running projects, meaning active or in prototype. Today ${n} of 24 make it.`,
    challengeProvince: "Province",
    challengeRunning: "Running",
    challengeTotal: "Total",
    challengeState: "Challenge",
    challengeDone: "Made it",
    challengeMissing: (n: number) => (n === 1 ? "1 to go" : `${n} to go`),
    challengeCta: "Add one from your province",
    gapsKicker: "What's missing",
    gapsTitle: "Where there's room to build",
    gapEmpty: (n: number, names: string) =>
      `${n === 1 ? "province" : "provinces"} without a single project on the map: ${names}. Know one?`,
    gapEmptyNone: "Every province has at least one project.",
    gapEmptyCta: "Add it",
    gapOpenCta: "See data to get started",
    gapNoUrl:
      "don't have a verified link yet. If you know the website of one, let us know.",
    note: "Population: 2022 Census (INDEC). Each local project counts in its province, as on the map: nationwide projects don't count in any, even if they're based in one (for example, in CABA). CC BY-NC-SA license: you can use these numbers crediting civictech.ar, for non-commercial purposes.",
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
        d: "Anyone can ask the national government for data, without explaining why (Law 27.275).",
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
    title: "Mind if we measure?",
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
    saved: "✓ Saved:",
    savedAll: "necessary and analytics.",
    savedNecessary: "necessary only.",
  },

  errors: {
    email: "Check your email address.",
    robot: "We couldn't verify that you're not a robot.",
    robotDown:
      "We couldn't verify the form (the anti-spam service didn't respond). Please try again in a bit.",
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
    saveProject: "We couldn't save the project. Please try again later.",
    tellUs: "Tell us what you'd like to exist and why.",
    tooLong: "It's a bit long: please shorten it.",
    saveProblem: "We couldn't save it. Please try again later.",
    reportKind: "Choose what's going on with the project.",
    reportMessage: "Tell us what changed (at least 5 characters).",
    saveReport: "We couldn't send your report. Please try again later.",
  },

  og: {
    homeAlt:
      "civictech.ar: a map of civic tech in Argentina, province by province",
    homeTitle: "The map of civic tech",
    homeAccent: "in Argentina",
    homeSubtitle:
      "What residents, NGOs, universities and governments build for their cities.",
    homeProjects: "projects",
    homeProvinces: "provinces",
    provSubtitle: (n: number) =>
      n > 0
        ? `${n === 1 ? "1 project" : `${n} projects`} built by residents, organizations and governments`
        : "No projects yet. Add the first one.",
    projectFallback: (where: string) => `Civic tech from ${where}`,
    provTitle: "Civic tech",
    provAccent: (name: string) => `in ${name}`,
    provProjects: (n: number) => (n === 1 ? "project" : "projects"),
    provRunning: "running",
    provGoalDone: "Reached the challenge goal: 3 running",
    provGoalMissing: (n: number) =>
      `${n} to go for the challenge goal: 3 running`,
    provAlt: (name: string) =>
      `Civic tech in ${name}: projects, how many are still running and a map of Argentina with the province highlighted`,
  },

  data: {
    unclassified: "Unclassified",
    tipos: {
      Vecinos: "Residents",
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
      "Sin novedades": "Activity unknown",
      Archivado: "Archived",
      "Sin revisar": "Not checked",
    },
    temas: {
      Ambiente: "Environment",
      Animales: "Animals",
      Biodiversidad: "Biodiversity",
      Conectividad: "Connectivity",
      Cultura: "Culture",
      "Datos abiertos": "Open data",
      Desinformación: "Disinformation",
      Inclusión: "Inclusion",
      "Inteligencia artificial": "Artificial intelligence",
      Inundaciones: "Floods",
      Participación: "Participation",
      Patrimonio: "Heritage",
      Reclamos: "Issue reporting",
      Salud: "Health",
      Seguridad: "Safety",
      Trabajo: "Work",
      Trámites: "Government services",
      Transparencia: "Transparency",
      Transporte: "Transport",
      "Vivienda y barrios": "Housing and neighborhoods",
      Otro: "Other",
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
