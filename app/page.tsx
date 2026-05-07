import type { Metadata } from "next";
import { Main } from "./components/Main";

export const metadata: Metadata = {
  title: "Webs y productos digitales que funcionan de verdad",
  description:
    "Estás a 14 días de tener la web que tu empresa merece. Diseño + código + estrategia, en un sprint cerrado. Tucumán, Argentina.",
  alternates: {
    canonical: "/",
    languages: {
      "es-AR": "/",
      "en-US": "/v2",
    },
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: "/",
    title: "90th — Una web de primera. En 14 días.",
    description:
      "Diseño + código que convierte. Sin vueltas. Sprint cerrado de 14 días con garantía.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "90th — Una web de primera. En 14 días.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "90th — Una web de primera. En 14 días.",
    description:
      "Diseño + código que convierte. Sin vueltas. Sprint cerrado de 14 días con garantía.",
    images: ["/og.png"],
  },
};

export default function Home() {
  return <Main />;
}
