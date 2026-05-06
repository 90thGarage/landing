"use client";

import { useEffect, useRef, useState } from "react";
import { Beep } from "./sound";
import { useT } from "./i18n";
import { S } from "./Scramble";

const SCRAMBLE_CHARS =
  "!<>-_\\/[]{}—=+*^?#________ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function useScramble(targets: string[], dwell = 2400, scrambleMs = 700) {
  const [text, setText] = useState(targets[0] || "");
  const textRef = useRef(text);
  const firstRunRef = useRef(true);

  useEffect(() => {
    textRef.current = text;
  }, [text]);

  useEffect(() => {
    let raf = 0;
    let timeout: ReturnType<typeof setTimeout> | null = null;
    let alive = true;
    let idx = 0;

    const next = (current: string, target: string) => {
      const start = performance.now();
      const maxLen = Math.max(current.length, target.length);
      const queue: { from: string; to: string; startAt: number; endAt: number; char: string }[] =
        [];
      for (let i = 0; i < maxLen; i++) {
        const from = current[i] || " ";
        const to = target[i] || " ";
        const startAt = Math.floor(Math.random() * (scrambleMs * 0.4));
        const endAt =
          startAt + Math.floor(scrambleMs * 0.3 + Math.random() * scrambleMs * 0.5);
        queue.push({ from, to, startAt, endAt, char: "" });
      }
      const tick = (now: number) => {
        if (!alive) return;
        const elapsed = now - start;
        let out = "";
        let done = 0;
        for (let i = 0; i < queue.length; i++) {
          const q = queue[i];
          if (elapsed >= q.endAt) {
            done++;
            out += q.to;
          } else if (elapsed >= q.startAt) {
            if (!q.char || Math.random() < 0.3) {
              q.char =
                SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
            }
            out += q.char;
          } else {
            out += q.from;
          }
        }
        setText(out);
        if (done === queue.length) {
          timeout = setTimeout(() => {
            if (!alive) return;
            const ni = (idx + 1) % targets.length;
            const cur = targets[idx];
            idx = ni;
            next(cur, targets[ni]);
          }, dwell);
        } else {
          raf = requestAnimationFrame(tick);
        }
      };
      raf = requestAnimationFrame(tick);
    };

    if (firstRunRef.current) {
      firstRunRef.current = false;
      setText(targets[0] || "");
      timeout = setTimeout(() => {
        next(targets[0], targets[1 % targets.length]);
      }, dwell);
    } else {
      // Language toggled — scramble from the current frame to the new
      // targets[0] immediately, then resume the regular cycle.
      next(textRef.current, targets[0] || "");
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      if (timeout) clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targets.join("|")]);

  return text;
}

function Cursor() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setOn((v) => !v), 480);
    return () => clearInterval(id);
  }, []);
  return (
    <span
      style={{
        display: "inline-block",
        width: "0.55em",
        height: "0.85em",
        marginLeft: "0.08em",
        verticalAlign: "baseline",
        background: on ? "#FFFB26" : "transparent",
        transform: "translateY(0.05em)",
      }}
    />
  );
}

function Astronaut() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const cx = window.innerWidth * 0.7;
      const cy = window.innerHeight * 0.4;
      setPos({
        x: Math.max(-12, Math.min(12, (e.clientX - cx) / 40)),
        y: Math.max(-12, Math.min(12, (e.clientY - cy) / 40)),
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
        width: 360,
        height: 360,
        maxWidth: "100%",
        transform: `translate(${pos.x}px, ${pos.y}px)`,
        transition: "transform 200ms cubic-bezier(0.2,0,0,1)",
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
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(31,31,27,0.4) 1px, transparent 1px)",
          backgroundSize: "4px 4px",
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}

export function Hero({ beep }: { beep: Beep }) {
  const t = useT();
  const text = useScramble([...t.hero.scramble], 2600, 800);

  return (
    <section
      style={{
        position: "relative",
        minHeight: "100vh",
        padding: "64px 56px 80px",
        background: "#1F1F1B",
        color: "#E9E6D4",
        borderBottom: "1px solid rgba(233,230,212,0.08)",
        overflow: "hidden",
      }}
      className="hero-section"
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "rgba(233,230,212,0.5)",
          marginBottom: 80,
        }}
      >
        <span><S value={t.hero.indexLabel} /></span>
        <span><S value={t.hero.recorded} /></span>
        <span><S value={t.hero.location} /></span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 380px",
          gap: 64,
          alignItems: "center",
          maxWidth: 1640,
          margin: "0 auto",
        }}
        className="hero-grid"
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#FFFB26",
              marginBottom: 24,
            }}
          >
            <S value={t.hero.prompt} />
            <span style={{ color: "rgba(233,230,212,0.6)" }}>
              <S value={t.hero.promptValue} />
            </span>
          </div>

          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(64px, 9vw, 152px)",
              lineHeight: 0.86,
              letterSpacing: "-0.05em",
              margin: 0,
              textTransform: "uppercase",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "baseline" }}>
              <S value={t.hero.weBuild} />
              <Cursor />
            </span>
            <span
              className="hero-scramble"
              style={{
                display: "block",
                minHeight: "1em",
                color: "#E9E6D4",
                fontFamily: "var(--font-mono)",
                fontSize: "clamp(18px, 2.2vw, 34px)",
                lineHeight: 1.3,
                letterSpacing: "0.02em",
                fontWeight: 500,
                marginTop: 32,
                textTransform: "none",
                maxWidth: "100%",
              }}
            >
              <span
                className="hero-scramble-pill"
                style={{
                  background: "#FFFB26",
                  color: "#1F1F1B",
                  padding: "4px 10px",
                  whiteSpace: "pre",
                  display: "inline-block",
                  maxWidth: "100%",
                }}
              >
                {text}
              </span>
            </span>
          </h1>

          <div
            style={{
              marginTop: 64,
              display: "flex",
              gap: 48,
              alignItems: "baseline",
              fontFamily: "var(--font-mono)",
              fontSize: 13,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "rgba(233,230,212,0.7)",
              flexWrap: "wrap",
            }}
          >
            <div>
              <span style={{ color: "rgba(233,230,212,0.4)", marginRight: 8 }}>/01</span>
              <S value={t.hero.cat1} />
            </div>
            <div>
              <span style={{ color: "rgba(233,230,212,0.4)", marginRight: 8 }}>/02</span>
              <S value={t.hero.cat2} />
            </div>
            <div>
              <span style={{ color: "rgba(233,230,212,0.4)", marginRight: 8 }}>/03</span>
              <S value={t.hero.cat3} />
            </div>
            <div style={{ color: "#FFFB26" }}><S value={t.hero.tagline} /></div>
          </div>

          <div
            className="hero-cta-row"
            style={{
              marginTop: 56,
              display: "flex",
              gap: 12,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <a
              href="mailto:hello@90th.tech"
              onClick={() => beep("click")}
              onMouseEnter={() => beep("hover")}
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                padding: "14px 22px",
                background: "#FFFB26",
                color: "#1F1F1B",
                border: "1px solid #FFFB26",
                display: "inline-flex",
                gap: 12,
                alignItems: "center",
                textDecoration: "none",
              }}
            >
              <S value={t.hero.cta1} /> <span>→</span>
            </a>
            <a
              href="#work"
              onClick={() => beep("click")}
              onMouseEnter={() => beep("hover")}
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 600,
                fontSize: 13,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                padding: "14px 22px",
                background: "transparent",
                color: "#E9E6D4",
                border: "1px solid rgba(233,230,212,0.3)",
                textDecoration: "none",
              }}
            >
              <S value={t.hero.cta2} />
            </a>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <Astronaut />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 24,
          left: 56,
          right: 56,
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "rgba(233,230,212,0.35)",
        }}
      >
        <span><S value={t.hero.scroll} /></span>
        <span><S value={t.hero.version} /></span>
      </div>

      <style>{`
        @media (max-width: 980px) {
          .hero-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 760px) {
          .hero-section { padding: 32px 24px 80px !important; }
          .hero-cta-row {
            flex-direction: column !important;
            align-items: flex-start !important;
          }
          .hero-cta-row > a {
            width: auto;
          }
          .hero-scramble {
            font-size: clamp(12px, 3.6vw, 16px) !important;
            margin-top: 20px !important;
          }
          .hero-scramble-pill {
            white-space: normal !important;
            word-break: break-word;
          }
        }
      `}</style>
    </section>
  );
}
