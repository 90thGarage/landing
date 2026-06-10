"use client";

import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Lang = "EN" | "ES";

const dict = {
  EN: {
    hero: {
      breadcrumb: "/01 — studio / root",
      command: ".PROMPT > ./describe 90th garage",
      assumption: "ALL ASSUMPTIONS CHALLENGED",
      location: "EST. 2022 · TUCUMÁN ARG / REMOTE",
      sessionRecorded: "session recorded",
      nav14days: "14 days.",
      navCustomStack: "custom stack.",
      navTagline: "the dev team your agency doesn't have",
      navDesign: "Design that stands out",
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
      title1: "ACERCA DE",
      title2: "ESTA PC",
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
        headlineA: "Three tracks,",
        headlineB: "One team.",
        cta: "Let's get started",
        items: [
          {
            tag: "live / web",
            title: "Web development",
            desc: "Marketing sites, e-commerce, landing pages, migrations. From scratch or rescuing a Webflow that aged badly. Performance-budgeted, accessible, on-brand.",
            price: "From USD 1,000",
            meta: "Weekly Code / framer",
          },
          {
            tag: "live / product",
            title: "Product design\n+ engineering",
            desc: "Lovable MVPs and v2s. We pair design and engineering in tight loops — Friday demos to real users, Monday we kill what didn't earn its place.",
            price: "From USD 8,000 / MO",
            meta: "Weekly ships",
          },
          {
            tag: "live / partnership",
            title: "Agency partnerships",
            desc: "The dev team your agency doesn't have. We embed white-label for 8+ weeks, ship the engineering your strategists promised, and disappear when you don't need us.",
            price: "From USD 6,000 / MO",
            meta: "Embed for 8+ weeks",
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
        button: "GET MY FREE DIAGNOSIS",
      },
      footer: {
        slotsAvailable: "slots available",
        socials: "socials",
        elsewhere: "everywhere else",
        reply: "less than 24 hour reply",
        guaranteed: "Guaranteed",
        cookiePolicy: "cookie policy",
        rights1: "property of 90th garage.",
        rights2: "All rights reserved.",
        madeBy1: "made by",
        madeBy2: "90th garage",
      },
      rail: {
        whatWeDo: "What we do",
        ourWork: "Our work",
        partnerships: "Partnerships",
        howWeWork: "How we work",
        startProject: "Start a project",
        aboutStudio: "about the studio",
        onACall: "On a call",
        backToTop: "Back to top",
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
    },
  },
  ES: {
    hero: {
      breadcrumb: "/01 — estudio / raíz",
      command: ".PROMPT > ./describe 90th garage",
      assumption: "TODA SUPOSICIÓN CUESTIONADA",
      location: "DESDE 2022 · TUCUMÁN ARG / REMOTO",
      sessionRecorded: "sesión grabada",
      nav14days: "14 días.",
      navCustomStack: "stack a medida.",
      navTagline: "el equipo de dev que tu agencia no tiene",
      navDesign: "Diseño que distingue",
      scrollDown: "Scroll",
      pressSpace: "apretá space",
      cta1: "Quiero mi website",
      cta2: "Cómo trabajamos",
    },
    manifesto: {
      phrase:
        "SIN RUIDO. · SIN PALABRERÍO. · SIN PMs REENVIANDO MAILS. · SIN TEMPLATES. · SIN HANDOFFS. · DIRECTO AL PRODUCTO. ·",
      indexLabel: "/02 — MANIFIESTO",
    },
    services: {
      indexLabel: "/03 — QUÉ HACEMOS",
      title1: "TRES CAMINOS.",
      title2: "UN EQUIPO.",
      subtitle: "Elegí la forma del trabajo.\nEl mismo equipo detrás de todo.",
      statusStable: "ESTADO: ESTABLE",
      statusGlitch: "ESTADO: GLITCH",
      web: {
        title1: "DESARROLLO",
        title2: "WEB.",
        copy: "Sitios institucionales, e-commerce, landings, migraciones. Desde cero o rescatando un Webflow que envejeció mal. Con presupuesto de performance, accesibles, on-brand.",
        pricing: "DESDE USD 1.000",
        kindNote: "CÓDIGO O FRAMER",
        cta: "→ VER SERVICIOS WEB",
      },
      product: {
        title1: "PRODUCTO",
        title2: "DISEÑO + ENG.",
        copy: "MVPs y v2s que la gente quiere usar. Diseño e ingeniería en loops cortos — demos viernes con usuarios reales, lunes matamos lo que no se ganó su lugar.",
        pricing: "DESDE USD 8.000 / MES",
        kindNote: "ENVÍOS SEMANALES",
        cta: "→ VER SERVICIOS DE PRODUCTO",
      },
      partnership: {
        title1: "PARTNERSHIP",
        title2: "DE AGENCIA.",
        copy: "El equipo de dev que tu agencia no tiene. Nos embebemos white-label por 8+ semanas, entregamos la ingeniería que tus estrategas prometieron, y desaparecemos cuando no nos necesitás más.",
        pricing: "DESDE USD 6.000 / MES",
        kindNote: "EMBED POR 8+ SEMANAS",
        cta: "→ VER PARTNERSHIP",
      },
    },
    work: {
      indexLabel: "/04 — TRABAJOS SELECCIONADOS",
      title: "ENVIADO, NO SLIDESHIPPEADO.",
      years: "(2024 — 2026)",
      seeAll: "VER LOS 28 PROYECTOS →",
      openCase: "ABRIR CASO →",
      items: {
        infomanager: { title: "Infomanager.", kind: "SaaS / Tech" },
        romar: { title: "Grupo Romar.", kind: "Holding / B2B" },
        ghamilton: { title: "García Hamilton.", kind: "Inmobiliaria" },
      },
    },
    trusted: {
      indexLabel: "/05 — CONFÍAN EN NOSOTROS",
      title: "ESTA BUENA GENTE.",
      note: "2 AGENCIAS PARTNERS · 26+ FUNDADORES",
    },
    process: {
      indexLabel: "/06 — PROCESO / UN LOOP",
      title1: "CUATRO VERBOS",
      title2: "CADA SEMANA.",
      subtitle: "Descubrir. Construir. Enviar. Aprender.\nDespués loop. Sin excepciones.",
      topRight: "DESCUBRIR. CONSTRUIR. ENVIAR. APRENDER.",
      loopNote: "DESPUÉS LOOP. SIN EXCEPCIONES.",
      think: {
        word: "PENSAR",
        copy: "El equipo de desarrollo que tu agencia no tiene. Nos integramos white-label por 8+ semanas, enviamos la ingeniería que tus estrategas prometieron, y desaparecemos cuando ya no nos necesitás.",
      },
      build: {
        word: "CONSTRUIR",
        copy: "Diseño + ingeniería en pareja. Código real, datos reales. Cero prototipos descartables.",
      },
      test: {
        word: "PROBAR",
        copy: "Demos los viernes con usuarios reales. La sesión es la spec. Mirá, no preguntes.",
      },
      ship: {
        word: "ENVIAR",
        copy: "Lunes: matamos lo que no se ganó su lugar. Después loop.",
      },
    },
    cta: {
      indexLabel: "/07 — EMPEZAR",
      responseTime: "RESPONDEMOS EN ≤ 24H · LUN–VIE / TUCUMÁN UTC-3",
      title1: "TENÉS ALGO",
      title2: "PARA ",
      title3: "CONSTRUIR?",
      copy: "Contanos en dos líneas: ¿cómo se vería el éxito en 4 semanas? Respondemos en 24 horas con un slot del viernes — no un sales deck.",
      btn: "→ EMPEZAR UN PROYECTO",
      mailSubject: "Nueva consulta de proyecto — 90th",
      email: "EMAIL",
      calendar: "CALENDARIO",
      calendarValue: "slot de 30 min",
      signal: "SIGNAL",
      signalValue: "a pedido — pedinos por mail",
    },
    footer: {
      currently: "AHORA",
      currentlyNote: "actualizado en vivo",
      currentlyItems: [
        "→ CONSTRUYENDO <b>SYNTHETIC NIGHT v2</b> PARA <b>NORTH·LABS</b>",
        "→ TOMANDO <b>2 PROYECTOS MÁS</b> PARA Q3 / 2026",
        "→ DESDE <b>TUCUMÁN, ARG</b> — REMOTE-FIRST, TODOS LOS HUSOS",
        "→ BUSCAMOS <b>1 PRODUCT ENGINEER</b> · SR · GO/RUST + REACT",
      ],
      studio: "ESTUDIO",
      studioCopy: "Propiedad de 90th Garage / todas las acciones registradas.",
      copyright: "© 2026 toda suposición cuestionada.",
      site: "SITIO",
      siteItems: ["Estudio", "Trabajos", "Servicios", "Partnership", "Journal"],
      contact: "CONTACTO",
      elsewhere: "EN OTROS LADOS",
      builtBy: "HECHO POR 90th / 2026",
    },
    sidebar: {
      work: "TRABAJOS",
      services: "SERVICIOS",
      partnership: "PARTNERSHIP",
      contact: "CONTACTO",
      startProject: "EMPEZAR UN PROYECTO",
      status: [
        "ENVIANDO",
        "ARREGLANDO BUGS",
        "CAFÉ",
        "EN UNA REVIEW",
        "ESCRIBIENDO SPECS",
        "PAIR-CODING",
        "EN UNA CALL",
        "DEPLOYANDO",
      ],
    },
    about: {
      filename: "acerca_de_este_sitio.txt",
      title1: "ACERCA DE",
      title2: "ESTA PC",
      rows: [
        ["HOST", "90th.tech"],
        ["VERSIÓN", "4.0 (codename: VINTAGE)"],
        ["BUILD", "2026.05.01 / nightly"],
        ["STACK", "next · react · cloudflare"],
        ["FUENTES", "finlandica · geist mono"],
        ["SONIDO", "web audio / synth 8-bit"],
        ["UPTIME", "4 años y contando"],
        ["INGENIERO", "90th Garage"],
        ["LICENCIA", "toda suposición cuestionada"],
      ],
      blurb:
        "este sitio se hizo a mano. sin templates. sin page builders. cada pixel se gana su lugar.",
      escHint: "apretá [ESC] para cerrar.",
    },
    landing: {
      processEyebrow: "proceso",
      services: {
        eyebrow: "Qué hacemos",
        headlineA: "Tres tracks,",
        headlineB: "Un equipo.",
        cta: "Empecemos",
        items: [
          {
            tag: "live / web",
            title: "Desarrollo web",
            desc: "Sitios de marketing, e-commerce, landings, migraciones. Desde cero o rescatando un Webflow que envejeció mal. Performance medida, accesible, fiel a tu marca.",
            price: "Desde USD 1,000",
            meta: "Weekly Code / framer",
          },
          {
            tag: "live / product",
            title: "Diseño de producto\n+ ingeniería",
            desc: "MVPs y v2s que enamoran. Diseño e ingeniería en loops cortos — demos los viernes con usuarios reales, los lunes matamos lo que no se ganó su lugar.",
            price: "Desde USD 8,000 / MES",
            meta: "Envíos semanales",
          },
          {
            tag: "live / partnership",
            title: "Partnerships con agencias",
            desc: "El equipo de desarrollo que tu agencia no tiene. Nos integramos white-label por 8+ semanas, enviamos la ingeniería que tus estrategas prometieron, y desaparecemos cuando ya no nos necesitás.",
            price: "Desde USD 6,000 / MES",
            meta: "Integrados 8+ semanas",
          },
        ],
      },
      trusted: {
        eyebrow: "confían en nosotros",
        headlineA: "confían en",
        headlineB: "esta buena gente",
        desc: "El equipo de desarrollo que tu agencia no tiene. Nos integramos white-label por 8+ semanas, enviamos la ingeniería que tus estrategas prometieron, y desaparecemos cuando ya no nos necesitás.",
        pill: "Construido con estos humanos",
      },
      cta: {
        eyebrow: "empezar",
        // headline laid out as lines; "{img}" marks the accent image slot
        headlineLines: [["ALGO", "{img}", "PARA"], ["CONSTRUIR?"]],
        button: "QUIERO MI DIAGNÓSTICO GRATIS",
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
      rail: {
        whatWeDo: "Qué hacemos",
        ourWork: "Nuestro trabajo",
        partnerships: "Partnerships",
        howWeWork: "Cómo trabajamos",
        startProject: "Empezar un proyecto",
        aboutStudio: "sobre el estudio",
        onACall: "En llamada",
        backToTop: "Volver arriba",
      },
      cookies: {
        label: "cookies",
        title: "usamos cookies en este sitio",
        body1:
          "Nuestras cookies y las de nuestros partners ayudan a mejorar tu experiencia y analizar el uso del sitio. Para saber todo sobre las cookies, mirá nuestros ",
        terms: "términos de uso",
        body2: ".",
        manage: "Administrar cookies",
        necessary: "Permitir cookies necesarias",
        all: "Permitir todas las cookies",
        prefNecessary: "Necesarias",
        prefAlwaysOn: "siempre activas",
        prefAnalytics: "Analítica",
        prefMarketing: "Marketing",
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
        prompt: "▸ PROMPT > ",
        promptValue: "./describe-90th-garage",
        weBuild: "CONSTRUIMOS",
        scramble: [
          "COSAS QUE FUNCIONAN DE VERDAD.",
          "WEBS QUE GANAN LA SEGUNDA VISITA.",
          "PRODUCTOS QUE LOS FUNDADORES USAN.",
          "EL EQUIPO DE DEV QUE TU AGENCIA NO TIENE.",
          "COSAS QUE FUNCIONAN DE VERDAD.",
        ],
        sub: "14 días. Stack a medida. Diseño que distingue.",
        cta1: "Quiero mi website",
        cta2: "Cómo trabajamos",
        stats: [
          "40+ proyectos",
          "14 días entrega",
          "60% garantizado",
          "Framer · Next.js · Custom",
        ],
      },
      offer: {
        indexLabel: "// 01 — LA OFERTA",
        title1: "Una web de primera.",
        title2: "En 14 días.",
        title3: "Sin vueltas.",
        body:
          "Precio fijo. Timeline fijo. Diseño custom. Sin presupuestos eternos, sin revisiones infinitas. Primero te entendemos, después construimos exactamente lo que tu empresa necesita para diferenciarse.",
        features: [
          "Briefing estratégico profundo",
          "Diseño custom que te distingue",
          "Stack elegido para tu proyecto",
          "Framer, Next.js o custom code",
          "Deploy y handoff completo",
          "Garantía activa durante todo el proceso",
        ],
      },
      process: {
        indexLabel: "// 02 — CÓMO TRABAJAMOS",
        title1: "Entendemos.",
        title2: "Diseñamos.",
        title3: "Lanzamos.",
        body:
          "No arrancamos en Figma. Arrancamos entendiéndote. Tu mercado, tu cliente, qué te hace diferente. La estrategia viene antes que los pixels.",
        deliverableLabel: "Entregable",
        steps: [
          {
            days: "Días 1–2",
            title: "Brief & Estrategia",
            body:
              "Llamada de kickoff profunda. Entendemos tu negocio, tu competencia y tu objetivo real. Definimos posicionamiento, mensaje y referencias visuales.",
            callout:
              "Si en este punto sentís que no hacemos fit, activás la garantía: te devolvemos el 60% sin preguntas.",
            deliverable: "Mapa de estrategia + referencias aprobadas",
          },
          {
            days: "Días 3–5",
            title: "Diseño & Stack",
            body:
              "Diseño de primera en Figma. No templates. No AI genérico. Elegimos el stack: Framer, Next.js, Webflow o custom code.",
            callout:
              "Si el approach no va para donde querés, la garantía sigue activa.",
            deliverable: "Diseño completo aprobado + arquitectura técnica",
          },
          {
            days: "Días 6–11",
            title: "Build & Desarrollo",
            body:
              "Implementación con código limpio, responsive en todos los dispositivos. Formularios, analytics, SEO base y Open Graph.",
            deliverable: "Sitio en staging para revisión",
          },
          {
            days: "Días 12–14",
            title: "Deploy & Handoff",
            body:
              "Ajustes finales, QA completo. Tu sitio en producción con documentación, accesos y video walkthrough.",
            deliverable: "Tu web live + todos los accesos",
          },
        ],
      },
      guarantee: {
        filename: "policy_60.txt",
        signed: "SIGNED · 2026",
        active: "ACTIVE",
        refundLabel: "[ REFUND-60 / NO-QUESTIONS ]",
        tape: ["NO B.S.", "NO FORMS", "NO DRAMA"],
        title1: "Si no vamos",
        title2: "para donde",
        title3: "vos querés.",
        body:
          "La garantía no empieza cuando terminamos. Empieza desde el día uno. Si en el proceso sentís que el diseño no representa lo que querés — te reembolsamos el 60%. Sin formularios. Sin proceso burocrático. Sin drama.",
        spec: [
          { k: "Trigger", v: "Tu llamada · día 1+" },
          { k: "Proceso", v: "Email · sin formularios" },
          { k: "Timing", v: "≤ 24 h · MON–FRI" },
          { k: "Cobertura", v: "Brief, diseño, build" },
          { k: "Reembolso", v: "60% · transferencia" },
          { k: "Letra chica", v: "No hay" },
        ],
        note:
          "Esta no es una promesa de marketing. Es una apuesta real porque sabemos lo que hacemos.",
        footL: "// 90TH-WARRANTY · V1.0",
        footR: "CHK · 0x90TH",
      },
      diffs: {
        indexLabel: "// 03 — POR QUÉ NOSOTROS",
        title1: "No todas las webs",
        title2: "son iguales.",
        body: "La mayoría se ven igual porque las hicieron igual. Las nuestras no.",
        itemLabel: "ITEM",
        items: [
          {
            title: "Diseño que diferencia",
            body:
              "No usamos templates. Diseñamos desde cero para que cuando alguien entre a tu sitio, sepa inmediatamente que está ante algo serio.",
          },
          {
            title: "El stack correcto para vos",
            body:
              "No hay un solo camino. Evaluamos tu proyecto y elegimos entre Framer, Next.js, Webflow o custom code según lo que necesitás.",
          },
          {
            title: "Orientado a convertir",
            body:
              "Una web linda que no convierte es un costo. Cada sección y cada CTA está pensado para convertir visitantes en leads reales.",
          },
          {
            title: "Te entendemos antes de diseñar",
            body:
              "Antes de abrir Figma, entendemos tu negocio y qué te hace distinto. La estrategia antes que los pixels.",
          },
          {
            title: "14 días, en serio",
            body:
              "Sin proyectos eternos. Timeline claro desde el día uno. Sabés exactamente dónde estamos en cada momento.",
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
        live: "LIVE",
        items: {
          infomanager: { rubro: "SaaS · Tech", proyecto: "Infomanager" },
          romar: { rubro: "Holding · B2B", proyecto: "Grupo Romar" },
          ghamilton: { rubro: "Inmobiliaria", proyecto: "García Hamilton" },
        },
      },
      finalCTA: {
        slotsTemplate: "{n} slots disponibles · {month}",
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
    },
  },
} as const;

export type Dict = (typeof dict)["EN"];

type LangCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
  /**
   * Bumps every time the user explicitly toggles language. Subscribers can
   * trigger transition effects (e.g. character scrambling) on change.
   * Stays at 0 across SSR / initial-mount localStorage hydration so the page
   * does not glitch on load.
   */
  langTick: number;
};

const LangContext = createContext<LangCtx | null>(null);

export function LangProvider({
  children,
  defaultLang = "EN",
  storageKey = "lang",
}: {
  children: ReactNode;
  defaultLang?: Lang;
  storageKey?: string;
}) {
  const [lang, setLangState] = useState<Lang>(defaultLang);
  const [langTick, setLangTick] = useState(0);

  useEffect(() => {
    const stored =
      typeof window !== "undefined"
        ? (localStorage.getItem(storageKey) as Lang | null)
        : null;
    if (stored && stored !== defaultLang && (stored === "EN" || stored === "ES")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLangState(stored);
    }
  }, [defaultLang, storageKey]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang === "ES" ? "es" : "en";
    }
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState((prev) => {
      if (prev !== l) setLangTick((x) => x + 1);
      return l;
    });
    if (typeof window !== "undefined") localStorage.setItem(storageKey, l);
  };

  const value = useMemo(
    () => ({ lang, setLang, t: dict[lang] as Dict, langTick }),
    [lang, langTick],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LangProvider");
  return ctx;
}

export function useT() {
  return useLang().t;
}
