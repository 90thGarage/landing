"use client";

import { useT } from "./i18n";
import { S } from "./Scramble";

const TRUSTED = [
  "NORTH·LABS","COMMA","STAGE-3","PARALLAX","KETTLE","AURORA·CO",
  "STUDIO BIEN","FUNKA BRANDS","PROCESS·STD","OFFGRID","MERIDIAN","HOTPOT·INC",
];

export function TrustedBy() {
  const t = useT();
  const items = [...TRUSTED, ...TRUSTED];
  return (
    <section
      style={{
        background: "#1F1F1B",
        color: "#E9E6D4",
        padding: "64px 0 56px",
        borderBottom: "1px solid rgba(233,230,212,0.12)",
        overflow: "hidden",
      }}
    >
      <div
        className="trusted-head"
        style={{
          padding: "0 56px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 32,
          gap: 24,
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
              marginBottom: 12,
            }}
          >
            <S value={t.trusted.indexLabel} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(40px, 5.5vw, 80px)",
              lineHeight: 0.9,
              letterSpacing: "-0.04em",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            <S value={t.trusted.title} />
          </h2>
        </div>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "rgba(233,230,212,0.4)",
          }}
        >
          <S value={t.trusted.note} />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 56,
          animation: "marquee2 60s linear infinite",
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: 64,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          width: "max-content",
        }}
      >
        {items.map((tt, i) => (
          <span
            key={i}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 56,
              color: "rgba(233,230,212,0.85)",
            }}
          >
            {tt}
            <span style={{ color: "#FFFB26", fontSize: 36 }}>✦</span>
          </span>
        ))}
      </div>

      <style>{`
        @media (max-width: 760px) {
          .trusted-head { padding: 0 24px !important; }
        }
      `}</style>
    </section>
  );
}
