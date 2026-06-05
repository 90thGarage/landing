"use client";

import { useEffect, useState } from "react";
import { Beep } from "./sound";
import { useT } from "./i18n";
import { S } from "./Scramble";
import { BrutalButton } from "./BrutalButton";

const RULE = "#807E74";
const NIGHT = "#1F1F1B";
const OLD = "#E9E6D4";

const META_STYLE = {
  fontFamily: "var(--font-mono)",
  fontWeight: 600,
  fontSize: 11,
  letterSpacing: "-0.02em",
  color: "rgba(233,230,212,0.6)",
} as const;

function CalendarIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      fill="currentColor"
      style={{ display: "block" }}
    >
      <rect x="1" y="2" width="10" height="1" />
      <rect x="1" y="10" width="10" height="1" />
      <rect x="1" y="3" width="1" height="7" />
      <rect x="10" y="3" width="1" height="7" />
      <rect x="1" y="5" width="10" height="1" />
      <rect x="3" y="1" width="1" height="2" />
      <rect x="8" y="1" width="1" height="2" />
    </svg>
  );
}

function ArrowRightIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      fill="currentColor"
      style={{ display: "block" }}
    >
      <rect x="2" y="5" width="8" height="2" />
      <rect x="7" y="3" width="1" height="1" />
      <rect x="8" y="4" width="1" height="1" />
      <rect x="9" y="5" width="1" height="2" />
      <rect x="8" y="7" width="1" height="1" />
      <rect x="7" y="8" width="1" height="1" />
    </svg>
  );
}

function Astronaut() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      setPos({
        x: Math.max(-10, Math.min(10, (e.clientX - cx) / 60)),
        y: Math.max(-10, Math.min(10, (e.clientY - cy) / 60)),
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const cells = `
    .........XXXXXX.........
    ........XOOOOOOX........
    .......XOOOOOOOOX.......
    .......XOWWWWWWOX.......
    .......XOWRRRRWOX.......
    .......XOWRGGRWOX.......
    .......XOWRGGRWOX.......
    .......XOWRRRRWOX.......
    .......XOWWWWWWOX.......
    .......XOOOOOOOOX.......
    ........XOOOOOOX........
    .....XXXOOOOOOOOXXX.....
    ....XOOOOOOOOOOOOOOX....
    ...XOOOOOOOOOOOOOOOOX...
    ...XOOO..OOOOOO..OOOX...
    ...XOOO..OOOOOO..OOOX...
    ....XOOOOOOOOOOOOOOX....
    .....XOOOOOOOOOOOOX.....
    ......X.OOOOOOOO.X......
    ......X.OOOOOOOO.X......
    ......X.OOO..OOO.X......
    ......X.OOO..OOO.X......
    .....XX.XXX..XXX.XX.....
    ....XXX.XXX..XXX.XXX....
  `
    .trim()
    .split("\n")
    .map((s) => s.trim());

  const colorMap: Record<string, string> = {
    X: "#1F1F1B",
    O: "#E9E6D4",
    W: "#7DC3FF",
    R: "#1F1F1B",
    G: "#FFFB26",
  };

  const rects: React.ReactElement[] = [];
  cells.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (colorMap[ch])
        rects.push(
          <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill={colorMap[ch]} />,
        );
    });
  });

  return (
    <div
      style={{
        position: "relative",
        width: 240,
        height: 240,
        transform: `translate(${pos.x}px, ${pos.y}px)`,
        transition: "transform 220ms cubic-bezier(0.2,0,0,1)",
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 24 24"
        shapeRendering="crispEdges"
        style={{ position: "absolute", inset: 0 }}
      >
        {rects}
      </svg>
    </div>
  );
}

export function Hero({ beep }: { beep: Beep }) {
  const t = useT();

  return (
    <section
      className="hero-section"
      style={{
        position: "relative",
        minHeight: 680,
        background: NIGHT,
        color: OLD,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Top header — 5 columns w/ bottom rule */}
      <div
        className="hero-header"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          alignItems: "center",
          gap: 24,
          padding: "8px 64px",
          borderBottom: `1px solid ${RULE}`,
          minHeight: 32,
          ...META_STYLE,
        }}
      >
        <span><S value={t.hero.breadcrumb} /></span>
        <span style={{ opacity: 0.88 }}><S value={t.hero.command} /></span>
        <span style={{ opacity: 0.48, textAlign: "center" }}>
          <S value={t.hero.assumption} />
        </span>
        <span style={{ opacity: 0.48, textAlign: "center" }}>
          <S value={t.hero.location} />
        </span>
        <span
          style={{
            opacity: 0.48,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 8,
          }}
        >
          <span
            aria-hidden
            style={{
              width: 8,
              height: 8,
              background: "#FF5837",
              borderRadius: 0,
              display: "inline-block",
            }}
          />
          <S value={t.hero.sessionRecorded} />
        </span>
      </div>

      {/* Main visual area */}
      <div
        className="hero-visual"
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px 64px",
          minHeight: 240,
        }}
      >
        <Astronaut />
      </div>

      {/* Mid nav bar — 3 columns w/ top + bottom rule, center yellow tagline */}
      <div
        className="hero-navbar"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "stretch",
          borderTop: `1px solid ${RULE}`,
          borderBottom: `1px solid ${RULE}`,
          minHeight: 44,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            padding: "0 64px",
            fontFamily: "var(--font-mono)",
            fontWeight: 500,
            fontSize: 12,
            color: OLD,
          }}
        >
          <span><S value={t.hero.nav14days} /></span>
          <span><S value={t.hero.navCustomStack} /></span>
        </div>
        <div
          style={{
            background: "#FFFB26",
            color: NIGHT,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 32px",
            fontFamily: "var(--font-mono)",
            fontWeight: 600,
            fontSize: 16,
            letterSpacing: "-0.02em",
          }}
        >
          <S value={t.hero.navTagline} />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            padding: "0 64px",
            fontFamily: "var(--font-mono)",
            fontWeight: 500,
            fontSize: 12,
            color: OLD,
          }}
        >
          <S value={t.hero.navDesign} />
        </div>
      </div>

      {/* Footer hero row — tags + retro buttons */}
      <div
        className="hero-footer"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
          padding: "16px 64px 24px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontFamily: "var(--font-mono)",
            fontWeight: 500,
            fontSize: 11,
            color: "rgba(233,230,212,0.48)",
          }}
        >
          <span
            style={{
              background: "rgba(31,31,27,0.64)",
              padding: "6px 12px",
            }}
          >
            <S value={t.hero.scrollDown} />
          </span>
          <span
            style={{
              background: "rgba(31,31,27,0.64)",
              padding: "6px 12px",
            }}
          >
            /
          </span>
          <span
            style={{
              background: "rgba(31,31,27,0.64)",
              padding: "6px 12px",
            }}
          >
            <S value={t.hero.pressSpace} />
          </span>
        </div>

        <div
          className="hero-cta-row"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <BrutalButton
            href="mailto:hello@90th.tech"
            size="sm"
            icon={<CalendarIcon />}
            onClick={() => beep("click")}
            onMouseEnter={() => beep("hover")}
          >
            <S value={t.hero.cta1} />
          </BrutalButton>
          <BrutalButton
            href="#work"
            size="sm"
            icon={<ArrowRightIcon />}
            onClick={() => beep("click")}
            onMouseEnter={() => beep("hover")}
          >
            <S value={t.hero.cta2} />
          </BrutalButton>
        </div>
      </div>

      <style>{`
        @media (max-width: 980px) {
          .hero-header {
            grid-template-columns: 1fr 1fr !important;
            padding: 12px 24px !important;
          }
          .hero-header > span:nth-child(n+3) { display: none !important; }
          .hero-navbar {
            grid-template-columns: 1fr !important;
          }
          .hero-navbar > div { padding: 12px 24px !important; }
          .hero-navbar > div:first-child,
          .hero-navbar > div:last-child { display: none !important; }
          .hero-visual { padding: 24px !important; }
          .hero-footer {
            flex-direction: column !important;
            align-items: flex-start !important;
            padding: 16px 24px 24px !important;
          }
        }
      `}</style>
    </section>
  );
}
