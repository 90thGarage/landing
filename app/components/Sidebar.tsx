"use client";

import { useEffect, useRef, useState } from "react";
import {
  PixelGlyph,
  ICON_FOLDER,
  ICON_GEAR,
  ICON_HANDS,
  ICON_MAIL,
  ICON_VOLUME_ON,
  ICON_VOLUME_OFF,
  ICON_X,
} from "./PixelGlyph";
import { Beep, useBeeper } from "./sound";
import { useT, type Lang } from "./i18n";
import { S } from "./Scramble";

const SIDEBAR_W = 72;

function useClock() {
  const [t, setT] = useState<Date | null>(null);
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  return t;
}

function StatusBar({ status }: { status: string }) {
  const t = useClock();
  const hh = t ? String(t.getHours()).padStart(2, "0") : "--";
  const mm = t ? String(t.getMinutes()).padStart(2, "0") : "--";
  const ss = t ? String(t.getSeconds()).padStart(2, "0") : "--";
  return (
    <div
      className="sidebar-status"
      style={{
        width: SIDEBAR_W,
        height: 200,
        flex: "none",
        padding: "12px 0",
        borderBottom: "1px solid rgba(233,230,212,0.12)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        fontFamily: "var(--font-mono)",
        fontSize: 9,
        letterSpacing: "0.08em",
        color: "rgba(233,230,212,0.85)",
        textTransform: "uppercase",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          flex: 1,
          minHeight: 0,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            display: "flex",
            gap: 6,
            alignItems: "center",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: "#FFFB26" }}>●</span>
          <span><S value={status} /></span>
        </div>
      </div>
      <div style={{ width: 24, height: 1, background: "rgba(233,230,212,0.25)", flex: "none" }} />
      <div
        style={{
          flex: "none",
          writingMode: "vertical-rl",
          transform: "rotate(180deg)",
          opacity: 0.6,
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {hh}:{mm}:{ss}
      </div>
    </div>
  );
}

function NavItem({
  icon,
  label,
  route,
  active,
  onActivate,
  beep,
}: {
  icon: string[];
  label: string;
  route: string;
  active: boolean;
  onActivate: (route: string) => void;
  beep: Beep;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div
      role="button"
      className="sidebar-nav-item"
      onMouseEnter={() => {
        setHover(true);
        beep("hover");
      }}
      onMouseLeave={() => setHover(false)}
      onClick={() => {
        beep("click");
        onActivate(route);
      }}
      style={{
        position: "relative",
        width: SIDEBAR_W,
        height: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: active ? "#FFFB26" : "transparent",
        color: active ? "#1F1F1B" : "#E9E6D4",
        transition: "background 80ms steps(2)",
        borderTop: "1px solid rgba(233,230,212,0.06)",
      }}
    >
      <PixelGlyph cells={icon} size={28} />
      <div
        className="sidebar-tooltip"
        style={{
          position: "absolute",
          left: SIDEBAR_W - 1,
          top: 8,
          bottom: 8,
          minWidth: 220,
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          background: "#1F1F1B",
          color: "#E9E6D4",
          border: "1px solid #E9E6D4",
          borderLeft: "none",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          pointerEvents: "none",
          clipPath: hover ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
          transition: "clip-path 140ms cubic-bezier(0.2,0,0,1)",
          zIndex: 5,
        }}
      >
        <span style={{ color: "rgba(233,230,212,0.45)", marginRight: 10 }}>→</span>
        <S value={label} />
        <span
          style={{
            marginLeft: "auto",
            color: "rgba(233,230,212,0.35)",
            paddingLeft: 16,
          }}
        >
          {route}
        </span>
      </div>
    </div>
  );
}

function AboutOverlay({
  open,
  onClose,
  beep,
}: {
  open: boolean;
  onClose: () => void;
  beep: Beep;
}) {
  const t = useT();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(31,31,27,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 520,
          maxWidth: "calc(100vw - 40px)",
          background: "#E9E6D4",
          color: "#1F1F1B",
          border: "1px solid #1F1F1B",
          fontFamily: "var(--font-mono)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 12px",
            borderBottom: "1px solid #1F1F1B",
            background: "#1F1F1B",
            color: "#E9E6D4",
            fontSize: 11,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          <span><S value={t.about.filename} /></span>
          <span
            onClick={() => {
              beep("click");
              onClose();
            }}
            style={{ display: "flex", alignItems: "center", gap: 8 }}
          >
            <PixelGlyph cells={ICON_X} size={16} />
          </span>
        </div>
        <div style={{ padding: "24px 24px 28px" }}>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 36,
              lineHeight: 0.9,
              letterSpacing: "-0.04em",
              marginBottom: 16,
              textTransform: "uppercase",
            }}
          >
            <S value={t.about.title1} />
            <br />
            <S value={t.about.title2} />
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "110px 1fr",
              rowGap: 6,
              fontSize: 12,
              lineHeight: 1.4,
            }}
          >
            {t.about.rows.map(([k, v], i) => (
              <div key={i} style={{ display: "contents" }}>
                <span style={{ color: "rgba(31,31,27,0.5)" }}>
                  <S value={k} />
                </span>
                <span><S value={v} /></span>
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: 20,
              padding: 12,
              border: "1px dashed rgba(31,31,27,0.4)",
              fontSize: 11,
              lineHeight: 1.5,
              color: "rgba(31,31,27,0.7)",
            }}
          >
            <S value={t.about.blurb} />
            <br />
            <br />
            <S value={t.about.escHint} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  active,
  onNavigate,
  soundOn,
  setSoundOn,
  lang,
  setLang,
}: {
  active: string;
  onNavigate: (route: string) => void;
  soundOn: boolean;
  setSoundOn: (v: boolean) => void;
  lang: Lang;
  setLang: (v: Lang) => void;
}) {
  const t = useT();
  const beep = useBeeper(soundOn);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [statusIdx, setStatusIdx] = useState(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const status = t.sidebar.status[statusIdx % t.sidebar.status.length];

  useEffect(() => {
    const id = setInterval(() => {
      setStatusIdx((i) => (i + 1) % t.sidebar.status.length);
    }, 4500);
    return () => clearInterval(id);
  }, [t.sidebar.status.length]);

  const handleHome = () => {
    if (clickTimer.current) {
      clearTimeout(clickTimer.current);
      clickTimer.current = null;
      beep("ok");
      setAboutOpen(true);
    } else {
      clickTimer.current = setTimeout(() => {
        clickTimer.current = null;
        beep("click");
        onNavigate("/");
      }, 240);
    }
  };

  const items = [
    { icon: ICON_FOLDER, label: t.sidebar.work, route: "/work" },
    { icon: ICON_GEAR, label: t.sidebar.services, route: "/services" },
    { icon: ICON_HANDS, label: t.sidebar.partnership, route: "/services/partnership" },
    { icon: ICON_MAIL, label: t.sidebar.contact, route: "/contact" },
  ];

  return (
    <>
      <aside
        className="sidebar-aside"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          width: SIDEBAR_W,
          background: "#1F1F1B",
          color: "#E9E6D4",
          borderRight: "1px solid rgba(233,230,212,0.12)",
          display: "flex",
          flexDirection: "column",
          zIndex: 100,
        }}
      >
        <StatusBar status={status} />

        <div
          className="sidebar-home"
          onMouseEnter={() => beep("hover")}
          onClick={handleHome}
          style={{
            position: "relative",
            width: SIDEBAR_W,
            height: 72,
            flex: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderBottom: "1px solid rgba(233,230,212,0.12)",
            background: "#1F1F1B",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/logo-white.svg"
            alt="90th Garage"
            style={{ width: 36, height: "auto", display: "block" }}
          />
        </div>

        <div
          className="sidebar-divider"
          style={{
            height: 18,
            backgroundImage:
              "linear-gradient(to bottom, transparent 50%, rgba(233,230,212,0.12) 50%)",
            backgroundSize: "2px 4px",
            backgroundRepeat: "repeat",
          }}
        />

        <nav className="sidebar-nav" style={{ display: "flex", flexDirection: "column" }}>
          {items.map((it) => (
            <NavItem
              key={it.route}
              icon={it.icon}
              label={it.label}
              route={it.route}
              active={active === it.route}
              onActivate={onNavigate}
              beep={beep}
            />
          ))}
        </nav>

        <div className="sidebar-spacer" style={{ flex: 1 }} />

        <a
          className="sidebar-cta"
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            beep("click");
            onNavigate("/contact");
          }}
          onMouseEnter={() => beep("hover")}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: SIDEBAR_W,
            padding: "20px 0",
            background: "#FFFB26",
            color: "#1F1F1B",
            textDecoration: "none",
            borderTop: "1px solid #1F1F1B",
            borderBottom: "1px solid #1F1F1B",
          }}
        >
          <div
            style={{
              writingMode: "vertical-rl",
              transform: "rotate(180deg)",
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span><S value={t.sidebar.startProject} /></span>
            <span style={{ display: "inline-block", transform: "rotate(180deg)" }}>
              →
            </span>
          </div>
        </a>

        <div
          className="sidebar-sound"
          onClick={() => setSoundOn(!soundOn)}
          onMouseEnter={() => beep("hover")}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 40,
            color: soundOn ? "#FFFB26" : "rgba(233,230,212,0.45)",
            borderTop: "1px solid rgba(233,230,212,0.12)",
          }}
          title={soundOn ? "mute" : "unmute"}
        >
          <PixelGlyph cells={soundOn ? ICON_VOLUME_ON : ICON_VOLUME_OFF} size={20} />
        </div>

        <div
          className="sidebar-lang"
          style={{
            display: "flex",
            alignItems: "stretch",
            height: 36,
            borderTop: "1px solid rgba(233,230,212,0.12)",
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            letterSpacing: "0.1em",
          }}
        >
          {(["EN", "ES"] as const).map((l) => (
            <div
              key={l}
              onClick={() => {
                beep("tick");
                setLang(l);
              }}
              onMouseEnter={() => beep("hover")}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: lang === l ? "#E9E6D4" : "transparent",
                color: lang === l ? "#1F1F1B" : "rgba(233,230,212,0.55)",
                fontWeight: 600,
              }}
            >
              {l}
            </div>
          ))}
        </div>
      </aside>

      <AboutOverlay open={aboutOpen} onClose={() => setAboutOpen(false)} beep={beep} />

      <style>{`
        @media (max-width: 760px) {
          .sidebar-aside {
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: auto !important;
            width: 100% !important;
            height: 56px !important;
            flex-direction: row !important;
            align-items: stretch !important;
            border-right: none !important;
            border-bottom: 1px solid rgba(233,230,212,0.18) !important;
          }
          .sidebar-status { display: none !important; }
          .sidebar-divider { display: none !important; }
          .sidebar-spacer { display: none !important; }
          .sidebar-cta { display: none !important; }

          .sidebar-home {
            width: 56px !important;
            height: 56px !important;
            border-bottom: none !important;
            border-right: 1px solid rgba(233,230,212,0.12) !important;
          }
          .sidebar-home img { width: 28px !important; }

          .sidebar-nav {
            flex-direction: row !important;
            flex: 1;
            overflow-x: auto;
          }
          .sidebar-nav-item {
            width: 56px !important;
            height: 56px !important;
            border-top: none !important;
            border-left: 1px solid rgba(233,230,212,0.06) !important;
          }
          .sidebar-tooltip { display: none !important; }

          .sidebar-sound {
            width: 44px !important;
            height: 56px !important;
            border-top: none !important;
            border-left: 1px solid rgba(233,230,212,0.12) !important;
          }
          .sidebar-lang {
            width: 80px !important;
            height: 56px !important;
            border-top: none !important;
            border-left: 1px solid rgba(233,230,212,0.12) !important;
          }
        }
      `}</style>
    </>
  );
}
