import type { Lang } from './i18n';
import type { CTASectionConfig, HeroSectionConfig, ServiceOverviewConfig, ProjectsConfig, ServiceWorkflowConfig, WhyUsConfig } from './Main';

interface ServicePageCopy {
  hero: HeroSectionConfig;
  cta: CTASectionConfig;
  services: ServiceOverviewConfig;
  workflow: ServiceWorkflowConfig;
  whyUs: WhyUsConfig;
  projects: ProjectsConfig;
}

const WEB_ES_HERO: HeroSectionConfig = {
  breadcrumb: "/02 — SERVICIOS / WEB",
  titleLines: ["UNA WEB", "A LA ALTURA", "DE LO QUE HACÉS."],
  offerLabel: "LA PROPUESTA",
  offerParagraphs: [
    "Diseño y desarrollo web a medida para empresas que crecieron, cambiaron o dejaron atrás su sitio actual.",
    "Ordenamos el mensaje, definimos la experiencia y construimos una web lista para salir.",
  ],
  offerButtonLabel: "HABLEMOS DE TU WEB →",
  offerButtonHref: "mailto:hello@90th.tech?subject=Proyecto%20web",
};

const WEB_ES_CTA: CTASectionConfig = {
  tag: "HABLEMOS",
  headlineLines: [
    { text: "ESTÁS A UN CLIC" },
    { text: "DE TENER LA WEB" },
    { text: "QUE TU EMPRESA" },
    { text: "MERECE.", highlighted: true },
  ],
  buttonLabel: "QUIERO MI WEB",
  buttonHref: "mailto:hello@90th.tech?subject=Proyecto%20web",
};

const WEB_ES_SERVICES: ServiceOverviewConfig = {
  titleLines: ["CLARA.", "PROPIA.", "LISTA PARA CRECER."],
  description:
    "Tu web tiene que explicar lo que hacés, sostener el nivel de tu marca y convertir interés en acción. Nos ocupamos de que esas tres cosas pasen juntas.",
  items: [
    { number: "01", text: "Un mensaje que se entiende rápido." },
    { number: "02", text: "Una dirección visual que se siente propia." },
    { number: "03", text: "Diseño web adaptable a cada pantalla." },
    { number: "04", text: "La tecnología que mejor encaja con tu proyecto." },
    { number: "05", text: "SEO técnico, velocidad y accesibilidad." },
    { number: "06", text: "Una web publicada y simple de mantener." },
  ],
};

const WEB_ES_WORKFLOW: ServiceWorkflowConfig = {
  steps: [
    {
      number: "01",
      eyebrow: "DIRECCIÓN",
      title: "ENTENDER Y ORDENAR",
      description:
        "Antes de diseñar, entendemos tu negocio, tu audiencia y qué tiene que lograr la web. Definimos la estructura, la jerarquía y la dirección del contenido.",
      deliverableLabel: "ENTREGAMOS",
      deliverable: "ESTRUCTURA + DIRECCIÓN",
    },
    {
      number: "02",
      eyebrow: "DISEÑO",
      title: "DISEÑO CON IDENTIDAD",
      description:
        "Convertimos esa dirección en un sistema visual propio y adaptable. Ves la experiencia completa antes de pasar a desarrollo.",
      deliverableLabel: "ENTREGAMOS",
      deliverable: "DISEÑO WEB ADAPTABLE",
    },
    {
      number: "03",
      eyebrow: "DESARROLLO",
      title: "CONSTRUIR Y AJUSTAR",
      description:
        "Desarrollamos la experiencia en Framer, Next.js o la tecnología que mejor encaje. Ajustamos interacciones y comportamiento sobre el sitio real.",
      deliverableLabel: "ENTREGAMOS",
      deliverable: "SITIO FUNCIONAL",
    },
    {
      number: "04",
      eyebrow: "LANZAMIENTO",
      title: "PUBLICACIÓN Y ENTREGA",
      description:
        "Probamos la adaptación a pantallas, la velocidad, el SEO técnico y los formularios. Publicamos la web y te entregamos los accesos y la documentación necesaria.",
      deliverableLabel: "ENTREGAMOS",
      deliverable: "SITIO PUBLICADO + ACCESOS",
    },
  ],
  footer: {
    leftLabel: "RÁPIDO. Y BIEN HECHO.",
    rightLabel: "90TH GARAGE",
    decorativeAsset: "/Decorative%20Vector.svg",
  },
};

const WEB_ES_WHY_US: WhyUsConfig = {
  tag: { index: "/03 —", label: "por qué nosotros" },
  heading: { index: "/04", label: "confían en nosotros" },
  titleLines: [
    { text: "TU NEGOCIO CAMBIÓ." },
    { text: "TU WEB NO.", highlighted: true },
  ],
  description:
    "Una nueva web tiene sentido cuando la que tenés dejó de representar, explicar o acompañar al negocio en el que te convertiste.",
  cards: [
    {
      number: "01",
      icon: "target",
      title: "CRECISTE, PERO NO SE NOTA",
      description: "Tu empresa avanzó. La web sigue contando una versión vieja.",
    },
    {
      number: "02",
      icon: "bolt",
      title: "CAMBIASTE DE POSICIONAMIENTO",
      description:
        "La oferta cambió, pero el mensaje todavía genera confusión.",
    },
    {
      number: "03",
      icon: "viewfinder",
      title: "LA WEB SE VE GENÉRICA",
      description: "Podría pertenecerle a cualquier empresa de tu categoría.",
    },
    {
      number: "04",
      icon: "speech",
      title: "NO CONVIERTE INTERÉS EN ACCIÓN",
      description:
        "Hay visitas, pero no queda claro qué debería hacer la persona después.",
    },
    {
      number: "05",
      icon: "clock",
      title: "ES LENTA O DIFÍCIL DE MANTENER",
      description:
        "Cada cambio depende de alguien o termina rompiendo otra cosa.",
    },
    {
      number: "06",
      icon: "shield",
      title: "TENÉS ALGO NUEVO QUE LANZAR",
      description:
        "Necesitás una página o un sitio que haga visible su valor desde el primer día.",
    },
  ],
};

const WEB_ES_PROJECTS: ProjectsConfig = {
  tag: { index: "/04", label: "trabajo real" },
  titleParts: [{ text: "Resultados " }, { text: "reales", highlighted: true }],
  description: "Algunos proyectos que publicamos en los últimos meses.",
  buttonLabel: "ver más",
  buttonHref: "/proyectos",
  cards: [
    {
      name: "Terraflos",
      image: "/projects/terraflos.jpg",
      href: "/proyectos/terraflos",
      tags: ["b2b", "industrial"],
    },
    {
      name: "Infomanager",
      image: "/projects/infomanager.jpg",
      href: "/proyectos/infomanager",
      tags: ["saas", "tech"],
    },
    {
      name: "Grupo Romar",
      image: "/projects/romar.jpg",
      href: "/proyectos/grupo-romar",
      tags: ["holding", "b2b"],
    },
  ],
};

const WEB_EN_HERO: HeroSectionConfig = {
  breadcrumb: "/02 — SERVICES / WEBSITE",
  titleLines: ["A WEBSITE", "THAT MATCHES", "WHAT YOU DO."],
  offerLabel: "THE OFFER",
  offerParagraphs: [
    "Custom web design and development for companies that have grown, changed or outgrown their current site.",
    "We clarify your message, shape the experience and build a website ready to launch.",
  ],
  offerButtonLabel: "LET’S TALK ABOUT YOUR WEBSITE →",
  offerButtonHref: "mailto:hello@90th.tech?subject=Website%20project",
};

const WEB_EN_CTA: CTASectionConfig = {
  tag: "GET IN TOUCH",
  headlineLines: [
    { text: "YOU’RE ONE CLICK AWAY" },
    { text: "FROM THE WEBSITE" },
    { text: "YOUR COMPANY" },
    { text: "DESERVES.", highlighted: true },
  ],
  buttonLabel: "I WANT MY WEBSITE",
  buttonHref: "mailto:hello@90th.tech?subject=Website%20project",
};

const WEB_EN_SERVICES: ServiceOverviewConfig = {
  titleLines: ["CLEAR.", "DISTINCTIVE.", "READY TO GROW."],
  description:
    "Your website should explain what you do, live up to your brand and turn interest into action. We make all three happen together.",
  items: [
    { number: "01", text: "A message people understand at a glance." },
    { number: "02", text: "A visual direction that feels like you." },
    { number: "03", text: "Web design that adapts to every screen." },
    { number: "04", text: "The right technology for your project." },
    { number: "05", text: "Technical SEO, speed and accessibility." },
    { number: "06", text: "A live website that’s easy to maintain." },
  ],
};

const WEB_EN_WORKFLOW: ServiceWorkflowConfig = {
  steps: [
    {
      number: "01",
      eyebrow: "DIRECTION",
      title: "UNDERSTAND & ORGANIZE",
      description:
        "Before designing, we understand your business, your audience and what your website needs to achieve. We define its structure, hierarchy and content direction.",
      deliverableLabel: "DELIVERABLE",
      deliverable: "STRUCTURE + DIRECTION",
    },
    {
      number: "02",
      eyebrow: "DESIGN",
      title: "DESIGN WITH IDENTITY",
      description:
        "We turn that direction into a distinctive, responsive visual system. You see the complete experience before development begins.",
      deliverableLabel: "DELIVERABLE",
      deliverable: "RESPONSIVE WEB DESIGN",
    },
    {
      number: "03",
      eyebrow: "DEVELOPMENT",
      title: "BUILD & REFINE",
      description:
        "We build the experience in Framer, Next.js or the technology that fits best. We refine interactions and behavior on the actual site.",
      deliverableLabel: "DELIVERABLE",
      deliverable: "WORKING WEBSITE",
    },
    {
      number: "04",
      eyebrow: "LAUNCH",
      title: "LAUNCH & HANDOVER",
      description:
        "We test responsiveness, speed, technical SEO and forms. We launch your website and hand over access and the documentation you need.",
      deliverableLabel: "DELIVERABLE",
      deliverable: "LIVE WEBSITE + ACCESS",
    },
  ],
  footer: {
    leftLabel: "FAST. AND DONE PROPERLY.",
    rightLabel: "90TH GARAGE",
    decorativeAsset: "/Decorative%20Vector.svg",
  },
};

const WEB_EN_WHY_US: WhyUsConfig = {
  tag: { index: "/03 —", label: "why us" },
  heading: { index: "/04", label: "trusted by" },
  titleLines: [
    { text: "YOUR BUSINESS CHANGED." },
    { text: "YOUR WEBSITE DIDN’T.", highlighted: true },
  ],
  description:
    "A new website makes sense when your current one no longer represents, explains or supports the business you’ve become.",
  cards: [
    {
      number: "01",
      icon: "target",
      title: "YOU’VE GROWN, BUT IT DOESN’T SHOW",
      description: "Your company has moved forward. Your website still tells the old story.",
    },
    {
      number: "02",
      icon: "bolt",
      title: "YOUR POSITIONING HAS CHANGED",
      description:
        "Your offer has changed, but your message still causes confusion.",
    },
    {
      number: "03",
      icon: "viewfinder",
      title: "YOUR WEBSITE LOOKS GENERIC",
      description: "It could belong to any company in your industry.",
    },
    {
      number: "04",
      icon: "speech",
      title: "INTEREST DOESN’T TURN INTO ACTION",
      description:
        "People visit, but it’s unclear what they should do next.",
    },
    {
      number: "05",
      icon: "clock",
      title: "IT’S SLOW OR HARD TO MAINTAIN",
      description:
        "Every change depends on someone else or ends up breaking something.",
    },
    {
      number: "06",
      icon: "shield",
      title: "YOU HAVE SOMETHING NEW TO LAUNCH",
      description:
        "You need a landing page or website that makes its value clear from day one.",
    },
  ],
};

const WEB_EN_PROJECTS: ProjectsConfig = {
  tag: { index: "/04", label: "real work" },
  titleParts: [{ text: "Real " }, { text: "results", highlighted: true }],
  description: "Some projects we launched in the last few months.",
  buttonLabel: "see more",
  buttonHref: "/proyectos",
  cards: [
    {
      name: "Terraflos",
      image: "/projects/terraflos.jpg",
      href: "/proyectos/terraflos",
      tags: ["b2b", "industrial"],
    },
    {
      name: "Infomanager",
      image: "/projects/infomanager.jpg",
      href: "/proyectos/infomanager",
      tags: ["saas", "tech"],
    },
    {
      name: "Grupo Romar",
      image: "/projects/romar.jpg",
      href: "/proyectos/grupo-romar",
      tags: ["holding", "b2b"],
    },
  ],
};

const PRODUCT_ES_HERO: HeroSectionConfig = {
  breadcrumb: "/02 — SERVICIOS / PRODUCTO",
  titleLines: ["UN PRODUCTO", "MÁS CLARO.", "MÁS FÁCIL DE USAR."],
  offerLabel: "LA PROPUESTA",
  offerParagraphs: [
    "Rediseñamos y mejoramos productos digitales existentes que se volvieron difíciles de usar, explicar o mantener.",
    "Entendemos el sistema, priorizamos la fricción real y dejamos soluciones listas para implementar.",
  ],
  offerButtonLabel: "HABLEMOS DE TU PRODUCTO →",
  offerButtonHref: "mailto:hello@90th.tech?subject=Proyecto%20de%20dise%C3%B1o%20de%20producto",
  // "MÁS FÁCIL DE USAR." wraps to a 4th line at full size and pushes the
  // hero past one viewport. 0.9 keeps it on three lines with slack.
  titleScale: 0.9,
};

const PRODUCT_ES_CTA: CTASectionConfig = {
  tag: "HABLEMOS",
  headlineLines: [
    { text: "ESTÁS A UN CLIC" },
    { text: "DE HACER QUE TU PRODUCTO" },
    { text: "FUNCIONE COMO" },
    { text: "DEBERÍA.", highlighted: true },
  ],
  buttonLabel: "QUIERO MEJORAR MI PRODUCTO",
  buttonHref: "mailto:hello@90th.tech?subject=Proyecto%20de%20dise%C3%B1o%20de%20producto",
};

const PRODUCT_ES_SERVICES: ServiceOverviewConfig = {
  titleLines: ["MENOS CAOS.", "MENOS FRICCIÓN.", "MÁS CLARIDAD."],
  description:
    "No entramos a dibujar pantallas sueltas. Primero entendemos cómo funciona el producto, qué necesitan sus usuarios y dónde se rompe la experiencia.",
  items: [
    { number: "01", text: "Un mapa claro del producto y sus flujos." },
    { number: "02", text: "Problemas priorizados, no una lista infinita." },
    { number: "03", text: "Flujos críticos más simples de completar." },
    { number: "04", text: "Prototipos listos para probar y validar." },
    { number: "05", text: "Un sistema de diseño coherente y escalable." },
    { number: "06", text: "Documentación lista para implementar." },
  ],
};

const PRODUCT_ES_WORKFLOW: ServiceWorkflowConfig = {
  steps: [
    {
      number: "01",
      eyebrow: "ENTENDER",
      title: "ENTENDER EL SISTEMA",
      description:
        "Nos metemos en el negocio y el producto. Hablamos con quienes lo usan, venden, operan y construyen para entender cómo funciona de verdad.",
      deliverableLabel: "ENTREGAMOS",
      deliverable: "MAPA DE PRODUCTO + FLUJOS",
    },
    {
      number: "02",
      eyebrow: "PRIORIZAR",
      title: "ENCONTRAR QUÉ SE ROMPE",
      description:
        "Analizamos tareas críticas, inconsistencias y puntos de fricción. Priorizamos qué conviene resolver primero y por qué.",
      deliverableLabel: "ENTREGAMOS",
      deliverable: "PROBLEMAS + PRIORIDADES",
    },
    {
      number: "03",
      eyebrow: "REDISEÑAR",
      title: "REDISEÑAR LO IMPORTANTE",
      description:
        "Redefinimos flujos y pantallas, construimos prototipos y validamos las decisiones antes de llevarlas a desarrollo.",
      deliverableLabel: "ENTREGAMOS",
      deliverable: "UX/UI + PROTOTIPOS",
    },
    {
      number: "04",
      eyebrow: "ENTREGA",
      title: "LISTO PARA IMPLEMENTAR",
      description:
        "Entregamos diseños, componentes, reglas y documentación para que el equipo pueda construir sin volver a interpretar todo.",
      deliverableLabel: "ENTREGAMOS",
      deliverable: "SISTEMA + DOCUMENTACIÓN",
    },
  ],
  footer: {
    leftLabel: "RÁPIDO. Y BIEN HECHO.",
    rightLabel: "90TH GARAGE",
    decorativeAsset: "/Decorative%20Vector.svg",
  },
};

const PRODUCT_ES_WHY_US: WhyUsConfig = {
  tag: { index: "/03 —", label: "por qué nosotros" },
  heading: { index: "/04", label: "confían en nosotros" },
  titleLines: [
    { text: "EL PRODUCTO FUNCIONA." },
    { text: "LA EXPERIENCIA NO.", highlighted: true },
  ],
  description:
    "Estas son las señales de que el problema ya no se resuelve agregando otra pantalla.",
  cards: [
    {
      number: "01",
      icon: "target",
      title: "USARLO REQUIERE CAPACITACIÓN",
      description:
        "Los usuarios necesitan demasiada ayuda para completar tareas básicas.",
    },
    {
      number: "02",
      icon: "bolt",
      title: "LOS FLUJOS DAN DEMASIADAS VUELTAS",
      description:
        "Acciones importantes acumularon pasos, excepciones y decisiones innecesarias.",
    },
    {
      number: "03",
      icon: "viewfinder",
      title: "CADA PARTE SIGUE UNA LÓGICA DISTINTA",
      description: "Las pantallas crecieron sin reglas comunes de UX o diseño.",
    },
    {
      number: "04",
      icon: "speech",
      title: "EL CONOCIMIENTO VIVE EN PERSONAS",
      description:
        "El producto depende de quienes llevan años trabajando con él.",
    },
    {
      number: "05",
      icon: "clock",
      title: "MODERNIZARLO SE VOLVIÓ UN RIESGO",
      description:
        "El equipo sabe que necesita cambiar, pero no qué debería conservar.",
    },
    {
      number: "06",
      icon: "shield",
      title: "EL EQUIPO CONSTRUYE SIN UNA GUÍA CLARA",
      description:
        "Hay capacidad técnica, pero falta una dirección compartida de producto.",
    },
  ],
};

const PRODUCT_ES_PROJECTS: ProjectsConfig = {
  tag: { index: "/04", label: "trabajo real" },
  titleParts: [{ text: "Resultados " }, { text: "reales", highlighted: true }],
  description:
    "Casos de investigación, rediseño UX y mejora de productos digitales complejos.",
  buttonLabel: "ver más",
  buttonHref: "/proyectos",
  cards: [
    {
      name: "Terraflos",
      image: "/projects/terraflos.jpg",
      href: "/proyectos/terraflos",
      tags: ["b2b", "industrial"],
    },
    {
      name: "Infomanager",
      image: "/projects/infomanager.jpg",
      href: "/proyectos/infomanager",
      tags: ["saas", "tech"],
    },
    {
      name: "Grupo Romar",
      image: "/projects/romar.jpg",
      href: "/proyectos/grupo-romar",
      tags: ["holding", "b2b"],
    },
  ],
};

const PRODUCT_EN_HERO: HeroSectionConfig = {
  breadcrumb: "/02 — SERVICES / PRODUCT",
  titleLines: ["A PRODUCT", "THAT’S CLEARER.", "EASIER TO USE."],
  offerLabel: "THE OFFER",
  offerParagraphs: [
    "We redesign and improve existing digital products that have become hard to use, explain or maintain.",
    "We understand the system, prioritize real friction and deliver solutions ready to implement.",
  ],
  offerButtonLabel: "LET’S TALK ABOUT YOUR PRODUCT →",
  offerButtonHref: "mailto:hello@90th.tech?subject=Product%20design%20project",
  // "EASIER TO USE." wraps to a 4th line at full size and pushes the
  // hero past one viewport. 0.9 keeps it on three lines with slack.
  titleScale: 0.9,
};

const PRODUCT_EN_CTA: CTASectionConfig = {
  tag: "GET IN TOUCH",
  headlineLines: [
    { text: "YOU’RE ONE CLICK AWAY" },
    { text: "FROM A PRODUCT" },
    { text: "THAT WORKS" },
    { text: "AS IT SHOULD.", highlighted: true },
  ],
  buttonLabel: "I WANT TO IMPROVE MY PRODUCT",
  buttonHref: "mailto:hello@90th.tech?subject=Product%20design%20project",
};

const PRODUCT_EN_SERVICES: ServiceOverviewConfig = {
  titleLines: ["LESS CHAOS.", "LESS FRICTION.", "MORE CLARITY."],
  description:
    "We don’t jump into designing isolated screens. First, we understand how the product works, what its users need and where the experience breaks down.",
  items: [
    { number: "01", text: "A clear map of your product and its flows." },
    { number: "02", text: "Prioritized problems, not an endless list." },
    { number: "03", text: "Critical flows that are easier to complete." },
    { number: "04", text: "Prototypes ready to test and validate." },
    { number: "05", text: "A consistent, scalable design system." },
    { number: "06", text: "Implementation-ready documentation." },
  ],
};

const PRODUCT_EN_WORKFLOW: ServiceWorkflowConfig = {
  steps: [
    {
      number: "01",
      eyebrow: "UNDERSTAND",
      title: "UNDERSTAND THE SYSTEM",
      description:
        "We get to know the business and product. We talk to the people who use, sell, operate and build it to understand how it really works.",
      deliverableLabel: "DELIVERABLE",
      deliverable: "PRODUCT MAP + FLOWS",
    },
    {
      number: "02",
      eyebrow: "PRIORITIZE",
      title: "FIND WHAT’S BROKEN",
      description:
        "We analyze critical tasks, inconsistencies and friction points. We prioritize what to solve first and why.",
      deliverableLabel: "DELIVERABLE",
      deliverable: "PROBLEMS + PRIORITIES",
    },
    {
      number: "03",
      eyebrow: "REDESIGN",
      title: "REDESIGN WHAT MATTERS",
      description:
        "We rethink flows and screens, build prototypes and validate decisions before moving into development.",
      deliverableLabel: "DELIVERABLE",
      deliverable: "UX/UI + PROTOTYPES",
    },
    {
      number: "04",
      eyebrow: "HANDOVER",
      title: "READY TO IMPLEMENT",
      description:
        "We deliver designs, components, rules and documentation so your team can build without having to reinterpret everything.",
      deliverableLabel: "DELIVERABLE",
      deliverable: "SYSTEM + DOCUMENTATION",
    },
  ],
  footer: {
    leftLabel: "FAST. AND DONE PROPERLY.",
    rightLabel: "90TH GARAGE",
    decorativeAsset: "/Decorative%20Vector.svg",
  },
};

const PRODUCT_EN_WHY_US: WhyUsConfig = {
  tag: { index: "/03 —", label: "why us" },
  heading: { index: "/04", label: "trusted by" },
  titleLines: [
    { text: "THE PRODUCT WORKS." },
    { text: "THE EXPERIENCE DOESN’T.", highlighted: true },
  ],
  description:
    "These are the signs that adding another screen won’t solve the problem.",
  cards: [
    {
      number: "01",
      icon: "target",
      title: "USING IT REQUIRES TRAINING",
      description:
        "Users need too much help to complete basic tasks.",
    },
    {
      number: "02",
      icon: "bolt",
      title: "FLOWS TAKE TOO MANY DETOURS",
      description:
        "Important actions have accumulated unnecessary steps, exceptions and decisions.",
    },
    {
      number: "03",
      icon: "viewfinder",
      title: "EVERY PART FOLLOWS DIFFERENT RULES",
      description: "Screens grew without shared UX or design rules.",
    },
    {
      number: "04",
      icon: "speech",
      title: "KNOWLEDGE LIVES IN PEOPLE’S HEADS",
      description:
        "The product depends on people who have worked with it for years.",
    },
    {
      number: "05",
      icon: "clock",
      title: "MODERNIZING IT FEELS RISKY",
      description:
        "The team knows things need to change, but not what to keep.",
    },
    {
      number: "06",
      icon: "shield",
      title: "THE TEAM BUILDS WITHOUT CLEAR GUIDANCE",
      description:
        "The technical skills are there, but a shared product direction is missing.",
    },
  ],
};

const PRODUCT_EN_PROJECTS: ProjectsConfig = {
  tag: { index: "/04", label: "real work" },
  titleParts: [{ text: "Real " }, { text: "results", highlighted: true }],
  description:
    "Research, UX redesign and improvements to complex digital products.",
  buttonLabel: "see more",
  buttonHref: "/proyectos",
  cards: [
    {
      name: "Terraflos",
      image: "/projects/terraflos.jpg",
      href: "/proyectos/terraflos",
      tags: ["b2b", "industrial"],
    },
    {
      name: "Infomanager",
      image: "/projects/infomanager.jpg",
      href: "/proyectos/infomanager",
      tags: ["saas", "tech"],
    },
    {
      name: "Grupo Romar",
      image: "/projects/romar.jpg",
      href: "/proyectos/grupo-romar",
      tags: ["holding", "b2b"],
    },
  ],
};

export const SERVICE_PAGES = {
  web: {
    ES: { hero: WEB_ES_HERO, cta: WEB_ES_CTA, services: WEB_ES_SERVICES, workflow: WEB_ES_WORKFLOW, whyUs: WEB_ES_WHY_US, projects: WEB_ES_PROJECTS },
    EN: { hero: WEB_EN_HERO, cta: WEB_EN_CTA, services: WEB_EN_SERVICES, workflow: WEB_EN_WORKFLOW, whyUs: WEB_EN_WHY_US, projects: WEB_EN_PROJECTS },
  } satisfies Record<Lang, ServicePageCopy>,
  product: {
    ES: { hero: PRODUCT_ES_HERO, cta: PRODUCT_ES_CTA, services: PRODUCT_ES_SERVICES, workflow: PRODUCT_ES_WORKFLOW, whyUs: PRODUCT_ES_WHY_US, projects: PRODUCT_ES_PROJECTS },
    EN: { hero: PRODUCT_EN_HERO, cta: PRODUCT_EN_CTA, services: PRODUCT_EN_SERVICES, workflow: PRODUCT_EN_WORKFLOW, whyUs: PRODUCT_EN_WHY_US, projects: PRODUCT_EN_PROJECTS },
  } satisfies Record<Lang, ServicePageCopy>,
};
