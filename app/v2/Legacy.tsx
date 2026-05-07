"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Hero } from "./Hero";
import { ManifestoStrip } from "./ManifestoStrip";
import { Services } from "./Services";
import { SelectedWork } from "./SelectedWork";
import { TrustedBy } from "./TrustedBy";
import { ProcessVertical } from "./ProcessVertical";
import { CTA } from "./CTA";
import { Footer } from "./Footer";
import { PixelCursor, PixelGridBg, RightRail } from "./Chrome";
import { useBeeper } from "./sound";
import { LangProvider, useLang } from "./i18n";

const ROUTE_TO_ID: Record<string, string> = {
  "/work": "work",
  "/services": "services",
  "/services/partnership": "partnership",
  "/contact": "contact",
};

function AppInner() {
  const [soundOn, setSoundOn] = useState(true);
  const [active, setActive] = useState("/");
  const beep = useBeeper(soundOn);
  const { lang, setLang } = useLang();

  const handleNav = (route: string) => {
    setActive(route);
    if (route === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const id = ROUTE_TO_ID[route];
    if (id) {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <PixelCursor />
      <PixelGridBg />
      <RightRail />

      <Sidebar
        active={active}
        onNavigate={handleNav}
        soundOn={soundOn}
        setSoundOn={setSoundOn}
        lang={lang}
        setLang={setLang}
      />

      <main id="app-shell" data-screen-label="01 Home">
        <Hero beep={beep} />
        <ManifestoStrip />
        <Services beep={beep} />
        <SelectedWork beep={beep} />
        <TrustedBy />
        <ProcessVertical />
        <CTA beep={beep} />
        <Footer />
      </main>
    </>
  );
}

export function App() {
  return (
    <LangProvider>
      <AppInner />
    </LangProvider>
  );
}
