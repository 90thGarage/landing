"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { dictionaries, type Dict, type Lang } from "./translations";
export type { Dict, Lang } from "./translations";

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
    if (lang !== l) {
      setLangState(l);
      setLangTick((x) => x + 1);
    }
    if (typeof window !== "undefined") localStorage.setItem(storageKey, l);
  };

  const value = { lang, setLang, t: dictionaries[lang], langTick };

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
