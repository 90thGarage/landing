import type { Metadata } from "next";
import { ProjectsIndex } from "../components/ProjectsIndex";
import { PROJECTS } from "../components/projects";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://90th.tech";

export const metadata: Metadata = {
  title: "Proyectos — webs y productos que construimos",
  description:
    "El trabajo completo de 90th: webs corporativas, SaaS y productos digitales diseñados y desarrollados de punta a punta. Tucumán, Argentina.",
  alternates: {
    canonical: "/proyectos",
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: "/proyectos",
    title: "90th — Proyectos",
    description:
      "Webs corporativas, SaaS y productos digitales diseñados y desarrollados por 90th.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "90th — Proyectos",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "90th — Proyectos",
    description:
      "Webs corporativas, SaaS y productos digitales diseñados y desarrollados por 90th.",
    images: ["/og.png"],
  },
};

/* CollectionPage + ItemList so the index is understood as a portfolio
   listing rather than a generic page, plus a breadcrumb back to the root. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/proyectos#page`,
      url: `${SITE_URL}/proyectos`,
      name: "Proyectos — 90th",
      inLanguage: "es-AR",
      isPartOf: { "@id": `${SITE_URL}#website` },
      about: { "@id": `${SITE_URL}#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Proyectos",
          item: `${SITE_URL}/proyectos`,
        },
      ],
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/proyectos#projects`,
      numberOfItems: PROJECTS.length,
      itemListElement: PROJECTS.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        ...(p.href ? { url: p.href } : {}),
      })),
    },
  ],
};

export default function ProyectosPage() {
  return (
    <>
      <ProjectsIndex />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
