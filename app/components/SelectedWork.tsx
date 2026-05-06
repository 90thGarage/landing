"use client";

import { useState } from "react";
import { Beep } from "./sound";
import { useT } from "./i18n";
import { S } from "./Scramble";

type WorkItemKey =
  | "northlabs"
  | "comma"
  | "stage3"
  | "parallax"
  | "kettle"
  | "aurora";

type WorkItemMeta = {
  key: WorkItemKey;
  idx: string;
  client: string;
  year: string;
  span: 1 | 2;
  fill: string;
  fg: string;
  accent: string;
};

const WORK_ITEMS: WorkItemMeta[] = [
  { key: "northlabs", idx: "01", client: "NORTH·LABS", year: "2026", span: 2, fill: "#1F1F1B", fg: "#E9E6D4", accent: "#7DC3FF" },
  { key: "comma",     idx: "02", client: "COMMA",      year: "2025", span: 1, fill: "#FFFFFF", fg: "#1F1F1B", accent: "#FF5837" },
  { key: "stage3",    idx: "03", client: "STAGE-3",    year: "2025", span: 1, fill: "#FFFB26", fg: "#1F1F1B", accent: "#1F1F1B" },
  { key: "parallax",  idx: "04", client: "PARALLAX",   year: "2024", span: 1, fill: "#E9E6D4", fg: "#1F1F1B", accent: "#FF5837" },
  { key: "kettle",    idx: "05", client: "KETTLE",     year: "2024", span: 1, fill: "#FF5837", fg: "#1F1F1B", accent: "#1F1F1B" },
  { key: "aurora",    idx: "06", client: "AURORA·CO",  year: "2024", span: 2, fill: "#0e0e0c", fg: "#E9E6D4", accent: "#FFFB26" },
];

function WorkCard({
  item,
  title,
  kind,
  openLabel,
  beep,
}: {
  item: WorkItemMeta;
  title: string;
  kind: string;
  openLabel: string;
  beep: Beep;
}) {
  const [hover, setHover] = useState(false);
  return (
    <article
      onMouseEnter={() => {
        setHover(true);
        beep("hover");
      }}
      onMouseLeave={() => setHover(false)}
      onClick={() => beep("click")}
      className={`work-card span-${item.span}`}
      style={{
        gridColumn: `span ${item.span}`,
        background: item.fill,
        color: item.fg,
        padding: 32,
        minHeight: item.span === 2 ? 420 : 360,
        display: "flex",
        flexDirection: "column",
        position: "relative",
        border: "1px solid rgba(31,31,27,0.08)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          opacity: 0.7,
        }}
      >
        <span>
          {item.idx} / {item.client}
        </span>
        <span>{item.year}</span>
      </div>

      <div
        style={{
          marginTop: 20,
          flex: 1,
          position: "relative",
          background: `repeating-linear-gradient(0deg, ${item.accent}22 0 1px, transparent 1px 8px), repeating-linear-gradient(90deg, ${item.accent}22 0 1px, transparent 1px 8px)`,
          border: `1px dashed ${item.accent}66`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: item.span === 2 ? 200 : 140,
            lineHeight: 0.8,
            letterSpacing: "-0.06em",
            color: item.accent,
            opacity: hover ? 1 : 0.35,
            transition: "opacity 120ms steps(2)",
            transform: hover ? "translate(-2px, 0)" : "translate(0,0)",
          }}
        >
          {item.idx}
        </div>
        {hover && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)",
              backgroundSize: "4px 4px",
              mixBlendMode: "screen",
            }}
          />
        )}
      </div>

      <h3
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: item.span === 2 ? 64 : 44,
          lineHeight: 0.92,
          letterSpacing: "-0.04em",
          marginTop: 20,
          marginBottom: 12,
        }}
      >
        <S value={title} />
      </h3>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        <span style={{ opacity: 0.6 }}><S value={kind} /></span>
        <span
          style={{
            color: hover ? item.accent : "currentColor",
            transition: "color 120ms steps(2)",
          }}
        >
          <S value={openLabel} />
        </span>
      </div>
    </article>
  );
}

export function SelectedWork({ beep }: { beep: Beep }) {
  const t = useT();
  return (
    <section
      id="work"
      style={{
        background: "#E9E6D4",
        color: "#1F1F1B",
        padding: "80px 56px",
        borderTop: "1px solid rgba(31,31,27,0.12)",
        borderBottom: "1px solid rgba(31,31,27,0.12)",
      }}
      className="work-section"
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 40,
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
              color: "rgba(31,31,27,0.5)",
              marginBottom: 12,
            }}
          >
            <S value={t.work.indexLabel} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(56px, 7vw, 104px)",
              lineHeight: 0.86,
              letterSpacing: "-0.05em",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            <S value={t.work.title} />{" "}
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 18,
                letterSpacing: "0.1em",
                color: "rgba(31,31,27,0.5)",
                verticalAlign: "top",
                marginLeft: 12,
              }}
            >
              <S value={t.work.years} />
            </span>
          </h2>
        </div>
        <button
          onClick={() => beep("click")}
          onMouseEnter={() => beep("hover")}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            padding: "12px 18px",
            background: "transparent",
            color: "#1F1F1B",
            border: "1px solid #1F1F1B",
          }}
        >
          <S value={t.work.seeAll} />
        </button>
      </div>

      <div
        className="work-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 8,
        }}
      >
        {WORK_ITEMS.map((it) => (
          <WorkCard
            key={it.key}
            item={it}
            title={t.work.items[it.key].title}
            kind={t.work.items[it.key].kind}
            openLabel={t.work.openCase}
            beep={beep}
          />
        ))}
      </div>

      <style>{`
        @media (max-width: 980px) {
          .work-grid { grid-template-columns: 1fr !important; }
          .work-card { grid-column: span 1 !important; min-height: 320px !important; }
        }
        @media (max-width: 760px) {
          .work-section { padding: 56px 24px !important; }
        }
      `}</style>
    </section>
  );
}
