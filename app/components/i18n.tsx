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
      indexLabel: "/01 — STUDIO / ROOT",
      recorded: "SESSION RECORDED · ALL ASSUMPTIONS CHALLENGED",
      location: "EST. 2022 · TUCUMÁN ARG / REMOTE",
      prompt: "▸ PROMPT > ",
      promptValue: "./describe-90th-garage",
      weBuild: "WE BUILD",
      scramble: [
        "COOL S#!T THAT ACTUALLY WORKS.",
        "WEBSITES THAT EARN THE SECOND VISIT.",
        "PRODUCTS FOUNDERS ACTUALLY USE.",
        "THE DEV TEAM YOUR AGENCY DOESN'T HAVE.",
        "COOL S#!T THAT ACTUALLY WORKS.",
      ],
      cat1: "WEBSITES",
      cat2: "PRODUCTS",
      cat3: "PARTNERSHIPS",
      tagline: "— STRAIGHT TO PRODUCT.",
      cta1: "BOOK A 30-MIN CALL",
      cta2: "SEE THE WORK",
      scroll: "↓ SCROLL / OR PRESS [SPACE]",
      version: "90TH.TECH / VERSION 4.0",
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
        northlabs: { title: "Synthetic Night", kind: "B2B internal tools" },
        comma: { title: "Lovable MVP, week one.", kind: "Consumer / mobile" },
        stage3: { title: "All actions recorded.", kind: "Fintech / dashboards" },
        parallax: { title: "Property of 90th.", kind: "Marketplace / web" },
        kettle: { title: "Boil it down.", kind: "AI / B2B SaaS" },
        aurora: { title: "Earn the second visit.", kind: "Marketing / Webflow" },
      },
    },
    trusted: {
      indexLabel: "/05 — TRUSTED BY",
      title: "THESE GOOD PEOPLE.",
      note: "2 AGENCY PARTNERS · 26+ FOUNDERS",
    },
    process: {
      indexLabel: "/06 — PROCESS / ONE LOOP",
      title1: "FOUR VERBS.",
      title2: "EVERY WEEK.",
      subtitle: "Discover. Build. Ship. Learn.\nThen loop. No exceptions.",
      think: {
        word: "THINK",
        copy: "Strip the brief to a kernel. Write the riskiest assumption first.",
      },
      build: {
        word: "BUILD",
        copy: "Pair design + eng. Real code, real data. No throwaway prototypes.",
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
  },
  ES: {
    hero: {
      indexLabel: "/01 — ESTUDIO / RAÍZ",
      recorded: "SESIÓN GRABADA · TODA SUPOSICIÓN CUESTIONADA",
      location: "DESDE 2022 · TUCUMÁN ARG / REMOTO",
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
      cat1: "WEBS",
      cat2: "PRODUCTOS",
      cat3: "PARTNERSHIPS",
      tagline: "— DIRECTO AL PRODUCTO.",
      cta1: "AGENDÁ UNA CALL DE 30 MIN",
      cta2: "VER EL TRABAJO",
      scroll: "↓ SCROLL / O APRETÁ [SPACE]",
      version: "90TH.TECH / VERSIÓN 4.0",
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
        northlabs: { title: "Synthetic Night", kind: "Tools internos B2B" },
        comma: { title: "MVP que enamoró, semana uno.", kind: "Consumer / mobile" },
        stage3: { title: "Todas las acciones registradas.", kind: "Fintech / dashboards" },
        parallax: { title: "Propiedad de 90th.", kind: "Marketplace / web" },
        kettle: { title: "Reducilo al hueso.", kind: "IA / B2B SaaS" },
        aurora: { title: "Ganate la segunda visita.", kind: "Marketing / Webflow" },
      },
    },
    trusted: {
      indexLabel: "/05 — CONFÍAN EN NOSOTROS",
      title: "ESTA BUENA GENTE.",
      note: "2 AGENCIAS PARTNERS · 26+ FUNDADORES",
    },
    process: {
      indexLabel: "/06 — PROCESO / UN LOOP",
      title1: "CUATRO VERBOS.",
      title2: "CADA SEMANA.",
      subtitle: "Descubrir. Construir. Enviar. Aprender.\nDespués loop. Sin excepciones.",
      think: {
        word: "PENSAR",
        copy: "Reducir el brief a su núcleo. Escribir primero la suposición más riesgosa.",
      },
      build: {
        word: "CONSTRUIR",
        copy: "Diseño + eng en pareja. Código real, datos reales. Cero prototipos descartables.",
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

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("EN");
  const [langTick, setLangTick] = useState(0);

  useEffect(() => {
    // Default is EN. Only switch if the user explicitly chose ES before.
    const stored =
      typeof window !== "undefined"
        ? (localStorage.getItem("lang") as Lang | null)
        : null;
    if (stored === "ES") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLangState("ES");
    }
  }, []);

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
    if (typeof window !== "undefined") localStorage.setItem("lang", l);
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
