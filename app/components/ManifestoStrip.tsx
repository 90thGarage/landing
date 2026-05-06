"use client";

import { useT } from "./i18n";
import { S } from "./Scramble";

export function ManifestoStrip() {
  const t = useT();
  const items = Array.from({ length: 4 }, () => t.manifesto.phrase);
  return (
    <section
      style={{
        background: "#FFFB26",
        color: "#1F1F1B",
        borderTop: "1px solid #1F1F1B",
        borderBottom: "1px solid #1F1F1B",
        padding: "36px 0",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 64,
          whiteSpace: "nowrap",
          animation: "marquee 40s linear infinite",
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "clamp(60px, 8vw, 132px)",
          lineHeight: 0.9,
          letterSpacing: "-0.04em",
          textTransform: "uppercase",
          width: "max-content",
        }}
      >
        {items.map((p, i) => (
          <span key={i} style={{ flex: "none" }}>
            <S value={p} />
          </span>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 8,
          right: 16,
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "rgba(31,31,27,0.5)",
        }}
      >
        <S value={t.manifesto.indexLabel} />
      </div>
    </section>
  );
}
