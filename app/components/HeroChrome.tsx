"use client";

/* ──────────────────────────────────────────────────────────────────
   HERO CHROME — left + right OS-style rails (Figma "hi fi v2" Home).
   Built 1:1 from the Figma node specs:
   - Main Nav Bar  (4409:3909) → LeftRail  (64px)
   - Right Nav Bar (4409:3925) → RightRail (64px)
   Both rails are fixed, full-viewport-height global chrome and replace
   the previous top <Nav>.
   ────────────────────────────────────────────────────────────────── */

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { Beep } from "./sound";
import { useLang, useT } from "./i18n";

const OLD = "var(--old-white)";
const GOLD = "var(--vintage-gold)";
const STEEL = "var(--steel)"; // Figma rail border (warm gray)

const RAIL_W = 64;
const COL_W = 40; // inner framed column (rail is 64, 12px gutter each side)
const STEEL_RULE = `1px solid ${STEEL}`;

/* ── Pixel-art glyphs (16×16, currentColor) ────────────────────────── */

function FolderPlusIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" fill="currentColor">
      <rect x="1" y="3" width="6" height="1" />
      <rect x="7" y="4" width="1" height="1" />
      <rect x="1" y="4" width="1" height="9" />
      <rect x="14" y="5" width="1" height="8" />
      <rect x="1" y="12" width="14" height="1" />
      <rect x="2" y="5" width="13" height="1" />
      {/* plus */}
      <rect x="10" y="7" width="1" height="5" />
      <rect x="8" y="9" width="5" height="1" />
    </svg>
  );
}

function AnimationIcon({ size = 16 }: { size?: number }) {
  // Stack of 3 offset squares — reconstructed 1:1 from Figma "animation"
  // boolean-op rects (node I4409:3922;4119:1247), viewBox scaled ×3.
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" shapeRendering="crispEdges" fill="currentColor">
      {/* back square — top-left L */}
      <rect x="4" y="4" width="4" height="24" />
      <rect x="8" y="4" width="20" height="4" />
      {/* middle square — top-left L */}
      <rect x="12" y="12" width="4" height="24" />
      <rect x="16" y="12" width="20" height="4" />
      {/* front square — full (top-left corner open under the stack) */}
      <rect x="20" y="20" width="4" height="24" />
      <rect x="40" y="20" width="4" height="24" />
      <rect x="24" y="20" width="16" height="4" />
      <rect x="24" y="40" width="16" height="4" />
    </svg>
  );
}

function BriefcasePlusIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" fill="currentColor">
      <rect x="5" y="3" width="6" height="1" />
      <rect x="5" y="3" width="1" height="2" />
      <rect x="10" y="3" width="1" height="2" />
      <rect x="2" y="5" width="12" height="1" />
      <rect x="2" y="5" width="1" height="8" />
      <rect x="13" y="5" width="1" height="8" />
      <rect x="2" y="12" width="12" height="1" />
      {/* plus */}
      <rect x="10" y="8" width="1" height="5" />
      <rect x="8" y="10" width="5" height="1" />
    </svg>
  );
}

function VolumeIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" fill="currentColor">
      <rect x="2" y="6" width="2" height="4" />
      <rect x="4" y="5" width="1" height="6" />
      <rect x="5" y="4" width="2" height="8" />
      {/* waves */}
      <rect x="9" y="5" width="1" height="6" />
      <rect x="11" y="3" width="1" height="10" />
    </svg>
  );
}

function MutedIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" fill="currentColor">
      <rect x="2" y="6" width="2" height="4" />
      <rect x="4" y="5" width="1" height="6" />
      <rect x="5" y="4" width="2" height="8" />
      {/* X — muted */}
      <rect x="9" y="5" width="1" height="1" />
      <rect x="10" y="6" width="1" height="1" />
      <rect x="11" y="7" width="1" height="1" />
      <rect x="12" y="8" width="1" height="1" />
      <rect x="12" y="5" width="1" height="1" />
      <rect x="11" y="6" width="1" height="1" />
      <rect x="10" y="7" width="1" height="1" />
      <rect x="9" y="8" width="1" height="1" />
    </svg>
  );
}

function PlusIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" fill="currentColor">
      <rect x="7" y="3" width="2" height="10" />
      <rect x="3" y="7" width="10" height="2" />
    </svg>
  );
}

function Dot({
  size = 8,
  color = OLD,
  blink = false,
}: {
  size?: number;
  color?: string;
  blink?: boolean;
}) {
  return (
    <span
      className={blink ? "blink-dot" : undefined}
      style={{
        width: size,
        height: size,
        background: color,
        borderRadius: "50%",
        display: "inline-block",
        flex: "none",
      }}
    />
  );
}

/* ── Decorative scanline grid (n horizontal hairlines) ─────────────── */
function GridLines({ count = 4, gap = 1 }: { count?: number; gap?: number }) {
  return (
    <span style={{ display: "flex", flexDirection: "column", gap, width: "100%" }}>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} style={{ height: 1, background: STEEL }} />
      ))}
    </span>
  );
}

/* ── Vertical label. Default reads bottom-to-top (left rail); pass
   `down` for the mirrored top-to-bottom orientation (right rail). ──── */
function VLabel({
  children,
  style,
  down = false,
}: {
  children: ReactNode;
  style?: CSSProperties;
  down?: boolean;
}) {
  return (
    <span
      style={{
        writingMode: "vertical-rl",
        transform: down ? "none" : "rotate(180deg)",
        fontFamily: "var(--font-mono)",
        fontWeight: 500,
        fontSize: 10,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </span>
  );
}

/* ── Live clock — wall time in Tucumán, Argentina (UTC-3) ──────────── */
function Clock({ style }: { style?: CSSProperties }) {
  const [time, setTime] = useState("--:--:--");
  useEffect(() => {
    const tick = () => {
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "America/Argentina/Tucuman",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date()),
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <VLabel down style={style}>
      {time}
    </VLabel>
  );
}

/* ── Rail icon cell — solid night fill + cream border, hover tooltip ── */
function RailButton({
  href,
  children,
  beep,
  ariaLabel,
  num,
  label,
}: {
  href: string;
  children: ReactNode;
  beep: Beep;
  ariaLabel: string;
  num: string;
  label: string;
}) {
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      onMouseEnter={() => beep("hover")}
      onClick={() => beep("click")}
      className="hc-rail-btn"
      style={{
        position: "relative",
        width: "100%",
        height: 44,
        marginTop: -1,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--synthetic-night)",
        border: `1px solid ${OLD}`,
        color: OLD,
        textDecoration: "none",
        transition: "color 140ms ease, background 140ms ease",
      }}
    >
      {children}
      <span className="hc-tip" aria-hidden>
        <span className="hc-tip-num">{num}</span>
        {label}
      </span>
    </a>
  );
}

function RailLangToggle({ beep }: { beep: Beep }) {
  const { lang, setLang } = useLang();
  const btn = (active: boolean): CSSProperties => ({
    fontFamily: "var(--font-mono)",
    fontSize: 8,
    fontWeight: active ? 600 : 400,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    flex: 1,
    height: 22,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: active ? "rgba(233,230,212,0.88)" : "transparent",
    border: "none",
    color: active ? "var(--synthetic-night)" : OLD,
    cursor: "pointer",
    transition: "background 160ms ease, color 160ms ease",
  });
  return (
    <span style={{ display: "flex", width: "100%" }} role="group" aria-label="language">
      <button
        type="button"
        style={btn(lang === "EN")}
        onClick={() => {
          if (lang !== "EN") beep("click");
          setLang("EN");
        }}
      >
        en
      </button>
      <button
        type="button"
        style={btn(lang === "ES")}
        onClick={() => {
          if (lang !== "ES") beep("click");
          setLang("ES");
        }}
      >
        es
      </button>
    </span>
  );
}

/* ──────────────────────────────────────────────────────────────────
   LEFT RAIL — Main Nav Bar (4409:3909)
   ────────────────────────────────────────────────────────────────── */
export function LeftRail({ beep }: { beep: Beep }) {
  const t = useT();
  return (
    <aside
      className="hc-rail hc-rail-left"
      aria-label="90th"
      style={{
        position: "fixed",
        top: 0,
        bottom: 0,
        left: 0,
        width: RAIL_W,
        zIndex: 60,
        display: "flex",
        justifyContent: "center",
        padding: "12px 0",
        color: OLD,
        background: "transparent",
      }}
    >
      {/* framed column — Figma 4409:3910 (fill night@64 + steel border) */}
      <div
        style={{
          width: COL_W,
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          background: "rgba(31,31,27,0.64)",
          border: STEEL_RULE,
        }}
      >
        {/* lang toggle — full width, EN | ES */}
        <div style={{ borderBottom: STEEL_RULE }}>
          <RailLangToggle beep={beep} />
        </div>
        {/* grid — boxed steel hairlines */}
        <div style={{ borderBottom: STEEL_RULE, padding: "4px 0" }}>
          <GridLines count={4} />
        </div>
        {/* 90th.tech box (grows to push the rest down; label sits at top) */}
        <div
          style={{
            flex: 1,
            minHeight: 120,
            borderTop: STEEL_RULE,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            paddingTop: 16,
          }}
        >
          <VLabel
            style={{
              fontSize: 8,
              fontWeight: 300,
              letterSpacing: "0.08em",
              color: "rgba(233,230,212,0.64)",
            }}
          >
            90th.tech
          </VLabel>
        </div>
        {/* .90th logo box — square; click → scroll to top */}
        <a
          href="#top"
          onMouseEnter={() => beep("hover")}
          onClick={() => beep("click")}
          aria-label={t.landing.rail.backToTop}
          style={{
            borderTop: STEEL_RULE,
            height: COL_W,
            background: "rgba(31,31,27,0.88)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/logo-white.svg"
            alt="90th"
            style={{ width: 28, height: "auto", display: "block", opacity: 0.92 }}
          />
        </a>
        {/* icon cells — one per section, in page order */}
        <RailButton href="#services" beep={beep} ariaLabel={t.landing.rail.whatWeDo} num=".01" label={t.landing.rail.whatWeDo}>
          <AnimationIcon />
        </RailButton>
        <RailButton href="#trabajo" beep={beep} ariaLabel={t.landing.rail.ourWork} num=".02" label={t.landing.rail.ourWork}>
          <FolderPlusIcon />
        </RailButton>
        <RailButton href="#trusted-by" beep={beep} ariaLabel={t.landing.rail.partnerships} num=".03" label={t.landing.rail.partnerships}>
          <BriefcasePlusIcon />
        </RailButton>
        <RailButton href="#process" beep={beep} ariaLabel={t.landing.rail.howWeWork} num=".04" label={t.landing.rail.howWeWork}>
          <PlusIcon />
        </RailButton>
        {/* Start a project — cream-filled box, dark dot + dark label */}
        <a
          href="#contacto"
          onMouseEnter={() => beep("hover")}
          onClick={() => beep("click")}
          className="hc-start"
          style={{
            marginTop: -1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            padding: "16px 0 22px",
            background: OLD,
            border: `1px solid ${OLD}`,
            color: "var(--synthetic-night)",
            textDecoration: "none",
            transition: "background 140ms ease, border-color 140ms ease",
          }}
        >
          <Dot size={12} color="var(--synthetic-night)" />
          <VLabel
            style={{ fontSize: 10, fontWeight: 500, color: "var(--synthetic-night)" }}
          >
            {t.landing.rail.startProject}
          </VLabel>
        </a>
      </div>

      <style>{`
        .hc-rail-btn:hover { color: var(--candy-apple) !important; }
        .hc-tip {
          position: absolute;
          left: calc(100% + 12px);
          top: 50%;
          transform: translateY(-50%) translateX(-4px);
          display: inline-flex;
          align-items: center;
          background: var(--tag-bg);
          border: 1px solid rgba(233,230,212,0.12);
          padding: 7px 12px;
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--old-white);
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: opacity 140ms ease, transform 140ms ease;
          z-index: 70;
        }
        .hc-tip-num { color: rgba(233,230,212,0.4); margin-right: 8px; }
        .hc-rail-btn:hover .hc-tip {
          opacity: 1;
          transform: translateY(-50%) translateX(0);
        }
        .hc-start:hover {
          background: var(--candy-apple) !important;
          border-color: var(--candy-apple) !important;
        }
      `}</style>
    </aside>
  );
}

/* ──────────────────────────────────────────────────────────────────
   RIGHT RAIL — Right Nav Bar (4409:3925)
   ────────────────────────────────────────────────────────────────── */
export function RightRail({
  beep,
  soundOn = true,
  onToggleSound,
}: {
  beep: Beep;
  soundOn?: boolean;
  onToggleSound?: () => void;
}) {
  const t = useT();
  const meta88: CSSProperties = {
    fontSize: 8,
    fontWeight: 300,
    color: "rgba(233,230,212,0.88)",
  };
  return (
    <aside
      className="hc-rail hc-rail-right"
      aria-label="studio status"
      style={{
        position: "fixed",
        top: 0,
        bottom: 0,
        right: 0,
        width: RAIL_W,
        zIndex: 60,
        display: "flex",
        justifyContent: "center",
        padding: "12px 0",
        color: OLD,
        background: "transparent",
      }}
    >
      {/* framed column — Figma 4409:3926 (night@64 + steel border) */}
      <div
        style={{
          width: COL_W,
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          background: "rgba(31,31,27,0.64)",
          border: STEEL_RULE,
        }}
      >
        {/* top grid */}
        <div style={{ borderBottom: STEEL_RULE, padding: "4px 0" }}>
          <GridLines count={6} />
        </div>
        {/* about the studio — scrolls down to the footer (socials/contact) */}
        <a
          href="#footer"
          className="hc-about"
          aria-label={t.landing.rail.aboutStudio}
          onMouseEnter={() => beep("hover")}
          onClick={() => beep("click")}
          style={{
            borderTop: "none",
            borderRight: "none",
            borderLeft: "none",
            borderBottom: STEEL_RULE,
            background: "transparent",
            color: "rgba(233,230,212,0.72)",
            font: "inherit",
            cursor: "pointer",
            textDecoration: "none",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
            padding: "12px 0 16px",
          }}
        >
          <PlusIcon size={18} />
          <VLabel down style={{ fontSize: 10, fontWeight: 500 }}>{t.landing.rail.aboutStudio}</VLabel>
        </a>
        {/* empty spacer — grows to fill */}
        <div style={{ flex: 1, minHeight: 120, borderBottom: STEEL_RULE }} />
        {/* live clock — Tucumán time */}
        <div style={{ borderBottom: STEEL_RULE, display: "flex", justifyContent: "center", padding: "12px 0" }}>
          <Clock style={meta88} />
        </div>
        {/* location */}
        <div style={{ borderBottom: STEEL_RULE, display: "flex", justifyContent: "center", padding: "12px 0" }}>
          <VLabel down style={meta88}>Tucumán, Argentina</VLabel>
        </div>
        {/* on a call */}
        <div
          style={{
            borderBottom: STEEL_RULE,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            padding: "12px 0 14px",
          }}
        >
          <Dot size={8} color={GOLD} blink />
          <VLabel down style={meta88}>{t.landing.rail.onACall}</VLabel>
        </div>
        {/* bottom grid */}
        <div style={{ borderBottom: STEEL_RULE, padding: "4px 0" }}>
          <GridLines count={6} />
        </div>
        {/* sound — toggles the whole site's sound on/off */}
        <button
          type="button"
          aria-label={soundOn ? "Mute sound" : "Unmute sound"}
          aria-pressed={!soundOn}
          onMouseEnter={() => beep("hover")}
          onClick={() => {
            // beep BEFORE toggling so muting still gives feedback
            beep("click");
            onToggleSound?.();
          }}
          style={{
            width: "100%",
            height: 36,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            background: "transparent",
            border: "none",
            color: soundOn ? GOLD : "rgba(233,230,212,0.4)",
            cursor: "pointer",
          }}
        >
          {soundOn ? <VolumeIcon /> : <MutedIcon />}
        </button>
      </div>

      <style>{`
        .hc-about {
          transition: background 140ms ease, color 140ms ease;
        }
        .hc-about:hover {
          background: var(--candy-apple) !important;
          color: var(--synthetic-night) !important;
        }
      `}</style>
    </aside>
  );
}