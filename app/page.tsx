import type { Metadata } from "next";
import { Main } from "./components/Main";

export const metadata: Metadata = {
  title: "Webs y productos digitales que funcionan de verdad",
  description:
    "Estás a 14 días de tener la web que tu empresa merece. Diseño + código + estrategia, en un sprint cerrado. Tucumán, Argentina.",
  alternates: {
    canonical: "/",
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
  return (
    <>
      {/* Static boot cover — rendered by this SERVER component, so it ships in
          the SSR HTML and covers the page from the very first paint (no flash)
          WITHOUT being subject to client hydration. The client <BootLoader />
          mounts its animated overlay on top and hides this cover during the
          reveal; a pure-CSS fail-safe (globals.css) hides it even if JS never
          runs, so the page can never get stuck behind it. */}
      <div id="boot-cover" aria-hidden />
      {/* Inline marker — runs at parse time (no network), BEFORE first paint.
          With JS present the cover's CSS fail-safe stretches to 30s (see
          globals.css): hydration can be slow (dev recompiles, cold mobile)
          and the 5s fail-safe used to lose the race — the cover dropped,
          the hero flashed, and THEN the boot overlay mounted. Without JS
          the 5s fail-safe still frees the page. */}
      <script
        dangerouslySetInnerHTML={{
          __html: "document.documentElement.classList.add('boot-js')",
        }}
      />
      <Main />
    </>
  );
}
