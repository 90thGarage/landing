"use client";

import { useState } from "react";
import { Beep } from "./sound";
import { useT } from "./i18n";
import { S } from "./Scramble";

type Kind = "web" | "product" | "partnership";

function PixelMonitor({ glitch }: { glitch: boolean }) {
  return (
    <svg
      viewBox="0 0 64 56"
      width="100%"
      height="100%"
      shapeRendering="crispEdges"
      style={{ display: "block" }}
    >
      <rect x="6" y="4" width="52" height="40" fill="#E9E6D4" />
      <rect x="8" y="6" width="48" height="36" fill="#1F1F1B" />
      {Array.from({ length: 18 }, (_, i) => (
        <rect
          key={i}
          x="10"
          y={7 + i * 2}
          width="44"
          height="1"
          fill="rgba(233,230,212,0.07)"
        />
      ))}
      <rect x="11" y="9" width="14" height="2" fill="#FFFB26" />
      <rect x="11" y="13" width="22" height="1" fill="#7DC3FF" />
      <rect x="11" y="15" width="18" height="1" fill="#7DC3FF" />
      <rect x="11" y="17" width="26" height="1" fill="rgba(233,230,212,0.6)" />
      <rect x="11" y="19" width="20" height="1" fill="rgba(233,230,212,0.6)" />
      <rect x="11" y="23" width="10" height="6" fill="#FF5837" />
      <rect x="23" y="23" width="14" height="6" fill="#E9E6D4" />
      <rect x="11" y="32" width="42" height="1" fill="rgba(233,230,212,0.4)" />
      <rect x="11" y="35" width="32" height="1" fill="rgba(233,230,212,0.4)" />
      <rect x="11" y="38" width="6" height="2" fill="#FFFB26" />
      <rect x="22" y="44" width="20" height="3" fill="#E9E6D4" />
      <rect x="14" y="47" width="36" height="3" fill="#E9E6D4" />
      <rect x="14" y="50" width="36" height="1" fill="rgba(233,230,212,0.5)" />
      <rect x={glitch ? 53 : 52} y="40" width="2" height="2" fill="#FFFB26">
        <animate attributeName="opacity" values="1;0;1" dur="1.4s" repeatCount="indefinite" />
      </rect>
    </svg>
  );
}

function PixelKeyboard() {
  return (
    <svg
      viewBox="0 0 80 40"
      width="100%"
      height="100%"
      shapeRendering="crispEdges"
      style={{ display: "block" }}
    >
      <rect x="2" y="14" width="76" height="22" fill="#E9E6D4" />
      <rect x="2" y="14" width="76" height="2" fill="#FFFB26" />
      <rect x="2" y="34" width="76" height="2" fill="rgba(31,31,27,0.5)" />
      {Array.from({ length: 4 }).map((_, row) =>
        Array.from({ length: 14 }).map((_, col) => (
          <rect
            key={`${row}-${col}`}
            x={4 + col * 5}
            y={18 + row * 4}
            width="4"
            height="3"
            fill={
              (row === 1 && col === 4) ||
              (row === 2 && col === 7) ||
              (row === 0 && col === 12)
                ? "#FFFB26"
                : "#1F1F1B"
            }
          />
        )),
      )}
      <rect x="22" y="34" width="36" height="2" fill="#1F1F1B" />
      <path
        d="M 40 14 Q 40 8 44 6 T 46 2"
        fill="none"
        stroke="#1F1F1B"
        strokeWidth="1"
        shapeRendering="crispEdges"
      />
    </svg>
  );
}

function PixelFax() {
  return (
    <svg
      viewBox="0 0 64 56"
      width="100%"
      height="100%"
      shapeRendering="crispEdges"
      style={{ display: "block" }}
    >
      <rect x="8" y="20" width="48" height="28" fill="#E9E6D4" />
      <rect x="8" y="20" width="48" height="2" fill="#FF5837" />
      <rect x="10" y="24" width="44" height="6" fill="#1F1F1B" />
      <rect x="14" y="14" width="36" height="6" fill="#FFFFFF" />
      <rect x="14" y="14" width="36" height="1" fill="#1F1F1B" />
      <rect x="16" y="16" width="14" height="1" fill="#1F1F1B" />
      <rect x="16" y="18" width="22" height="1" fill="#1F1F1B" />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect
          key={i}
          x={14 + (i % 3) * 6}
          y={32 + Math.floor(i / 3) * 4}
          width="4"
          height="2"
          fill="#1F1F1B"
        />
      ))}
      <rect x="36" y="32" width="14" height="3" fill="#1F1F1B" />
      <rect x="36" y="35" width="3" height="6" fill="#1F1F1B" />
      <rect x="47" y="35" width="3" height="6" fill="#1F1F1B" />
      <rect x="6" y="48" width="52" height="3" fill="rgba(31,31,27,0.5)" />
    </svg>
  );
}

function ServiceVisual({ kind, glitch }: { kind: Kind; glitch: boolean }) {
  const Inner =
    kind === "web" ? PixelMonitor : kind === "product" ? PixelKeyboard : PixelFax;
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: kind === "product" ? "2 / 1" : "5 / 4",
        background: "#1F1F1B",
        border: "1px solid rgba(233,230,212,0.12)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: glitch ? "translate(-3px, 0)" : "translate(0,0)",
          mixBlendMode: "screen",
          filter: "hue-rotate(0deg) saturate(2)",
          opacity: glitch ? 0.55 : 0,
          transition: "opacity 120ms steps(2)",
        }}
      >
        <div style={{ filter: "sepia(1) hue-rotate(-50deg) saturate(8)" }}>
          <Inner glitch={glitch} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: glitch ? "translate(3px, 0)" : "translate(0,0)",
          mixBlendMode: "screen",
          opacity: glitch ? 0.55 : 0,
          transition: "opacity 120ms steps(2)",
        }}
      >
        <div style={{ filter: "sepia(1) hue-rotate(160deg) saturate(8)" }}>
          <Inner glitch={glitch} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: 24,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Inner glitch={glitch} />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(31,31,27,0.5) 1px, transparent 1px)",
          backgroundSize: "3px 3px",
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.18) 50%)",
          backgroundSize: "100% 4px",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 8,
          left: 8,
          fontFamily: "var(--font-mono)",
          fontSize: 9,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "rgba(233,230,212,0.55)",
          background: "rgba(31,31,27,0.6)",
          padding: "2px 6px",
        }}
      >
        ● LIVE / {kind.toUpperCase()}
      </div>
    </div>
  );
}

function ServiceRow({
  id,
  idx,
  title1,
  title2,
  copy,
  pricing,
  kindNote,
  ctaLabel,
  kind,
  beep,
  statusStable,
  statusGlitch,
}: {
  id?: string;
  idx: string;
  title1: string;
  title2: string;
  copy: string;
  pricing: string;
  kindNote: string;
  ctaLabel: string;
  kind: Kind;
  beep: Beep;
  statusStable: string;
  statusGlitch: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <article
      id={id}
      onMouseEnter={() => {
        setHover(true);
        beep("hover");
      }}
      onMouseLeave={() => setHover(false)}
      className="service-row"
      style={{
        display: "grid",
        gridTemplateColumns: "120px minmax(0, 1fr) minmax(0, 1fr)",
        gap: 48,
        padding: "64px 56px",
        borderTop: "1px solid rgba(233,230,212,0.12)",
        background: hover ? "#0e0e0c" : "transparent",
        transition: "background 120ms steps(2)",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: 96,
          lineHeight: 0.85,
          letterSpacing: "-0.05em",
          color: hover ? "#FFFB26" : "rgba(233,230,212,0.85)",
          transition: "color 120ms steps(2)",
        }}
      >
        {idx}.
      </div>
      <div>
        <h3
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: "clamp(40px, 5vw, 76px)",
            lineHeight: 0.9,
            letterSpacing: "-0.04em",
            margin: 0,
            textTransform: "uppercase",
            color: "#E9E6D4",
          }}
        >
          <S value={title1} />
          <br />
          <S value={title2} />
        </h3>
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 16,
            lineHeight: 1.5,
            letterSpacing: "0.02em",
            color: "rgba(233,230,212,0.7)",
            marginTop: 24,
            maxWidth: 460,
          }}
        >
          <S value={copy} />
        </p>
        <div
          style={{
            marginTop: 28,
            display: "flex",
            gap: 16,
            alignItems: "center",
            flexWrap: "wrap",
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          <span
            style={{
              background: "#FFFB26",
              color: "#1F1F1B",
              padding: "6px 10px",
            }}
          >
            <S value={pricing} />
          </span>
          <span style={{ color: "rgba(233,230,212,0.5)" }}>
            <S value={kindNote} />
          </span>
        </div>
        <button
          onClick={() => beep("click")}
          onMouseEnter={() => beep("hover")}
          style={{
            marginTop: 36,
            fontFamily: "var(--font-mono)",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            padding: "12px 18px",
            background: hover ? "#FFFB26" : "transparent",
            color: hover ? "#1F1F1B" : "#E9E6D4",
            border: `1px solid ${hover ? "#FFFB26" : "#E9E6D4"}`,
            transition: "all 120ms steps(2)",
          }}
        >
          <S value={ctaLabel} />
        </button>
      </div>
      <div>
        <ServiceVisual kind={kind} glitch={hover} />
        <div
          style={{
            marginTop: 12,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "rgba(233,230,212,0.4)",
          }}
        >
          <span>FIG. {idx} / {kind.toUpperCase()}_OBJECT.RAW</span>
          <span><S value={hover ? statusGlitch : statusStable} /></span>
        </div>
      </div>
    </article>
  );
}

export function Services({ beep }: { beep: Beep }) {
  const t = useT();
  return (
    <section
      id="services"
      style={{ background: "#1F1F1B", color: "#E9E6D4" }}
    >
      <div
        style={{
          padding: "64px 56px 0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 32,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "rgba(233,230,212,0.5)",
              marginBottom: 16,
            }}
          >
            <S value={t.services.indexLabel} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(56px, 7vw, 112px)",
              lineHeight: 0.86,
              letterSpacing: "-0.05em",
              textTransform: "uppercase",
              margin: 0,
              maxWidth: "14ch",
            }}
          >
            <S value={t.services.title1} />
            <br />
            <span style={{ color: "rgba(233,230,212,0.55)" }}>
              <S value={t.services.title2} />
            </span>
          </h2>
        </div>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 12,
            letterSpacing: "0.1em",
            color: "rgba(233,230,212,0.5)",
            textAlign: "right",
            maxWidth: 280,
            whiteSpace: "pre-line",
          }}
        >
          <S value={t.services.subtitle} />
        </div>
      </div>
      <ServiceRow
        idx="01"
        title1={t.services.web.title1}
        title2={t.services.web.title2}
        copy={t.services.web.copy}
        pricing={t.services.web.pricing}
        kindNote={t.services.web.kindNote}
        ctaLabel={t.services.web.cta}
        kind="web"
        beep={beep}
        statusStable={t.services.statusStable}
        statusGlitch={t.services.statusGlitch}
      />
      <ServiceRow
        idx="02"
        title1={t.services.product.title1}
        title2={t.services.product.title2}
        copy={t.services.product.copy}
        pricing={t.services.product.pricing}
        kindNote={t.services.product.kindNote}
        ctaLabel={t.services.product.cta}
        kind="product"
        beep={beep}
        statusStable={t.services.statusStable}
        statusGlitch={t.services.statusGlitch}
      />
      <ServiceRow
        id="partnership"
        idx="03"
        title1={t.services.partnership.title1}
        title2={t.services.partnership.title2}
        copy={t.services.partnership.copy}
        pricing={t.services.partnership.pricing}
        kindNote={t.services.partnership.kindNote}
        ctaLabel={t.services.partnership.cta}
        kind="partnership"
        beep={beep}
        statusStable={t.services.statusStable}
        statusGlitch={t.services.statusGlitch}
      />
      <div style={{ borderTop: "1px solid rgba(233,230,212,0.12)" }} />
      <style>{`
        @media (max-width: 980px) {
          .service-row {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
            padding: 48px 32px !important;
          }
        }
        @media (max-width: 760px) {
          .service-row { padding: 40px 24px !important; }
        }
      `}</style>
    </section>
  );
}
