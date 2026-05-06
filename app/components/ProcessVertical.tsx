"use client";

import { useEffect, useRef, useState, Fragment } from "react";
import { useT } from "./i18n";
import { S } from "./Scramble";

export function ProcessVertical() {
  const ref = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const t = useT();

  const steps = [
    { id: "think", word: t.process.think.word, copy: t.process.think.copy },
    { id: "build", word: t.process.build.word, copy: t.process.build.copy },
    { id: "test", word: t.process.test.word, copy: t.process.test.copy },
    { id: "ship", word: t.process.ship.word, copy: t.process.ship.copy },
  ];

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = r.height + vh * 0.6;
      const seen = Math.max(0, vh - r.top);
      setProgress(Math.max(0, Math.min(1, seen / total)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const arrowFill = (i: number) => {
    const start = (i + 0.4) / steps.length;
    const end = (i + 1) / steps.length;
    const local = (progress - start) / (end - start);
    return Math.max(0, Math.min(1, local));
  };

  const wordFill = (i: number) => {
    const start = i / steps.length;
    const end = (i + 0.35) / steps.length;
    const local = (progress - start) / (end - start);
    return Math.max(0, Math.min(1, local));
  };

  return (
    <section
      ref={ref}
      className="process-section"
      style={{
        background: "#1F1F1B",
        color: "#E9E6D4",
        padding: "120px 56px",
        borderBottom: "1px solid rgba(233,230,212,0.12)",
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 64,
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
              marginBottom: 12,
            }}
          >
            <S value={t.process.indexLabel} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(48px, 6vw, 96px)",
              lineHeight: 0.86,
              letterSpacing: "-0.05em",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            <S value={t.process.title1} />
            <br />
            <span style={{ color: "rgba(233,230,212,0.55)" }}>
              <S value={t.process.title2} />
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
          <S value={t.process.subtitle} />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: 0,
          maxWidth: 900,
          margin: "0 auto",
        }}
      >
        {steps.map((s, i) => (
          <Fragment key={s.id}>
            <div
              className="process-row"
              style={{
                display: "grid",
                gridTemplateColumns: "60px minmax(0, 1fr) 320px",
                alignItems: "center",
                padding: "24px 0",
                gap: 32,
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                  letterSpacing: "0.14em",
                  color: "rgba(233,230,212,0.4)",
                }}
              >
                /0{i + 1}
              </div>
              <div
                className="process-word"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: "clamp(80px, 12vw, 200px)",
                  lineHeight: 0.85,
                  letterSpacing: "-0.06em",
                  color: `color-mix(in srgb, rgba(233,230,212,0.18) ${
                    (1 - wordFill(i)) * 100
                  }%, #FFFB26 ${wordFill(i) * 100}%)`,
                  textTransform: "uppercase",
                }}
              >
                <S value={s.word} />
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 14,
                  lineHeight: 1.5,
                  letterSpacing: "0.02em",
                  color: `color-mix(in srgb, rgba(233,230,212,0.65) ${
                    (1 - wordFill(i)) * 100
                  }%, #E9E6D4 ${wordFill(i) * 100}%)`,
                  position: "relative",
                  zIndex: 2,
                  background: `rgba(31,31,27,${0.78 * wordFill(i)})`,
                  boxShadow: `0 0 0 ${12 * wordFill(i)}px rgba(31,31,27,${
                    0.78 * wordFill(i)
                  })`,
                }}
              >
                <S value={s.copy} />
              </div>
            </div>
            {i < steps.length - 1 && (
              <div
                className="process-arrow"
                style={{
                  display: "grid",
                  gridTemplateColumns: "60px minmax(0, 1fr) 320px",
                  gap: 32,
                }}
              >
                <div />
                <svg
                  width="48"
                  height="80"
                  viewBox="0 0 48 80"
                  shapeRendering="crispEdges"
                  style={{ display: "block" }}
                >
                  <rect x="22" y="0" width="4" height={Math.floor(60 * arrowFill(i))} fill="#FFFB26" />
                  <rect
                    x="22"
                    y={Math.floor(60 * arrowFill(i))}
                    width="4"
                    height={60 - Math.floor(60 * arrowFill(i))}
                    fill="rgba(233,230,212,0.18)"
                  />
                  {arrowFill(i) > 0.95 && (
                    <>
                      <rect x="14" y="60" width="20" height="4" fill="#FFFB26" />
                      <rect x="18" y="64" width="12" height="4" fill="#FFFB26" />
                      <rect x="22" y="68" width="4" height="4" fill="#FFFB26" />
                    </>
                  )}
                </svg>
                <div />
              </div>
            )}
          </Fragment>
        ))}
      </div>

      <style>{`
        @media (max-width: 760px) {
          .process-section { padding: 80px 24px !important; }
          .process-row, .process-arrow {
            grid-template-columns: 40px minmax(0, 1fr) !important;
          }
          .process-row > :nth-child(3), .process-arrow > :nth-child(3) {
            grid-column: 2 / 3;
          }
          .process-word {
            font-size: clamp(48px, 14vw, 72px) !important;
          }
        }
      `}</style>
    </section>
  );
}
