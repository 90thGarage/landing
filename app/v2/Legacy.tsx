"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { Hero } from "../components/Hero";
import { ManifestoStrip } from "../components/ManifestoStrip";
import { Services } from "../components/Services";
import { SelectedWork } from "../components/SelectedWork";
import { TrustedBy } from "../components/TrustedBy";
import { ProcessVertical } from "../components/ProcessVertical";
import { CTA } from "../components/CTA";
import { Footer } from "../components/Footer";
import { PixelCursor, PixelGridBg, RightRail } from "../components/Chrome";
import { useBeeper } from "../components/sound";
import { LangProvider, useLang } from "../components/i18n";

const ROUTE_TO_ID: Record<string, string> = {
  "/work": "work",
  "/services": "services",
  "/services/partnership": "partnership",
  "/contact": "contact",
};

function LegacyInner() {
  const [soundOn, setSoundOn] = useState(true);
  const [active, setActive] = useState("/");
  const beep = useBeeper(soundOn);
  const { lang, setLang } = useLang();

  useEffect(() => {
    document.body.classList.add("cursor-pixel");
    return () => document.body.classList.remove("cursor-pixel");
  }, []);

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

export function Legacy() {
  return (
    <LangProvider>
      <LegacyInner />
    </LangProvider>
  );
}
