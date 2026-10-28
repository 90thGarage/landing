// Shared UI copy. Keep both locales structurally complete.
export const LANGUAGES = { EN: 'EN', ES: 'ES' } as const;
export type Lang = (typeof LANGUAGES)[keyof typeof LANGUAGES];

export const dict = {
  EN: {
    common: {
  "language": "Language",
  "loading": "Loading site",
  "studioStatus": "Studio status",
  "mute": "Mute sound",
  "unmute": "Unmute sound",
  "serviceCommand": ".PROMPT > ./DESCRIBE OUR SERVICES",
  "workflow": "How we work",
  "contact": "Contact",
  "showProject": "Show project",
  "projectPreview": "Project preview",
  "tags": {
    "tech": "Technology",
    "biotech": "Biotech",
    "real estate": "Real estate",
    "real-estate": "Real estate",
    "holding": "Holding company",
    "b2b": "B2B",
    "saas": "SaaS",
    "industrial": "Industrial"
  },
  "notFoundTitle": "Page not found",
  "notFoundBody": "This page doesn’t exist or has moved.",
  "backHome": "Back to home",
  "seo": {
    "home": {
      "title": "90th — Websites and digital products that really work",
      "description": "Design and development studio in Tucumán, Argentina. Custom websites, digital products and agency partnerships."
    },
    "web": {
      "title": "Custom web design and development · 90th",
      "description": "Custom websites for companies that have grown, changed or outgrown their current site."
    },
    "product": {
      "title": "Product design and UX · 90th",
      "description": "We redesign complex digital products to make them clearer, easier to use and simpler to implement."
    },
    "projects": {
      "title": "Projects · 90th",
      "description": "Explore the websites and digital products designed and developed by 90th."
    },
    "projectTitle": "A 90th project",
    "projectDescription": "Project designed and developed by 90th.",
    "lab": {
      "title": "Transition lab · 90th",
      "description": "Experiment with the staple curtain, loader and page transitions."
    }
  }
},
    hero: {
      wordPrefix: "WE",
      breadcrumb: "/01 — studio / root",
      command: ".PROMPT > ./describe 90th garage",
      since: "SINCE 2022",
      studioLocation: "TUCUMÁN ARG / REMOTE",
      visitorLocationHint: "Approximate location based on your IP address (GeoJS); a VPN or your provider may affect it.",
      locationUnavailable: "Location unavailable",
      nav14days: "14 days.",
      navCustomStack: "custom stack.",
      navTagline: "the dev team your agency doesn't have",
      navDesign: "Design that stands out",
      /* Hero cycle — the wordmark's right-hand word and the three midbar
         claims are rewritten together every few seconds. Both words are
         5 characters, so the composition never shifts or rescales. */
      cycle: [
        {
          word: "BUILD",
          left: "custom websites.",
          mid: "design + code.",
          right: "ready to ship.",
        },
        {
          word: "SOLVE",
          left: "digital products.",
          mid: "clearer flows.",
          right: "ready to implement.",
        },
      ],
      scrollDown: "Scroll down",
      pressSpace: "press space",
      cta1: "I want my website",
      cta2: "How we work",
    },
    manifesto: {
      phrase:
        "NO NOISE. · NO FLUFF. · NO PMs FORWARDING EMAILS. · NO TEMPLATES. · NO HANDOFFS. · STRAIGHT TO PRODUCT. ·",
      indexLabel: "/02 — MANIFESTO",
    },
    services: {
      indexLabel: "/03 — WHAT WE DO",
      title1: "THREE TRACKS.",
      title2: "ONE TEAM.",
      subtitle: "Pick the shape of the engagement.\nSame team behind every one.",
      statusStable: "STATUS: STABLE",
      statusGlitch: "STATUS: GLITCH",
      web: {
        title1: "WEB",
        title2: "DEVELOPMENT.",
        copy: "Marketing sites, e-commerce, landing pages, migrations. From scratch or rescuing a Webflow that aged badly. Performance-budgeted, accessible, on-brand.",
        pricing: "FROM USD 1,000",
        kindNote: "CODE OR FRAMER",
        cta: "→ SEE WEB SERVICES",
      },
      product: {
        title1: "PRODUCT",
        title2: "DESIGN + ENG.",
        copy: "Lovable MVPs and v2s. We pair design and engineering in tight loops — Friday demos to real users, Monday we kill what didn't earn its place.",
        pricing: "FROM USD 8,000 / MO",
        kindNote: "WEEKLY SHIPS",
        cta: "→ SEE PRODUCT SERVICES",
      },
      partnership: {
        title1: "AGENCY",
        title2: "PARTNERSHIP.",
        copy: "The dev team your agency doesn't have. We embed white-label for 8+ weeks, ship the engineering your strategists promised, and disappear when you don't need us.",
        pricing: "FROM USD 6,000 / MO",
        kindNote: "EMBED FOR 8+ WEEKS",
        cta: "→ SEE PARTNERSHIP SERVICES",
      },
    },
    work: {
      indexLabel: "/04 — SELECTED WORK",
      title: "SHIPPED, NOT SLIDESHIPPED.",
      years: "(2024 — 2026)",
      seeAll: "SEE ALL 28 PROJECTS →",
      openCase: "OPEN CASE →",
      items: {
        infomanager: { title: "Infomanager.", kind: "SaaS / Tech" },
        romar: { title: "Grupo Romar.", kind: "Holding / B2B" },
        ghamilton: { title: "García Hamilton.", kind: "Real estate" },
      },
    },
    trusted: {
      indexLabel: "/05 — TRUSTED BY",
      title: "THESE GOOD PEOPLE.",
      note: "2 AGENCY PARTNERS · 26+ FOUNDERS",
    },
    process: {
      indexLabel: "/06 — PROCESS / ONE LOOP",
      title1: "FOUR VERBS",
      title2: "EVERY WEEK.",
      subtitle: "Discover. Build. Ship. Learn.\nThen loop. No exceptions.",
      topRight: "DISCOVER. BUILD. SHIP. LEARN.",
      loopNote: "THEN LOOP. NO EXCEPTIONS.",
      think: {
        word: "THINK",
        copy: "The dev team your agency doesn't have. We embed white-label for 8+ weeks, ship the engineering your strategists promised, and disappear when you don't need us.",
      },
      build: {
        word: "BUILD",
        copy: "Pair design + engineering. Real code, real data. No throwaway prototypes.",
      },
      test: {
        word: "TEST",
        copy: "Friday demos to real users. The session is the spec. Watch, don’t ask.",
      },
      ship: {
        word: "SHIP",
        copy: "Monday: kill what didn’t earn its place. Then loop.",
      },
    },
    cta: {
      indexLabel: "/07 — START",
      responseTime: "RESPONSE TIME: ≤ 24H · MON–FRI / TUCUMÁN UTC-3",
      title1: "GOT SOMETHING",
      title2: "TO ",
      title3: "BUILD?",
      copy: "Tell us in two lines: what would success look like in 4 weeks? We reply within 24 hours with a Friday slot — not a sales deck.",
      btn: "→ START A PROJECT",
      mailSubject: "New project inquiry — 90th",
      email: "EMAIL",
      calendar: "CALENDAR",
      calendarValue: "30-min slot",
      signal: "SIGNAL",
      signalValue: "on request — ask via email",
    },
    footer: {
      currently: "CURRENTLY",
      currentlyNote: "updated live",
      currentlyItems: [
        "→ BUILDING <b>SYNTHETIC NIGHT v2</b> FOR <b>NORTH·LABS</b>",
        "→ TAKING ON <b>2 MORE PROJECTS</b> FOR Q3 / 2026",
        "→ BASED IN <b>TUCUMÁN, ARG</b> — REMOTE-FIRST, ALL TIMEZONES",
        "→ HIRING <b>1 PRODUCT ENGINEER</b> · SR LEVEL · GO/RUST + REACT",
      ],
      studio: "STUDIO",
      studioCopy: "Property of 90th Garage / all actions recorded.",
      copyright: "© 2026 all assumptions challenged.",
      site: "SITE",
      siteItems: ["Studio", "Work", "Services", "Partnership", "Journal"],
      contact: "CONTACT",
      elsewhere: "ELSEWHERE",
      builtBy: "BUILT BY 90th / 2026",
    },
    sidebar: {
      work: "WORK",
      services: "SERVICES",
      partnership: "PARTNERSHIP",
      contact: "CONTACT",
      startProject: "START A PROJECT",
      status: [
        "SHIPPING",
        "FIXING BUGS",
        "COFFEE",
        "IN A REVIEW",
        "WRITING SPECS",
        "PAIR-CODING",
        "ON A CALL",
        "DEPLOYING",
      ],
    },
    about: {
      filename: "about_this_site.txt",
      title1: "ABOUT",
      title2: "THIS PC",
      rows: [
        ["HOST", "90th.tech"],
        ["VERSION", "4.0 (codename: VINTAGE)"],
        ["BUILD", "2026.05.01 / nightly"],
        ["STACK", "next · react · cloudflare"],
        ["FONTS", "finlandica · geist mono"],
        ["SOUND", "web audio / 8-bit synth"],
        ["UPTIME", "4 years and counting"],
        ["ENGINEER", "90th Garage"],
        ["LICENSE", "all assumptions challenged"],
      ],
      blurb:
        "this site was hand-built. no templates. no page builders. every pixel earns its place.",
      escHint: "press [ESC] to close.",
    },
    landing: {
      processEyebrow: "process",
      services: {
        eyebrow: "What we do",
        headlineA: "Two problems",
        headlineB: "The same team.",
        cta: "See more",
        bookNote: "Something on\nyour mind?",
        bookCta: "Book a call",
        items: [
          {
            tag: "live / web development",
            title: "So your site doesn't hold you back.",
            desc: "If your business grew but your site stayed behind, we build a custom website that explains what you do better, matches the level of your company and helps turn visits into opportunities.",
          },
          {
            tag: "live / product redesign",
            title: "So using your product isn't work.",
            desc: "If your digital product works but is hard to use or to grow, we find where it snags and redesign what matters. You get simpler flows, clear priorities and solutions ready to implement.",
          },
        ],
      },
      trusted: {
        eyebrow: "trusted by",
        headlineA: "trusted by",
        headlineB: "these good people",
        desc: "The dev team your agency doesn't have. We embed white-label for 8+ weeks, ship the engineering your strategists promised, and disappear when you don't need us.",
        pill: "Built with these humans",
      },
      cta: {
        eyebrow: "start",
        // headline laid out as lines; "{img}" marks the accent image slot
        headlineLines: [["SOMETHING"], ["TO", "{img}", "BUILD?"]],
        button: "Book a call",
        mailSubject: "Booking a call — 90th",
      },
      footer: {
        slotsAvailable: "slots available",
        socials: "socials",
        elsewhere: "everywhere else",
        reply: "reply within 24 hours",
        guaranteed: "Guaranteed",
        cookiePolicy: "cookie policy",
        rights1: "property of 90th garage.",
        rights2: "All rights reserved.",
        madeBy1: "made by",
        madeBy2: "90th garage",
      },
      navigation: {
        home: "Home",
        web: "Web development",
        product: "Product design",
        projects: "Projects",
      },
      dock: {
        move: "Move navigation",
        hint: "Drag to an edge or use the arrow keys.",
        left: "Left", right: "Right", top: "Top", bottom: "Bottom",
        position: "Navigation position", drop: "Drop here", cancel: "Move to an edge · Esc to cancel",
      },
      /* Mobile nav — Figma "Menu - Mobile" (4409:5141 / 4409:5183). */
      mobileNav: {
        menu: "Menu",
        about: "About us",
        close: "Close",
        startProject: "start a project",
        workTogether: "let’s work together",
        aboutTitle: "From founders to builders.",
        aboutBody: [
          "We started on the other side of the table — founding startups, building products, failing, and learning what it really takes to ship. That path taught us one thing: progress comes from iteration, not illusion.",
          "Now we use that experience to build with others. We’re not consultants dropping slides. We’re hands-on makers who code, design, and test until things work.",
          "For us, product means more than code: it’s about understanding users, the real needs behind every problem, and shaping ideas from paper to a solid, working solution. We don’t just build features, we build products end to end.",
        ],
      },
      rail: {
        whatWeDo: "What we do",
        ourWork: "Our work",
        partnerships: "Partnerships",
        howWeWork: "How we work",
        startProject: "Start a project",
        aboutStudio: "about the studio",
        onACall: "On a call",
        backToHome: "Back to home",
      },
      cookies: {
        label: "cookies",
        title: "we use cookies on this site",
        body1:
          "Our cookies and those of our partners help improve your experience and analyze your use of the website. To learn all about cookies, check our ",
        terms: "terms of use",
        body2: ".",
        manage: "Manage cookies",
        necessary: "Allow necessary cookies",
        all: "Allow all cookies",
        prefNecessary: "Necessary",
        prefAlwaysOn: "always on",
        prefAnalytics: "Analytics",
        prefMarketing: "Marketing",
        back: "Back",
        save: "Save preferences",
      },
    },
    main: {
      nav: {
        links: [
          { href: "#proceso", label: "Process" },
          { href: "#garantia", label: "Guarantee" },
          { href: "#trabajo", label: "Work" },
          { href: "#contacto", label: "Contact" },
        ],
        cta: "Start",
        toggleAria: "Switch language",
      },
      hero: {
        prompt: "▸ PROMPT > ",
        promptValue: "./describe-90th-garage",
        weBuild: "WE BUILD",
        scramble: [
          "STUFF THAT ACTUALLY WORKS.",
          "SITES THAT EARN THE SECOND VISIT.",
          "PRODUCTS FOUNDERS ACTUALLY USE.",
          "THE DEV TEAM YOUR AGENCY DOESN'T HAVE.",
          "STUFF THAT ACTUALLY WORKS.",
        ],
        sub: "14 days. Custom stack. Design that stands out.",
        cta1: "I want my website",
        cta2: "How we work",
        stats: [
          "40+ projects",
          "14 day delivery",
          "60% guaranteed",
          "Framer · Next.js · Custom",
        ],
      },
      offer: {
        indexLabel: "// 01 — THE OFFER",
        title1: "A first-class website.",
        title2: "In 14 days.",
        title3: "No fuss.",
        body:
          "Fixed price. Fixed timeline. Custom design. No endless quotes, no infinite revisions. First we understand you, then we build exactly what your company needs to stand out.",
        features: [
          "Deep strategic briefing",
          "Custom design that sets you apart",
          "Stack chosen for your project",
          "Framer, Next.js or custom code",
          "Full deploy and handoff",
          "Active guarantee throughout the process",
        ],
      },
      process: {
        indexLabel: "// 02 — HOW WE WORK",
        title1: "We listen.",
        title2: "We design.",
        title3: "We ship.",
        body:
          "We don't start in Figma. We start by understanding you. Your market, your customer, what makes you different. Strategy comes before pixels.",
        deliverableLabel: "Deliverable",
        steps: [
          {
            days: "Days 1–2",
            title: "Brief & Strategy",
            body:
              "Deep kickoff call. We understand your business, your competition and your real goal. We define positioning, message and visual references.",
            callout:
              "If at this point you feel we're not a fit, you trigger the guarantee: we refund 60% with no questions.",
            deliverable: "Strategy map + approved references",
          },
          {
            days: "Days 3–5",
            title: "Design & Stack",
            body:
              "First-class design in Figma. No templates. No generic AI. We pick the stack: Framer, Next.js, Webflow or custom code.",
            callout:
              "If the approach isn't going where you want, the guarantee stays active.",
            deliverable: "Full approved design + technical architecture",
          },
          {
            days: "Days 6–11",
            title: "Build & Development",
            body:
              "Implementation with clean code, responsive on every device. Forms, analytics, base SEO and Open Graph.",
            deliverable: "Site on staging for review",
          },
          {
            days: "Days 12–14",
            title: "Deploy & Handoff",
            body:
              "Final tweaks, full QA. Your site in production with documentation, access and a video walkthrough.",
            deliverable: "Your site live + every credential",
          },
        ],
      },
      guarantee: {
        filename: "policy_60.txt",
        signed: "SIGNED · 2026",
        active: "ACTIVE",
        refundLabel: "[ REFUND-60 / NO-QUESTIONS ]",
        tape: ["NO B.S.", "NO FORMS", "NO DRAMA"],
        title1: "If we're not",
        title2: "going where",
        title3: "you want.",
        body:
          "The guarantee doesn't kick in when we finish. It starts on day one. If during the process you feel the design doesn't represent what you want — we refund 60%. No forms. No bureaucracy. No drama.",
        spec: [
          { k: "Trigger", v: "Your call · day 1+" },
          { k: "Process", v: "Email · no forms" },
          { k: "Timing", v: "≤ 24 h · MON–FRI" },
          { k: "Coverage", v: "Brief, design, build" },
          { k: "Refund", v: "60% · wire transfer" },
          { k: "Fine print", v: "There isn't any" },
        ],
        note:
          "This isn't a marketing promise. It's a real bet because we know what we're doing.",
        footL: "// 90TH-WARRANTY · V1.0",
        footR: "CHK · 0x90TH",
      },
      diffs: {
        indexLabel: "// 03 — WHY US",
        title1: "Not all websites",
        title2: "are the same.",
        body: "Most look alike because they were built alike. Ours aren't.",
        itemLabel: "ITEM",
        items: [
          {
            title: "Design that stands out",
            body:
              "We don't use templates. We design from scratch so when someone lands on your site, they immediately know they're looking at something serious.",
          },
          {
            title: "The right stack for you",
            body:
              "There's no single path. We size up your project and pick between Framer, Next.js, Webflow or custom code based on what you actually need.",
          },
          {
            title: "Built to convert",
            body:
              "A pretty site that doesn't convert is a cost. Every section and every CTA is designed to turn visitors into real leads.",
          },
          {
            title: "We get you before we design",
            body:
              "Before opening Figma, we understand your business and what makes you different. Strategy before pixels.",
          },
          {
            title: "14 days, for real",
            body:
              "No endless projects. Clear timeline from day one. You know exactly where we are at every moment.",
          },
          {
            title: "Guarantee from the process",
            body:
              "60% refund if during the process we don't see we're going in the right direction. Not at the end. From the inside.",
          },
        ],
      },
      cases: {
        indexLabel: "// 04 — REAL WORK",
        title1: "Real",
        title2: "results.",
        body: "Some projects we shipped in the last few months.",
        navAria: "Navigate work",
        prevAria: "Previous",
        nextAria: "Next",
        live: "LIVE",
        items: {
          infomanager: { rubro: "SaaS · Tech", proyecto: "Infomanager" },
          romar: { rubro: "Holding · B2B", proyecto: "Grupo Romar" },
          ghamilton: { rubro: "Real estate", proyecto: "García Hamilton" },
        },
      },
      finalCTA: {
        slotsTemplate: "{n} slots available · {month}",
        slotsCount: "2",
        title1: "You're 14 days from the website your company",
        title2: "deserves.",
        body:
          "Tell us about your project. We listen, we analyze, and in less than 24 hours we give you an honest, free diagnosis. No commitment. No selling you what you don't need.",
        cta: "Get my free diagnosis",
        mailSubject: "Free diagnosis request — 90th",
        contactLabel: "Contact",
        foot1: "We reply in less than 24 hours",
        foot2: "100% free diagnosis",
      },
      months: [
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
      footer: {
        copyright: "© 2026 90th · Design + code that converts",
        tagline: "Fast. And done properly.",
        brand: "90th garage",
      },
      selectedWork: {
        sinceTag: "since 2022",
        makingTag: "making cool S#!t",
        index: "/03",
        eyebrow: "Selected work",
        title1: "Shipped,",
        title2: "Not slideshipped.",
        seeAll: "See all projects",
        viewCase: "view case",
        seeMore: "See more",
      },
      worksPage: {
        breadcrumb: "/03 — work / root",
        command: ".PROMPT > ./display work highlights",
        title1: "Real work.",
        title2: "Real results.",
        note: "Every project here shipped to production. Hover a row to preview it.",
        soon: "Case study soon",
        openCase: "Open project",
        /* Row copy, keyed by the slug in projects.ts */
        items: {
          rubisco: "Website for a biotech lab making plant-derived cosmetic ingredients.",
          blueberries: "Website for a supplier of bioactive ingredients for pharma, cosmetic and nutraceutical brands.",
          "grupo-romar": "Corporate site for an industrial holding.",
          terraflos: "Brand identity and site for an industrial company.",
        } as Record<string, string>,
      },
    },
  },
  ES: {
    common: {
  "language": "Idioma",
  "loading": "Cargando sitio",
  "studioStatus": "Estado del estudio",
  "mute": "Silenciar sonido",
  "unmute": "Activar sonido",
  "serviceCommand": ".CONSULTA > ./DESCRIBIR NUESTROS SERVICIOS",
  "workflow": "Cómo trabajamos",
  "contact": "Contacto",
  "showProject": "Mostrar proyecto",
  "projectPreview": "Vista del proyecto",
  "tags": {
    "tech": "Tecnología",
    "biotech": "Biotecnología",
    "real estate": "Inmobiliaria",
    "real-estate": "Inmobiliaria",
    "holding": "Grupo empresarial",
    "b2b": "B2B",
    "saas": "SaaS",
    "industrial": "Industrial"
  },
  "notFoundTitle": "Página no encontrada",
  "notFoundBody": "Esta página no existe o cambió de dirección.",
  "backHome": "Volver al inicio",
  "seo": {
    "home": {
      "title": "90th — Webs y productos digitales que funcionan de verdad",
      "description": "Estudio de diseño y desarrollo en Tucumán, Argentina. Webs a medida, productos digitales y alianzas con agencias."
    },
    "web": {
      "title": "Diseño y desarrollo web a medida · 90th",
      "description": "Webs a medida para empresas que crecieron, cambiaron o dejaron atrás su sitio actual."
    },
    "product": {
      "title": "Diseño de producto y UX · 90th",
      "description": "Rediseñamos productos digitales complejos para que sean más claros, fáciles de usar y simples de implementar."
    },
    "projects": {
      "title": "Proyectos · 90th",
      "description": "Explorá las webs y los productos digitales diseñados y desarrollados por 90th."
    },
    "projectTitle": "Proyecto de 90th",
    "projectDescription": "Proyecto diseñado y desarrollado por 90th.",
    "lab": {
      "title": "Laboratorio de transiciones · 90th",
      "description": "Probá el telón de staples, la carga inicial y las transiciones entre páginas."
    }
  }
},
    hero: {
      // Brand headline stays in English in both locales; supporting copy translates.
      wordPrefix: "WE",
      breadcrumb: "/01 — estudio / raíz",
      command: ".CONSULTA > ./describir 90th garage",
      since: "DESDE 2022",
      studioLocation: "TUCUMÁN ARG / REMOTO",
      visitorLocationHint: "Ubicación aproximada por IP (GeoJS); una VPN o tu proveedor pueden afectarla.",
      locationUnavailable: "Ubicación no disponible",
      nav14days: "14 días.",
      navCustomStack: "tecnología a medida.",
      navTagline: "el equipo de desarrollo que tu agencia no tiene",
      navDesign: "Diseño que distingue",
      cycle: [
        {
          word: "BUILD",
          left: "webs a medida.",
          mid: "diseño + código.",
          right: "listas para salir.",
        },
        {
          word: "SOLVE",
          left: "productos digitales.",
          mid: "flujos más claros.",
          right: "listos para implementar.",
        },
      ],
      scrollDown: "Seguí bajando",
      pressSpace: "presioná espacio",
      cta1: "Quiero mi web",
      cta2: "Cómo trabajamos",
    },
    manifesto: {
      phrase:
        "SIN RUIDO. · SIN PALABRERÍO. · SIN INTERMEDIARIOS REENVIANDO CORREOS. · SIN PLANTILLAS. · SIN TRASPASOS. · DIRECTO AL PRODUCTO. ·",
      indexLabel: "/02 — MANIFIESTO",
    },
    services: {
      indexLabel: "/03 — QUÉ HACEMOS",
      title1: "TRES CAMINOS.",
      title2: "UN EQUIPO.",
      subtitle: "Elegí la forma del trabajo.\nEl mismo equipo detrás de todo.",
      statusStable: "ESTADO: ESTABLE",
      statusGlitch: "ESTADO: INTERFERENCIA",
      web: {
        title1: "DESARROLLO",
        title2: "WEB.",
        copy: "Sitios institucionales, tiendas en línea, páginas de campaña y migraciones. Desde cero o rescatando un Webflow que envejeció mal. Con objetivos de rendimiento, accesibles y fieles a tu marca.",
        pricing: "DESDE USD 1.000",
        kindNote: "CÓDIGO O FRAMER",
        cta: "→ VER SERVICIOS WEB",
      },
      product: {
        title1: "PRODUCTO",
        title2: "DISEÑO + INGENIERÍA.",
        copy: "Productos mínimos viables y nuevas versiones que la gente quiere usar. Diseño e ingeniería en ciclos cortos: pruebas los viernes con usuarios reales; los lunes descartamos lo que no se ganó su lugar.",
        pricing: "DESDE USD 8.000 / MES",
        kindNote: "ENVÍOS SEMANALES",
        cta: "→ VER SERVICIOS DE PRODUCTO",
      },
      partnership: {
        title1: "ALIANZAS",
        title2: "CON AGENCIAS.",
        copy: "El equipo de desarrollo que tu agencia no tiene. Nos integramos bajo tu marca por 8 semanas o más, entregamos la ingeniería que tus estrategas prometieron y nos retiramos cuando ya no nos necesitás.",
        pricing: "DESDE USD 6.000 / MES",
        kindNote: "INTEGRADOS POR 8+ SEMANAS",
        cta: "→ VER ALIANZAS",
      },
    },
    work: {
      indexLabel: "/04 — TRABAJOS SELECCIONADOS",
      title: "PUBLICADO, NO SOLO PRESENTADO.",
      years: "(2024 — 2026)",
      seeAll: "VER LOS 28 PROYECTOS →",
      openCase: "ABRIR CASO →",
      items: {
        infomanager: { title: "Infomanager.", kind: "SaaS / Tecnología" },
        romar: { title: "Grupo Romar.", kind: "Grupo empresarial / B2B" },
        ghamilton: { title: "García Hamilton.", kind: "Inmobiliaria" },
      },
    },
    trusted: {
      indexLabel: "/05 — CONFÍAN EN NOSOTROS",
      title: "ESTA BUENA GENTE.",
      note: "2 AGENCIAS ALIADAS · 26+ FUNDADORES",
    },
    process: {
      indexLabel: "/06 — PROCESO / UN CICLO",
      title1: "CUATRO VERBOS",
      title2: "CADA SEMANA.",
      subtitle: "Descubrir. Construir. Lanzar. Aprender.\nDespués repetir. Sin excepciones.",
      topRight: "DESCUBRIR. CONSTRUIR. LANZAR. APRENDER.",
      loopNote: "DESPUÉS REPETIR. SIN EXCEPCIONES.",
      think: {
        word: "PENSAR",
        copy: "El equipo de desarrollo que tu agencia no tiene. Nos integramos bajo tu marca por 8 semanas o más, entregamos la ingeniería que tus estrategas prometieron y nos retiramos cuando ya no nos necesitás.",
      },
      build: {
        word: "CONSTRUIR",
        copy: "Diseño + ingeniería en pareja. Código real, datos reales. Cero prototipos descartables.",
      },
      test: {
        word: "PROBAR",
        copy: "Pruebas los viernes con usuarios reales. La sesión define los requisitos. Observá, no preguntes.",
      },
      ship: {
        word: "LANZAR",
        copy: "Lunes: descartamos lo que no se ganó su lugar. Después repetimos.",
      },
    },
    cta: {
      indexLabel: "/07 — EMPEZAR",
      responseTime: "RESPONDEMOS EN ≤ 24H · LUN–VIE / TUCUMÁN UTC-3",
      title1: "TENÉS ALGO",
      title2: "PARA ",
      title3: "CONSTRUIR?",
      copy: "Contanos en dos líneas: ¿cómo se vería el éxito en 4 semanas? Respondemos en 24 horas con un horario para hablar el viernes, no con una presentación de ventas.",
      btn: "→ EMPEZAR UN PROYECTO",
      mailSubject: "Nueva consulta de proyecto — 90th",
      email: "CORREO",
      calendar: "CALENDARIO",
      calendarValue: "turno de 30 min",
      signal: "SIGNAL",
      signalValue: "a pedido — escribinos por correo",
    },
    footer: {
      currently: "AHORA",
      currentlyNote: "actualizado en vivo",
      currentlyItems: [
        "→ CONSTRUYENDO <b>SYNTHETIC NIGHT v2</b> PARA <b>NORTH·LABS</b>",
        "→ TOMANDO <b>2 PROYECTOS MÁS</b> PARA EL TERCER TRIMESTRE / 2026",
        "→ DESDE <b>TUCUMÁN, ARG</b> — TRABAJO REMOTO, TODOS LOS HUSOS",
        "→ BUSCAMOS <b>1 INGENIERO DE PRODUCTO</b> · SÉNIOR · GO/RUST + REACT",
      ],
      studio: "ESTUDIO",
      studioCopy: "Propiedad de 90th Garage / todas las acciones registradas.",
      copyright: "© 2026 toda suposición cuestionada.",
      site: "SITIO",
      siteItems: ["Estudio", "Trabajos", "Servicios", "Alianzas", "Bitácora"],
      contact: "CONTACTO",
      elsewhere: "EN OTROS LADOS",
      builtBy: "HECHO POR 90th / 2026",
    },
    sidebar: {
      work: "TRABAJOS",
      services: "SERVICIOS",
      partnership: "ALIANZAS",
      contact: "CONTACTO",
      startProject: "EMPEZAR UN PROYECTO",
      status: [
        "ENVIANDO",
        "CORRIGIENDO ERRORES",
        "CAFÉ",
        "EN UNA REVISIÓN",
        "DEFINIENDO REQUISITOS",
        "PROGRAMANDO EN PAREJA",
        "EN UNA LLAMADA",
        "PUBLICANDO",
      ],
    },
    about: {
      filename: "acerca_de_este_sitio.txt",
      title1: "ACERCA DE",
      title2: "ESTA PC",
      rows: [
        ["SERVIDOR", "90th.tech"],
        ["VERSIÓN", "4.0 (nombre clave: VINTAGE)"],
        ["COMPILACIÓN", "2026.05.01 / compilación nocturna"],
        ["TECNOLOGÍAS", "next · react · cloudflare"],
        ["FUENTES", "finlandica · geist mono"],
        ["SONIDO", "audio web / sintetizador de 8 bits"],
        ["EN ACTIVIDAD", "4 años y contando"],
        ["INGENIERO", "90th Garage"],
        ["LICENCIA", "toda suposición cuestionada"],
      ],
      blurb:
        "este sitio se hizo a mano. sin plantillas. sin editores visuales. cada píxel se gana su lugar.",
      escHint: "apretá [ESC] para cerrar.",
    },
    landing: {
      processEyebrow: "proceso",
      services: {
        eyebrow: "Qué hacemos",
        headlineA: "Dos problemas",
        headlineB: "Un mismo equipo.",
        cta: "Ver más",
        bookNote: "¿Tenés algo\nen mente?",
        bookCta: "Agendar llamada",
        items: [
          {
            tag: "activo / desarrollo web",
            title: "Que tu web no te quede chica.",
            desc: "Si tu negocio creció pero tu sitio quedó atrás, construimos una web a medida que explique mejor lo que hacés, represente el nivel de tu empresa y ayude a convertir visitas en oportunidades.",
          },
          {
            tag: "activo / rediseño de producto",
            title: "Que usar tu producto no sea un trabajo.",
            desc: "Si tu producto digital funciona pero cuesta usarlo o hacerlo crecer, encontramos dónde se traba y rediseñamos lo que importa. Te llevás flujos más simples, prioridades claras y soluciones listas para implementar.",
          },
        ],
      },
      trusted: {
        eyebrow: "confían en nosotros",
        headlineA: "confían en",
        headlineB: "esta buena gente",
        desc: "El equipo de desarrollo que tu agencia no tiene. Nos integramos bajo tu marca por 8 semanas o más, entregamos la ingeniería que tus estrategas prometieron y nos retiramos cuando ya no nos necesitás.",
        pill: "Construido con estos humanos",
      },
      cta: {
        eyebrow: "empezar",
        // headline laid out as lines; "{img}" marks the accent image slot
        headlineLines: [["ALGO", "{img}", "PARA"], ["CONSTRUIR?"]],
        button: "Agendar una llamada",
        mailSubject: "Quiero agendar una llamada — 90th",
      },
      footer: {
        slotsAvailable: "lugares disponibles",
        socials: "redes",
        elsewhere: "en todos lados",
        reply: "respuesta en menos de 24h",
        guaranteed: "Garantizado",
        cookiePolicy: "política de cookies",
        rights1: "propiedad de 90th garage.",
        rights2: "Todos los derechos reservados.",
        madeBy1: "hecho por",
        madeBy2: "90th garage",
      },
      navigation: {
        home: "Inicio",
        web: "Desarrollo web",
        product: "Diseño de producto",
        projects: "Proyectos",
      },
      dock: {
        move: "Mover navegación",
        hint: "Arrastrá a un borde o usá las flechas del teclado.",
        left: "Izquierda", right: "Derecha", top: "Arriba", bottom: "Abajo",
        position: "Posición de la navegación", drop: "Soltar aquí", cancel: "Acercá a un borde · Esc para cancelar",
      },
      mobileNav: {
        menu: "Menú",
        about: "Nosotros",
        close: "Cerrar",
        startProject: "empezar un proyecto",
        workTogether: "trabajemos juntos",
        aboutTitle: "De fundadores a creadores.",
        aboutBody: [
          "Empezamos del otro lado de la mesa — fundando startups, construyendo productos, fallando y aprendiendo lo que de verdad cuesta sacar algo a la calle. Ese camino nos enseñó una cosa: el progreso sale de iterar, no de la ilusión.",
          "Hoy usamos esa experiencia para construir con otros. No somos consultores que dejan un PDF. Somos gente que programa, diseña y prueba hasta que las cosas funcionan.",
          "Para nosotros producto es más que código: es entender a los usuarios, la necesidad real detrás de cada problema, y llevar una idea del papel a una solución sólida que anda. No construimos funcionalidades sueltas, construimos productos de punta a punta.",
        ],
      },
      rail: {
        whatWeDo: "Qué hacemos",
        ourWork: "Nuestro trabajo",
        partnerships: "Alianzas",
        howWeWork: "Cómo trabajamos",
        startProject: "Empezar un proyecto",
        aboutStudio: "sobre el estudio",
        onACall: "En llamada",
        backToHome: "Volver al inicio",
      },
      cookies: {
        label: "cookies",
        title: "usamos cookies en este sitio",
        body1:
          "Nuestras cookies y las de nuestros socios ayudan a mejorar tu experiencia y analizar el uso del sitio. Para saber todo sobre las cookies, mirá nuestros ",
        terms: "términos de uso",
        body2: ".",
        manage: "Administrar cookies",
        necessary: "Permitir cookies necesarias",
        all: "Permitir todas las cookies",
        prefNecessary: "Necesarias",
        prefAlwaysOn: "siempre activas",
        prefAnalytics: "Analítica",
        prefMarketing: "Publicidad",
        back: "Volver",
        save: "Guardar preferencias",
      },
    },
    main: {
      nav: {
        links: [
          { href: "#proceso", label: "Proceso" },
          { href: "#garantia", label: "Garantía" },
          { href: "#trabajo", label: "Trabajo" },
          { href: "#contacto", label: "Contacto" },
        ],
        cta: "Empezar",
        toggleAria: "Cambiar idioma",
      },
      hero: {
        prompt: "▸ CONSULTA > ",
        promptValue: "./describir-90th-garage",
        weBuild: "CONSTRUIMOS",
        scramble: [
          "COSAS QUE FUNCIONAN DE VERDAD.",
          "WEBS QUE GANAN LA SEGUNDA VISITA.",
          "PRODUCTOS QUE LOS FUNDADORES USAN.",
          "EL EQUIPO DE DESARROLLO QUE TU AGENCIA NO TIENE.",
          "COSAS QUE FUNCIONAN DE VERDAD.",
        ],
        sub: "14 días. Tecnología a medida. Diseño que distingue.",
        cta1: "Quiero mi web",
        cta2: "Cómo trabajamos",
        stats: [
          "40+ proyectos",
          "Entrega en 14 días",
          "60% garantizado",
          "Framer · Next.js · A medida",
        ],
      },
      offer: {
        indexLabel: "// 01 — LA OFERTA",
        title1: "Una web de primera.",
        title2: "En 14 días.",
        title3: "Sin vueltas.",
        body:
          "Precio fijo. Plazos definidos. Diseño a medida. Sin presupuestos eternos, sin revisiones infinitas. Primero te entendemos, después construimos exactamente lo que tu empresa necesita para diferenciarse.",
        features: [
          "Análisis estratégico profundo",
          "Diseño a medida que te distingue",
          "Tecnología elegida para tu proyecto",
          "Framer, Next.js o código a medida",
          "Publicación y entrega completa",
          "Garantía activa durante todo el proceso",
        ],
      },
      process: {
        indexLabel: "// 02 — CÓMO TRABAJAMOS",
        title1: "Entendemos.",
        title2: "Diseñamos.",
        title3: "Lanzamos.",
        body:
          "No arrancamos en Figma. Arrancamos entendiéndote. Tu mercado, tu cliente, qué te hace diferente. La estrategia viene antes que los píxeles.",
        deliverableLabel: "Entregable",
        steps: [
          {
            days: "Días 1–2",
            title: "Análisis y estrategia",
            body:
              "Llamada inicial en profundidad. Entendemos tu negocio, tu competencia y tu objetivo real. Definimos posicionamiento, mensaje y referencias visuales.",
            callout:
              "Si en este punto sentís que no somos el equipo indicado, activás la garantía: te devolvemos el 60% sin preguntas.",
            deliverable: "Mapa de estrategia + referencias aprobadas",
          },
          {
            days: "Días 3–5",
            title: "Diseño y tecnología",
            body:
              "Diseño de primera en Figma. Sin plantillas ni IA genérica. Elegimos la tecnología: Framer, Next.js, Webflow o código a medida.",
            callout:
              "Si el enfoque no va para donde querés, la garantía sigue activa.",
            deliverable: "Diseño completo aprobado + arquitectura técnica",
          },
          {
            days: "Días 6–11",
            title: "Construcción y desarrollo",
            body:
              "Implementación con código limpio, adaptable a todos los dispositivos. Formularios, analítica, SEO base y Open Graph.",
            deliverable: "Sitio de prueba para revisión",
          },
          {
            days: "Días 12–14",
            title: "Publicación y entrega",
            body:
              "Ajustes finales y control de calidad completo. Tu sitio en producción con documentación, accesos y un video explicativo.",
            deliverable: "Tu web publicada + todos los accesos",
          },
        ],
      },
      guarantee: {
        filename: "garantia_60.txt",
        signed: "FIRMADA · 2026",
        active: "ACTIVA",
        refundLabel: "[ REEMBOLSO-60 / SIN-PREGUNTAS ]",
        tape: ["SIN VUELTAS", "SIN FORMULARIOS", "SIN DRAMA"],
        title1: "Si no vamos",
        title2: "para donde",
        title3: "vos querés.",
        body:
          "La garantía no empieza cuando terminamos. Empieza desde el día uno. Si en el proceso sentís que el diseño no representa lo que querés — te reembolsamos el 60%. Sin formularios. Sin proceso burocrático. Sin drama.",
        spec: [
          { k: "Activación", v: "Tu llamada · día 1+" },
          { k: "Proceso", v: "Correo · sin formularios" },
          { k: "Plazo", v: "≤ 24 h · LUN–VIE" },
          { k: "Cobertura", v: "Análisis, diseño, desarrollo" },
          { k: "Reembolso", v: "60% · transferencia" },
          { k: "Letra chica", v: "No hay" },
        ],
        note:
          "Esta no es una promesa de marketing. Es una apuesta real porque sabemos lo que hacemos.",
        footL: "// GARANTÍA-90TH · V1.0",
        footR: "CHK · 0x90TH",
      },
      diffs: {
        indexLabel: "// 03 — POR QUÉ NOSOTROS",
        title1: "No todas las webs",
        title2: "son iguales.",
        body: "La mayoría se ven igual porque las hicieron igual. Las nuestras no.",
        itemLabel: "ÍTEM",
        items: [
          {
            title: "Diseño que diferencia",
            body:
              "No usamos plantillas. Diseñamos desde cero para que cuando alguien entre a tu sitio, sepa inmediatamente que está ante algo serio.",
          },
          {
            title: "La tecnología correcta para vos",
            body:
              "No hay un solo camino. Evaluamos tu proyecto y elegimos entre Framer, Next.js, Webflow o código a medida según lo que necesitás.",
          },
          {
            title: "Orientado a convertir",
            body:
              "Una web linda que no convierte es un costo. Cada sección y cada llamado a la acción están pensados para convertir visitantes en contactos reales.",
          },
          {
            title: "Te entendemos antes de diseñar",
            body:
              "Antes de abrir Figma, entendemos tu negocio y qué te hace distinto. La estrategia antes que los píxeles.",
          },
          {
            title: "14 días, en serio",
            body:
              "Sin proyectos eternos. Plazos claros desde el día uno. Sabés exactamente dónde estamos en cada momento.",
          },
          {
            title: "Garantía desde el proceso",
            body:
              "60% de reembolso si durante el proceso no vemos que vamos en la dirección correcta. No al final. Desde adentro.",
          },
        ],
      },
      cases: {
        indexLabel: "// 04 — TRABAJO REAL",
        title1: "Resultados",
        title2: "reales.",
        body: "Algunos proyectos que lanzamos en los últimos meses.",
        navAria: "Navegar trabajos",
        prevAria: "Anterior",
        nextAria: "Siguiente",
        live: "PUBLICADO",
        items: {
          infomanager: { rubro: "SaaS · Tecnología", proyecto: "Infomanager" },
          romar: { rubro: "Grupo empresarial · B2B", proyecto: "Grupo Romar" },
          ghamilton: { rubro: "Inmobiliaria", proyecto: "García Hamilton" },
        },
      },
      finalCTA: {
        slotsTemplate: "{n} lugares disponibles · {month}",
        slotsCount: "2",
        title1: "Estás a 14 días de tener la web que tu empresa",
        title2: "merece.",
        body:
          "Contanos tu proyecto. Lo escuchamos, lo analizamos y en menos de 24 horas te damos un diagnóstico honesto y gratuito. Sin compromiso. Sin venderte nada que no necesitás.",
        cta: "Quiero mi diagnóstico gratis",
        mailSubject: "Pedido de diagnóstico gratis — 90th",
        contactLabel: "Contacto",
        foot1: "Respondemos en menos de 24 horas",
        foot2: "Diagnóstico 100% gratuito",
      },
      months: [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre",
      ],
      footer: {
        copyright: "© 2026 90th · Diseño + código que convierte",
        tagline: "Rápido. Y bien hecho.",
        brand: "90th garage",
      },
      selectedWork: {
        sinceTag: "desde 2022",
        makingTag: "haciendo cosas geniales",
        index: "/03",
        eyebrow: "Trabajo seleccionado",
        title1: "Entregado,",
        title2: "no maquetado.",
        seeAll: "Ver proyectos",
        viewCase: "ver caso",
        seeMore: "Ver más",
      },
      worksPage: {
        breadcrumb: "/03 — trabajo / raíz",
        command: ".CONSULTA > ./mostrar proyectos destacados",
        title1: "Trabajo real.",
        title2: "Resultados reales.",
        note: "Todos estos proyectos salieron a producción. Pasá el cursor por una fila para verlo.",
        soon: "Caso en camino",
        openCase: "Abrir proyecto",
        /* Copy de cada fila, con la misma clave que el slug en projects.ts */
        items: {
          rubisco: "Sitio web para un laboratorio biotecnológico de ingredientes cosméticos de origen vegetal.",
          blueberries: "Sitio web para un proveedor de ingredientes bioactivos para marcas farmacéuticas, cosméticas y nutracéuticas.",
          "grupo-romar": "Sitio corporativo para un holding industrial.",
          terraflos: "Identidad y sitio para una empresa industrial.",
        } as Record<string, string>,
      },
    },
  },
} as const;


// Widen text literals while preserving required keys. Translated headlines
// may use different word counts and line breaks, so arrays stay flexible.
export type TranslationShape<T> = T extends string ? string
  : T extends readonly (infer Item)[] ? readonly TranslationShape<Item>[]
  : { [K in keyof T]: TranslationShape<T[K]> };
export type Dict = TranslationShape<(typeof dict)['EN']>;
export const dictionaries: Record<Lang, Dict> = dict;

export function projectTag(tag: string, lang: Lang): string {
  const tags = dictionaries[lang].common.tags;
  return Object.hasOwn(tags, tag) ? tags[tag as keyof typeof tags] : tag;
}
