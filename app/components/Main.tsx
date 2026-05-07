"use client";

import { useEffect, useRef, useState } from "react";
import { PixelCursor, PixelGridBg, RightRail } from "../components/Chrome";
import { Beep, useBeeper } from "../components/sound";
import { BrutalButton } from "../components/BrutalButton";

const SCRAMBLE_CHARS =
  "!<>-_\\/[]{}—=+*^?#________ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const HERO_SCRAMBLE = [
  "COSAS QUE FUNCIONAN DE VERDAD.",
  "WEBS QUE GANAN LA SEGUNDA VISITA.",
  "PRODUCTOS QUE LOS FUNDADORES USAN.",
  "EL EQUIPO DE DEV QUE TU AGENCIA NO TIENE.",
  "COSAS QUE FUNCIONAN DE VERDAD.",
];

function useHeroScramble(targets: string[], dwell = 2600, scrambleMs = 800) {
  const [text, setText] = useState(targets[0] || "");

  useEffect(() => {
    let raf = 0;
    let timeout: ReturnType<typeof setTimeout> | null = null;
    let alive = true;
    let idx = 0;

    const next = (current: string, target: string) => {
      const start = performance.now();
      const maxLen = Math.max(current.length, target.length);
      const queue: { from: string; to: string; startAt: number; endAt: number; char: string }[] = [];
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
        for (const q of queue) {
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

    setText(targets[0] || "");
    timeout = setTimeout(() => {
      next(targets[0], targets[1 % targets.length]);
    }, dwell);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      if (timeout) clearTimeout(timeout);
    };
  }, [targets, dwell, scrambleMs]);

  return text;
}

function HeroCursor() {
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

/* ──────────────────────────────────────────────────────────────────
   Tokens (used inline — design system only, no hard-coded variants)
   ────────────────────────────────────────────────────────────────── */
const C = {
  night: "#1F1F1B",
  oldWhite: "#E9E6D4",
  gold: "#FFFB26",
  apple: "#FF5837",
  blue: "#7DC3FF",
  night64: "rgba(31,31,27,0.64)",
  night32: "rgba(31,31,27,0.32)",
  night08: "rgba(31,31,27,0.08)",
  white64: "rgba(233,230,212,0.64)",
  white40: "rgba(233,230,212,0.4)",
  white20: "rgba(233,230,212,0.2)",
  white12: "rgba(233,230,212,0.12)",
  white08: "rgba(233,230,212,0.08)",
};

const NAV_LINKS = [
  { href: "#proceso", label: "Proceso" },
  { href: "#garantia", label: "Garantía" },
  { href: "#trabajo", label: "Trabajo" },
  { href: "#contacto", label: "Contacto" },
];

/* ──────────────────────────────────────────────────────────────────
   01 — NAV
   ────────────────────────────────────────────────────────────────── */
function Nav({ beep }: { beep: Beep }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className="v2-nav"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        padding: "20px 56px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 24,
        background: scrolled ? "rgba(18,18,15,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(16px) saturate(140%)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(16px) saturate(140%)" : "none",
        boxShadow: scrolled ? "0 1px 0 rgba(0,0,0,0.4)" : "none",
        borderBottom: scrolled
          ? `1px solid ${C.white08}`
          : "1px solid transparent",
        transition:
          "background 240ms ease, backdrop-filter 240ms ease, border-color 240ms ease",
      }}
    >
      <a
        href="#top"
        aria-label="90th — inicio"
        onMouseEnter={() => beep("hover")}
        onClick={(e) => {
          e.preventDefault();
          beep("click");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        style={{
          display: "inline-flex",
          alignItems: "center",
          lineHeight: 0,
          textDecoration: "none",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logos/logo-horizontal-white.svg"
          alt="90th"
          style={{ height: 22, width: "auto", display: "block" }}
        />
      </a>

      <div
        className="v2-nav-links"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 36,
        }}
      >
        {NAV_LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            onMouseEnter={() => beep("hover")}
            onClick={() => beep("click")}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: C.white64,
              textDecoration: "none",
            }}
          >
            {l.label}
          </a>
        ))}
        <BrutalButton
          href="#contacto"
          size="sm"
          onMouseEnter={() => beep("hover")}
          onClick={() => beep("click")}
        >
          Empezar
        </BrutalButton>
      </div>
    </nav>
  );
}

/* ──────────────────────────────────────────────────────────────────
   02 — HERO
   ────────────────────────────────────────────────────────────────── */
function Hero({ beep }: { beep: Beep }) {
  const scrambleText = useHeroScramble(HERO_SCRAMBLE);

  return (
    <section
      id="top"
      className="v2-hero"
      style={{
        position: "relative",
        minHeight: "calc(100vh - 88px)",
        padding: "32px 56px 40px",
        background: C.night,
        color: C.oldWhite,
        borderBottom: `1px solid ${C.white08}`,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Prompt line — V1 hero pattern */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: C.gold,
        }}
      >
        {"▸ PROMPT > "}
        <span style={{ color: C.white64 }}>./describe-90th-garage</span>
      </div>

      {/* Headline */}
      <h1
        className="v2-hero-h1"
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "clamp(56px, 8vw, 132px)",
          lineHeight: 0.86,
          letterSpacing: "-0.05em",
          margin: "96px 0 0",
          textTransform: "uppercase",
          maxWidth: "18ch",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "baseline" }}>
          CONSTRUIMOS
          <HeroCursor />
        </span>
        <span
          className="v2-hero-scramble"
          style={{
            display: "block",
            minHeight: "1em",
            color: C.oldWhite,
            fontFamily: "var(--font-mono)",
            fontSize: "clamp(16px, 2vw, 30px)",
            lineHeight: 1.3,
            letterSpacing: "0.02em",
            fontWeight: 500,
            marginTop: 28,
            textTransform: "none",
            maxWidth: "100%",
          }}
        >
          <span
            className="v2-hero-scramble-pill"
            style={{
              background: C.gold,
              color: C.night,
              padding: "4px 10px",
              whiteSpace: "pre",
              display: "inline-block",
              maxWidth: "100%",
            }}
          >
            {scrambleText}
          </span>
        </span>
      </h1>

      {/* Sub */}
      <p
        style={{
          marginTop: 40,
          maxWidth: 640,
          fontFamily: "var(--font-mono)",
          fontSize: 16,
          lineHeight: 1.55,
          color: C.white64,
        }}
      >
        14 días. Stack a medida. Diseño que distingue.
      </p>

      {/* CTAs */}
      <div
        className="v2-hero-ctas"
        style={{
          marginTop: 40,
          display: "flex",
          gap: 16,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <BrutalButton
          href="#contacto"
          size="md"
          onMouseEnter={() => beep("hover")}
          onClick={() => beep("click")}
        >
          Quiero mi website
        </BrutalButton>
        <a
          href="#proceso"
          onMouseEnter={() => beep("hover")}
          onClick={() => beep("click")}
          style={{
            fontFamily: "var(--font-mono)",
            fontWeight: 600,
            fontSize: 13,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: C.oldWhite,
            textDecoration: "underline",
            textUnderlineOffset: 6,
            textDecorationThickness: 1,
            textDecorationColor: C.white40,
          }}
        >
          Cómo trabajamos
        </a>
      </div>

      {/* Stats — pinned al bottom del hero */}
      <div
        style={{
          marginTop: "auto",
          paddingTop: 24,
          borderTop: `1px solid ${C.white12}`,
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 24,
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: C.white40,
        }}
        className="v2-hero-stats"
      >
        <div>40+ proyectos</div>
        <div>14 días entrega</div>
        <div>60% garantizado</div>
        <div>Framer · Next.js · Custom</div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   04 — THE OFFER
   ────────────────────────────────────────────────────────────────── */
function Offer() {
  const features = [
    "Briefing estratégico profundo",
    "Diseño custom que te distingue",
    "Stack elegido para tu proyecto",
    "Framer, Next.js o custom code",
    "Deploy y handoff completo",
    "Garantía activa durante todo el proceso",
  ];

  return (
    <section
      style={{
        background: C.gold,
        color: C.night,
        padding: "120px 56px",
        borderTop: `1px solid ${C.night}`,
        borderBottom: `1px solid ${C.night}`,
      }}
      className="v2-offer"
    >
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: C.night,
          fontWeight: 700,
          marginBottom: 48,
        }}
      >
        {"// 01 — LA OFERTA"}
      </div>

      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "clamp(24px, 2.8vw, 48px)",
          lineHeight: 0.98,
          letterSpacing: "-0.025em",
          margin: 0,
          maxWidth: "16ch",
          textTransform: "uppercase",
        }}
      >
        Una web de primera.
        <br />
        En 14 días.
        <br />
        <span
          style={{
            background: C.night,
            color: C.gold,
            padding: "2px 14px",
            display: "inline-block",
            marginTop: 6,
          }}
        >
          Sin vueltas.
        </span>
      </h2>

      <p
        style={{
          marginTop: 48,
          maxWidth: 680,
          fontFamily: "var(--font-mono)",
          fontSize: 16,
          lineHeight: 1.55,
          color: C.night64,
        }}
      >
        Precio fijo. Timeline fijo. Diseño custom. Sin presupuestos eternos, sin
        revisiones infinitas. Primero te entendemos, después construimos
        exactamente lo que tu empresa necesita para diferenciarse.
      </p>

      <ol
        className="v2-offer-list"
        style={{
          marginTop: 64,
          padding: 0,
          listStyle: "none",
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "20px 48px",
          maxWidth: 980,
        }}
      >
        {features.map((f, i) => (
          <li
            key={f}
            style={{
              display: "grid",
              gridTemplateColumns: "44px 1fr",
              alignItems: "baseline",
              gap: 12,
              fontFamily: "var(--font-mono)",
              fontSize: 14,
              letterSpacing: "0.04em",
              color: C.night,
              borderTop: `1px solid ${C.night32}`,
              paddingTop: 14,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: C.night64,
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span>{f}</span>
          </li>
        ))}
      </ol>

    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   05 — PROCESS
   ────────────────────────────────────────────────────────────────── */
type Step = {
  days: string;
  title: string;
  body: string;
  callout?: string;
  deliverable: string;
};

const STEPS: Step[] = [
  {
    days: "Días 1–2",
    title: "Brief & Estrategia",
    body: "Llamada de kickoff profunda. Entendemos tu negocio, tu competencia y tu objetivo real. Definimos posicionamiento, mensaje y referencias visuales.",
    callout:
      "Si en este punto sentís que no hacemos fit, activás la garantía: te devolvemos el 60% sin preguntas.",
    deliverable: "Mapa de estrategia + referencias aprobadas",
  },
  {
    days: "Días 3–5",
    title: "Diseño & Stack",
    body: "Diseño de primera en Figma. No templates. No AI genérico. Elegimos el stack: Framer, Next.js, Webflow o custom code.",
    callout: "Si el approach no va para donde querés, la garantía sigue activa.",
    deliverable: "Diseño completo aprobado + arquitectura técnica",
  },
  {
    days: "Días 6–11",
    title: "Build & Desarrollo",
    body: "Implementación con código limpio, responsive en todos los dispositivos. Formularios, analytics, SEO base y Open Graph.",
    deliverable: "Sitio en staging para revisión",
  },
  {
    days: "Días 12–14",
    title: "Deploy & Handoff",
    body: "Ajustes finales, QA completo. Tu sitio en producción con documentación, accesos y video walkthrough.",
    deliverable: "Tu web live + todos los accesos",
  },
];

function Process() {
  return (
    <section
      id="proceso"
      style={{
        background: C.night,
        color: C.oldWhite,
        padding: "120px 56px 40px",
        borderBottom: `1px solid ${C.white08}`,
      }}
      className="v2-process"
    >
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: C.gold,
          fontWeight: 700,
          marginBottom: 48,
        }}
      >
        {"// 02 — CÓMO TRABAJAMOS"}
      </div>

      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "clamp(24px, 3vw, 50px)",
          lineHeight: 0.98,
          letterSpacing: "-0.025em",
          margin: 0,
          maxWidth: "12ch",
          textTransform: "uppercase",
        }}
      >
        Entendemos.
        <br />
        Diseñamos.
        <br />
        <span
          style={{
            background: C.gold,
            color: C.night,
            padding: "2px 14px",
            display: "inline-block",
            marginTop: 6,
          }}
        >
          Lanzamos.
        </span>
      </h2>

      <p
        style={{
          marginTop: 40,
          maxWidth: 640,
          fontFamily: "var(--font-mono)",
          fontSize: 16,
          lineHeight: 1.55,
          color: C.white64,
        }}
      >
        No arrancamos en Figma. Arrancamos entendiéndote. Tu mercado, tu cliente,
        qué te hace diferente. La estrategia viene antes que los pixels.
      </p>

      <div
        style={{
          marginTop: 88,
          borderTop: `1px solid ${C.white12}`,
        }}
      >
        {STEPS.map((step, i) => (
          <div
            key={step.title}
            className="v2-step"
            style={{
              position: "relative",
              borderBottom: `1px solid ${C.white12}`,
              padding: "40px 0",
              display: "grid",
              gridTemplateColumns: "minmax(180px, 240px) minmax(0, 1fr) minmax(220px, 320px)",
              gap: 48,
              alignItems: "start",
              transition: "background 200ms ease",
            }}
          >
            <span
              aria-hidden
              className="v2-step-ghost"
              style={{
                position: "absolute",
                top: "50%",
                right: 32,
                transform: "translateY(-50%)",
                fontFamily: "var(--font-display)",
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: "clamp(60px, 9vw, 140px)",
                lineHeight: 1,
                letterSpacing: "-0.03em",
                color: C.white08,
                pointerEvents: "none",
                userSelect: "none",
                transition: "color 240ms ease",
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>

            <div
              style={{
                position: "relative",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: C.gold,
              }}
            >
              {step.days}
            </div>

            <div style={{ position: "relative" }}>
              <h3
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: "clamp(28px, 3.4vw, 44px)",
                  lineHeight: 1.05,
                  letterSpacing: "-0.025em",
                }}
              >
                {step.title}
              </h3>
              <p
                style={{
                  marginTop: 16,
                  fontFamily: "var(--font-mono)",
                  fontSize: 15,
                  lineHeight: 1.55,
                  color: C.white64,
                  maxWidth: 620,
                }}
              >
                {step.body}
              </p>
              {step.callout ? (
                <div
                  style={{
                    marginTop: 20,
                    paddingLeft: 16,
                    borderLeft: `2px solid ${C.gold}`,
                    fontFamily: "var(--font-mono)",
                    fontSize: 13,
                    fontStyle: "italic",
                    lineHeight: 1.5,
                    color: C.white64,
                    maxWidth: 580,
                  }}
                >
                  {step.callout}
                </div>
              ) : null}
            </div>

            <div
              style={{
                position: "relative",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: C.white40,
                paddingTop: 6,
              }}
            >
              <div style={{ marginBottom: 8 }}>Entregable</div>
              <div style={{ color: C.gold, letterSpacing: "0.04em", textTransform: "none", fontSize: 14, lineHeight: 1.4 }}>
                {step.deliverable}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   06 — GUARANTEE
   ────────────────────────────────────────────────────────────────── */
function GCorner({ x, y }: { x: "l" | "r"; y: "t" | "b" }) {
  const top = y === "t" ? -7 : "auto";
  const bottom = y === "b" ? -7 : "auto";
  const left = x === "l" ? -7 : "auto";
  const right = x === "r" ? -7 : "auto";
  return (
    <span
      aria-hidden
      style={{
        position: "absolute",
        top,
        bottom,
        left,
        right,
        width: 14,
        height: 14,
        color: C.gold,
        fontFamily: "var(--font-mono)",
        fontWeight: 700,
        fontSize: 18,
        lineHeight: "14px",
        textAlign: "center",
        userSelect: "none",
        pointerEvents: "none",
      }}
    >
      +
    </span>
  );
}

const GUARANTEE_SPEC: { k: string; v: string }[] = [
  { k: "Trigger", v: "Tu llamada · día 1+" },
  { k: "Proceso", v: "Email · sin formularios" },
  { k: "Timing", v: "≤ 24 h · MON–FRI" },
  { k: "Cobertura", v: "Brief, diseño, build" },
  { k: "Reembolso", v: "60% · transferencia" },
  { k: "Letra chica", v: "No hay" },
];

function Guarantee() {
  return (
    <section
      id="garantia"
      style={{
        position: "relative",
        background: "#0E0E0B",
        color: C.oldWhite,
        padding: "120px 56px",
        overflow: "hidden",
        backgroundImage: `repeating-linear-gradient(45deg, ${C.white08} 0 1px, transparent 1px 14px)`,
      }}
      className="v2-guarantee"
    >
      <div
        style={{
          position: "relative",
          maxWidth: 1180,
          margin: "0 auto",
        }}
        className="v2-guarantee-stack"
      >
        {/* Backplate — gold paper offset to mimic stacked card */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            transform: "translate(14px, 14px)",
            background: C.gold,
            border: `2px solid ${C.gold}`,
          }}
        />
        {/* Secondary thin offset line for extra depth */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            transform: "translate(7px, 7px)",
            border: `1px solid ${C.white20}`,
          }}
        />

        <div
          className="v2-guarantee-frame"
          style={{
            position: "relative",
            background: "#0E0E0B",
            border: `3px solid ${C.gold}`,
            padding: 0,
          }}
        >
          <GCorner x="l" y="t" />
          <GCorner x="r" y="t" />
          <GCorner x="l" y="b" />
          <GCorner x="r" y="b" />

          {/* Header — terminal/file stripe */}
          <header
            className="v2-guarantee-header"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              padding: "12px 22px",
              borderBottom: `2px solid ${C.gold}`,
              background: C.gold,
              color: C.night,
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
            }}
          >
            <span>policy_60.txt</span>
            <span style={{ display: "inline-flex", gap: 14, alignItems: "center" }}>
              <span style={{ opacity: 0.7 }}>SIGNED · 2026</span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  background: C.night,
                  color: C.gold,
                  padding: "3px 10px",
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    background: C.gold,
                    display: "inline-block",
                    animation: "v2-pulse 1.6s ease-in-out infinite",
                  }}
                />
                ACTIVE
              </span>
            </span>
          </header>

          {/* Body grid */}
          <div
            className="v2-guarantee-body"
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1.05fr) minmax(0, 1fr)",
              gap: 0,
            }}
          >
            {/* LEFT — huge 60% block */}
            <div
              className="v2-guarantee-left"
              style={{
                position: "relative",
                padding: "56px 40px 48px",
                borderRight: `2px solid ${C.gold}`,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.28em",
                  textTransform: "uppercase",
                  color: C.white40,
                  marginBottom: 12,
                }}
              >
                [ REFUND-60 / NO-QUESTIONS ]
              </div>

              <div
                className="v2-guarantee-num"
                style={{
                  position: "relative",
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: "clamp(96px, 13vw, 180px)",
                  lineHeight: 0.85,
                  letterSpacing: "-0.05em",
                  color: C.gold,
                  marginLeft: "-0.02em",
                  textShadow: `5px 5px 0 ${C.night}`,
                }}
              >
                60<span style={{ color: C.oldWhite }}>%</span>
              </div>

              {/* tape strip */}
              <div
                style={{
                  marginTop: 28,
                  background: C.gold,
                  color: C.night,
                  padding: "8px 14px",
                  display: "inline-flex",
                  gap: 18,
                  alignItems: "center",
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: "0.24em",
                  textTransform: "uppercase",
                  transform: "rotate(-1.2deg)",
                  boxShadow: `4px 4px 0 ${C.night}`,
                }}
              >
                <span>NO B.S.</span>
                <span style={{ opacity: 0.55 }}>·</span>
                <span>NO FORMS</span>
                <span style={{ opacity: 0.55 }}>·</span>
                <span>NO DRAMA</span>
              </div>

              {/* Vertical side-rail */}
              <div
                aria-hidden
                className="v2-guarantee-rail"
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  right: 0,
                  width: 28,
                  borderLeft: `1px solid ${C.white12}`,
                  background: `repeating-linear-gradient(0deg, ${C.gold} 0 2px, transparent 2px 12px)`,
                  opacity: 0.7,
                }}
              />
            </div>

            {/* RIGHT — copy + spec sheet */}
            <div
              className="v2-guarantee-right"
              style={{
                padding: "56px 44px 48px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: "clamp(28px, 3.2vw, 46px)",
                  lineHeight: 0.98,
                  letterSpacing: "-0.025em",
                  textTransform: "uppercase",
                  maxWidth: "16ch",
                }}
              >
                Si no vamos
                <br />
                para donde
                <br />
                <span
                  style={{
                    background: C.gold,
                    color: C.night,
                    padding: "2px 14px",
                    display: "inline-block",
                    boxShadow: `4px 4px 0 ${C.oldWhite}`,
                  }}
                >
                  vos querés.
                </span>
              </h2>

              <p
                style={{
                  marginTop: 28,
                  fontFamily: "var(--font-mono)",
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: C.white64,
                  maxWidth: "44ch",
                  borderLeft: `2px solid ${C.gold}`,
                  paddingLeft: 14,
                }}
              >
                La garantía no empieza cuando terminamos. Empieza desde el día
                uno. Si en el proceso sentís que el diseño no representa lo que
                querés — te reembolsamos el 60%. Sin formularios. Sin proceso
                burocrático. Sin drama.
              </p>

              {/* Spec sheet */}
              <dl
                className="v2-guarantee-spec"
                style={{
                  marginTop: 36,
                  padding: "20px 0 8px",
                  borderTop: `1px dashed ${C.white20}`,
                  borderBottom: `1px dashed ${C.white20}`,
                  display: "grid",
                  gridTemplateColumns: "1fr",
                  gap: 0,
                }}
              >
                {GUARANTEE_SPEC.map((row) => (
                  <div
                    key={row.k}
                    className="v2-guarantee-row"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(110px, 26%) 1fr auto",
                      alignItems: "baseline",
                      gap: 10,
                      padding: "8px 0",
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      letterSpacing: "0.04em",
                      color: C.oldWhite,
                    }}
                  >
                    <dt
                      style={{
                        fontWeight: 700,
                        letterSpacing: "0.18em",
                        textTransform: "uppercase",
                        color: C.gold,
                        fontSize: 10,
                      }}
                    >
                      {row.k}
                    </dt>
                    <span
                      aria-hidden
                      style={{
                        borderTop: `1px dotted ${C.white20}`,
                        transform: "translateY(-3px)",
                      }}
                    />
                    <dd
                      style={{
                        margin: 0,
                        textAlign: "right",
                        color: C.oldWhite,
                      }}
                    >
                      {row.v}
                    </dd>
                  </div>
                ))}
              </dl>

              <p
                style={{
                  marginTop: 24,
                  fontFamily: "var(--font-mono)",
                  fontStyle: "italic",
                  fontSize: 12,
                  lineHeight: 1.55,
                  color: C.white40,
                  maxWidth: "52ch",
                }}
              >
                Esta no es una promesa de marketing. Es una apuesta real porque
                sabemos lo que hacemos.
              </p>
            </div>
          </div>

          {/* Footer barcode-ish strip */}
          <footer
            className="v2-guarantee-foot"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              padding: "10px 22px",
              borderTop: `2px solid ${C.gold}`,
              background: C.night,
              color: C.gold,
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.28em",
              textTransform: "uppercase",
            }}
          >
            <span>// 90TH-WARRANTY · V1.0</span>
            <span
              aria-hidden
              style={{
                flex: 1,
                margin: "0 18px",
                height: 14,
                backgroundImage: `repeating-linear-gradient(90deg, ${C.gold} 0 2px, transparent 2px 5px, ${C.gold} 5px 6px, transparent 6px 11px)`,
              }}
            />
            <span>CHK · 0x90TH</span>
          </footer>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   07 — DIFFERENTIATORS
   ────────────────────────────────────────────────────────────────── */
type DiffIconName =
  | "spark"
  | "bolt"
  | "target"
  | "dialog"
  | "clock"
  | "shield";

function DiffIcon({ name, size = 28 }: { name: DiffIconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    shapeRendering: "crispEdges" as const,
    style: { display: "block" as const },
  };
  switch (name) {
    case "spark":
      return (
        <svg {...common}>
          <rect x="11" y="0" width="2" height="24" />
          <rect x="0" y="11" width="24" height="2" />
          <rect x="4" y="4" width="2" height="2" />
          <rect x="6" y="6" width="2" height="2" />
          <rect x="18" y="18" width="2" height="2" />
          <rect x="16" y="16" width="2" height="2" />
          <rect x="4" y="18" width="2" height="2" />
          <rect x="6" y="16" width="2" height="2" />
          <rect x="18" y="4" width="2" height="2" />
          <rect x="16" y="6" width="2" height="2" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <polygon points="14,1 3,14 11,14 9,23 21,10 13,10 16,1" />
        </svg>
      );
    case "target":
      return (
        <svg {...common}>
          <path
            d="M1 1 H23 V23 H1 Z M1 1 V3 H21 V21 H3 V3 H1 Z"
            fillRule="evenodd"
          />
          <path
            d="M6 6 H18 V18 H6 Z M6 6 V8 H16 V16 H8 V8 H6 Z"
            fillRule="evenodd"
          />
          <rect x="11" y="11" width="2" height="2" />
        </svg>
      );
    case "dialog":
      return (
        <svg {...common}>
          <path
            d="M1 2 H23 V18 H13 L8 23 V18 H1 Z M1 2 V4 H21 V16 H12 L10 18 V16 H3 V4 H1 Z"
            fillRule="evenodd"
          />
          <rect x="6" y="9" width="2" height="2" />
          <rect x="11" y="9" width="2" height="2" />
          <rect x="16" y="9" width="2" height="2" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <path
            d="M1 1 H23 V23 H1 Z M1 1 V3 H21 V21 H3 V3 H1 Z"
            fillRule="evenodd"
          />
          <rect x="11" y="5" width="2" height="8" />
          <rect x="11" y="11" width="7" height="2" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <polygon points="12,1 2,4 2,12 12,23 22,12 22,4" />
        </svg>
      );
  }
}

type Diff = { icon: DiffIconName; title: string; body: string };
const DIFFS: Diff[] = [
  {
    icon: "spark",
    title: "Diseño que diferencia",
    body: "No usamos templates. Diseñamos desde cero para que cuando alguien entre a tu sitio, sepa inmediatamente que está ante algo serio.",
  },
  {
    icon: "bolt",
    title: "El stack correcto para vos",
    body: "No hay un solo camino. Evaluamos tu proyecto y elegimos entre Framer, Next.js, Webflow o custom code según lo que necesitás.",
  },
  {
    icon: "target",
    title: "Orientado a convertir",
    body: "Una web linda que no convierte es un costo. Cada sección y cada CTA está pensado para convertir visitantes en leads reales.",
  },
  {
    icon: "dialog",
    title: "Te entendemos antes de diseñar",
    body: "Antes de abrir Figma, entendemos tu negocio y qué te hace distinto. La estrategia antes que los pixels.",
  },
  {
    icon: "clock",
    title: "14 días, en serio",
    body: "Sin proyectos eternos. Timeline claro desde el día uno. Sabés exactamente dónde estamos en cada momento.",
  },
  {
    icon: "shield",
    title: "Garantía desde el proceso",
    body: "60% de reembolso si durante el proceso no vemos que vamos en la dirección correcta. No al final. Desde adentro.",
  },
];

function Differentiators() {
  return (
    <section
      style={{
        background: C.night,
        color: C.oldWhite,
        padding: "120px 56px",
        borderTop: `1px solid ${C.white08}`,
        borderBottom: `1px solid ${C.white08}`,
      }}
      className="v2-diffs"
    >
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: C.gold,
          fontWeight: 700,
          marginBottom: 48,
        }}
      >
        {"// 03 — POR QUÉ NOSOTROS"}
      </div>

      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "clamp(24px, 3vw, 50px)",
          lineHeight: 0.98,
          letterSpacing: "-0.025em",
          margin: 0,
          maxWidth: "14ch",
          textTransform: "uppercase",
        }}
      >
        No todas las webs
        <br />
        <span
          style={{
            background: C.gold,
            color: C.night,
            padding: "2px 14px",
            display: "inline-block",
            marginTop: 6,
          }}
        >
          son iguales.
        </span>
      </h2>

      <p
        style={{
          marginTop: 32,
          maxWidth: 580,
          fontFamily: "var(--font-mono)",
          fontSize: 16,
          lineHeight: 1.55,
          color: C.white64,
        }}
      >
        La mayoría se ven igual porque las hicieron igual. Las nuestras no.
      </p>

      <div
        className="v2-diffs-grid"
        style={{
          marginTop: 80,
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 0,
          borderTop: `1px solid ${C.white12}`,
          borderLeft: `1px solid ${C.white12}`,
        }}
      >
        {DIFFS.map((d, i) => (
          <article
            key={d.title}
            className="v2-diff-card"
            style={{
              borderRight: `1px solid ${C.white12}`,
              borderBottom: `1px solid ${C.white12}`,
              position: "relative",
              transition: "background 160ms ease",
            }}
          >
            <header
              className="v2-diff-head"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 24px",
                borderBottom: `1px solid ${C.white12}`,
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: C.white40,
                transition:
                  "color 160ms ease, border-color 160ms ease",
              }}
            >
              <span>{`// ${String(i + 1).padStart(2, "0")}`}</span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span
                  className="v2-diff-dot"
                  style={{
                    width: 7,
                    height: 7,
                    background: C.gold,
                    display: "inline-block",
                    transition: "background 160ms ease",
                  }}
                />
                ITEM
              </span>
            </header>

            <div
              className="v2-diff-body"
              style={{ padding: "36px 24px 40px" }}
            >
              <div
                className="v2-diff-icon"
                style={{
                  color: C.gold,
                  marginBottom: 28,
                  transition: "color 160ms ease",
                }}
              >
                <DiffIcon name={d.icon} size={44} />
              </div>

              <h3
                className="v2-diff-title"
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 22,
                  lineHeight: 1.05,
                  letterSpacing: "-0.02em",
                  textTransform: "uppercase",
                  color: C.oldWhite,
                  transition: "color 160ms ease",
                }}
              >
                {d.title}.
              </h3>

              <div
                className="v2-diff-rule"
                style={{
                  marginTop: 24,
                  width: 56,
                  height: 3,
                  background: C.gold,
                  transition: "background 160ms ease, width 200ms ease",
                }}
              />

              <p
                className="v2-diff-text"
                style={{
                  marginTop: 24,
                  fontFamily: "var(--font-mono)",
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: C.white64,
                  transition: "color 160ms ease",
                }}
              >
                {d.body}
              </p>

              <div
                className="v2-diff-foot"
                style={{
                  marginTop: 28,
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.24em",
                  textTransform: "uppercase",
                  color: C.white40,
                  transition: "color 160ms ease",
                }}
              >
                [ SPEC.{String(i + 1).padStart(2, "0")} ]
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   08 — CASE STUDIES
   ────────────────────────────────────────────────────────────────── */
type Case = {
  image: string;
  rubro: string;
  proyecto: string;
  href: string;
};
const CASES: Case[] = [
  {
    image: "/projects/infomanager.jpg",
    rubro: "SaaS · Tech",
    proyecto: "Infomanager",
    href: "https://www.infomanager.com.ar/",
  },
  {
    image: "/projects/romar.jpg",
    rubro: "Holding · B2B",
    proyecto: "Grupo Romar",
    href: "https://gruporomar.com.ar/",
  },
  {
    image: "/projects/garcia-hamilton.jpg",
    rubro: "Inmobiliaria",
    proyecto: "García Hamilton",
    href: "https://www.ghamilton.com.ar/",
  },
  {
    image: "/projects/terraflos.jpg",
    rubro: "B2B · Industrial",
    proyecto: "Terraflos",
    href: "https://www.terraflos.com/",
  },
];

function Cases({ beep }: { beep: Beep }) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".v2-case-card");
    const step = (card?.offsetWidth ?? 360) + 0; // borders shared, no gap
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section
      id="trabajo"
      style={{
        background: C.night,
        color: C.oldWhite,
        padding: "120px 0 120px 56px",
      }}
      className="v2-cases"
    >
      <div
        style={{
          paddingRight: 56,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 32,
          flexWrap: "wrap",
        }}
        className="v2-cases-header"
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: C.gold,
              fontWeight: 700,
              marginBottom: 48,
            }}
          >
            {"// 04 — TRABAJO REAL"}
          </div>

          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(24px, 3vw, 50px)",
              lineHeight: 0.98,
              letterSpacing: "-0.025em",
              margin: 0,
              textTransform: "uppercase",
            }}
          >
            Resultados{" "}
            <span
              style={{
                background: C.gold,
                color: C.night,
                padding: "2px 14px",
                display: "inline-block",
              }}
            >
              reales.
            </span>
          </h2>

          <p
            style={{
              marginTop: 32,
              maxWidth: 520,
              fontFamily: "var(--font-mono)",
              fontSize: 16,
              lineHeight: 1.55,
              color: C.white64,
            }}
          >
            Algunos proyectos que lanzamos en los últimos meses.
          </p>
        </div>

        <div
          className="v2-cases-nav"
          style={{ display: "flex", gap: 0, marginBottom: 4 }}
          aria-label="Navegar trabajos"
        >
          <button
            type="button"
            aria-label="Anterior"
            onMouseEnter={() => beep("hover")}
            onClick={() => {
              beep("click");
              scrollBy(-1);
            }}
            className="v2-cases-nav-btn"
            style={{
              width: 56,
              height: 56,
              border: `1px solid ${C.white12}`,
              background: "transparent",
              color: C.oldWhite,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "var(--font-mono)",
              fontSize: 18,
              padding: 0,
              transition: "background 160ms ease, color 160ms ease, border-color 160ms ease",
            }}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Siguiente"
            onMouseEnter={() => beep("hover")}
            onClick={() => {
              beep("click");
              scrollBy(1);
            }}
            className="v2-cases-nav-btn"
            style={{
              width: 56,
              height: 56,
              border: `1px solid ${C.white12}`,
              borderLeft: "none",
              background: "transparent",
              color: C.oldWhite,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "var(--font-mono)",
              fontSize: 18,
              padding: 0,
              transition: "background 160ms ease, color 160ms ease, border-color 160ms ease",
            }}
          >
            →
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="v2-cases-scroller"
        style={{
          marginTop: 72,
          display: "flex",
          flexDirection: "row",
          overflowX: "auto",
          overflowY: "hidden",
          scrollSnapType: "x mandatory",
          scrollPaddingLeft: 0,
          borderTop: `1px solid ${C.white12}`,
          borderBottom: `1px solid ${C.white12}`,
          paddingRight: 56,
        }}
      >
        {CASES.map((c, i) => (
          <a
            key={c.proyecto}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => beep("hover")}
            onClick={() => beep("click")}
            onMouseMove={(e) => {
              const el = e.currentTarget;
              const visual = el.querySelector<HTMLElement>(".v2-case-visual");
              if (!visual) return;
              const r = visual.getBoundingClientRect();
              const nx = (e.clientX - r.left) / r.width - 0.5;
              const ny = (e.clientY - r.top) / r.height - 0.5;
              const max = 18;
              visual.style.setProperty("--mx", `${(-nx * max).toFixed(2)}px`);
              visual.style.setProperty("--my", `${(-ny * max).toFixed(2)}px`);
            }}
            onMouseLeave={(e) => {
              const visual = e.currentTarget.querySelector<HTMLElement>(".v2-case-visual");
              if (!visual) return;
              visual.style.setProperty("--mx", "0px");
              visual.style.setProperty("--my", "0px");
            }}
            className="v2-case-card"
            style={{
              flex: "none",
              width: "clamp(280px, 30vw, 380px)",
              scrollSnapAlign: "start",
              borderRight: `1px solid ${C.white12}`,
              borderLeft: i === 0 ? `1px solid ${C.white12}` : "none",
              display: "flex",
              flexDirection: "column",
              position: "relative",
              textDecoration: "none",
              color: "inherit",
              transition: "background 160ms ease",
            }}
          >
            <header
              className="v2-case-head"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 24px",
                borderBottom: `1px solid ${C.white12}`,
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: C.white40,
                transition: "color 160ms ease, border-color 160ms ease",
              }}
            >
              <span>{`// ${String(i + 1).padStart(2, "0")}`}</span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span
                  className="v2-case-dot"
                  style={{
                    width: 7,
                    height: 7,
                    background: C.gold,
                    display: "inline-block",
                    transition: "background 160ms ease",
                  }}
                />
                LIVE
              </span>
            </header>

            <div
              className="v2-case-visual"
              style={{
                aspectRatio: "5 / 3",
                position: "relative",
                borderBottom: `1px solid ${C.white12}`,
                overflow: "hidden",
                transition: "border-color 160ms ease",
              }}
            >
              <div
                aria-hidden
                className="v2-case-image"
                style={{
                  position: "absolute",
                  inset: "-8%",
                  backgroundImage: `url(${c.image})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  imageRendering: "pixelated",
                  transform:
                    "translate3d(var(--mx, 0px), var(--my, 0px), 0) scale(1.08)",
                  transition:
                    "transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1), filter 200ms ease",
                  willChange: "transform",
                }}
              />
            </div>

            <div
              className="v2-case-body"
              style={{
                padding: "28px 24px 32px",
                display: "flex",
                flexDirection: "column",
                flex: 1,
              }}
            >
              <div
                className="v2-case-rubro"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  color: C.white40,
                  marginBottom: 14,
                  transition: "color 160ms ease",
                }}
              >
                {c.rubro}
              </div>

              <h3
                className="v2-case-title"
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 24,
                  lineHeight: 1.05,
                  letterSpacing: "-0.02em",
                  textTransform: "uppercase",
                  color: C.oldWhite,
                  transition: "color 160ms ease",
                }}
              >
                {c.proyecto}.
              </h3>

              <div
                className="v2-case-rule"
                style={{
                  marginTop: 20,
                  width: 56,
                  height: 3,
                  background: C.gold,
                  transition: "background 160ms ease, width 200ms ease",
                }}
              />

              <div
                className="v2-case-foot"
                style={{
                  marginTop: "auto",
                  paddingTop: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.24em",
                  textTransform: "uppercase",
                  color: C.white40,
                  transition: "color 160ms ease",
                }}
              >
                <span>[ CASE.{String(i + 1).padStart(2, "0")} ]</span>
                <span aria-hidden>↗</span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   09 — FINAL CTA
   ────────────────────────────────────────────────────────────────── */
function FinalCTA({ beep }: { beep: Beep }) {
  return (
    <section
      id="contacto"
      style={{
        background: C.oldWhite,
        color: C.night,
        padding: "160px 56px",
        textAlign: "center",
        borderTop: `1px solid ${C.night08}`,
        borderBottom: `1px solid ${C.night08}`,
      }}
      className="v2-final"
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 14px",
          border: `1px solid ${C.night32}`,
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: C.night64,
          marginBottom: 56,
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            background: C.apple,
            display: "inline-block",
            animation: "v2-pulse 1.6s ease-in-out infinite",
          }}
        />
        2 slots disponibles · Junio 2026
      </div>

      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "clamp(24px, 3vw, 50px)",
          lineHeight: 0.98,
          letterSpacing: "-0.025em",
          margin: "0 auto",
          maxWidth: "20ch",
          textTransform: "uppercase",
        }}
      >
        Estás a 14 días de tener la web que tu empresa{" "}
        <span
          style={{
            background: C.apple,
            color: C.oldWhite,
            padding: "2px 14px",
            display: "inline-block",
          }}
        >
          merece.
        </span>
      </h2>

      <p
        style={{
          margin: "40px auto 0",
          maxWidth: 620,
          fontFamily: "var(--font-mono)",
          fontSize: 16,
          lineHeight: 1.6,
          color: C.night64,
        }}
      >
        Contanos tu proyecto. Lo escuchamos, lo analizamos y en menos de 24
        horas te damos un diagnóstico honesto y gratuito. Sin compromiso. Sin
        venderte nada que no necesitás.
      </p>

      <div style={{ marginTop: 56, display: "inline-flex", justifyContent: "center" }}>
        <BrutalButton
          href="mailto:hello@90th.tech"
          size="lg"
          onMouseEnter={() => beep("hover")}
          onClick={() => beep("ok")}
        >
          Quiero mi diagnóstico gratis
        </BrutalButton>
      </div>

      <div
        style={{
          marginTop: 36,
          display: "flex",
          gap: 32,
          justifyContent: "center",
          flexWrap: "wrap",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: C.night64,
        }}
      >
        <span>Respondemos en menos de 24 horas</span>
        <span>Diagnóstico 100% gratuito</span>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   10 — FOOTER
   ────────────────────────────────────────────────────────────────── */
function FooterV2() {
  return (
    <footer
      style={{
        background: C.night,
        color: C.oldWhite,
        borderTop: `1px solid ${C.white12}`,
        padding: "32px 56px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 24,
        flexWrap: "wrap",
      }}
      className="v2-footer"
    >
      <div style={{ lineHeight: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logos/logo-horizontal-white.svg"
          alt="90th"
          style={{ height: 20, width: "auto", display: "block" }}
        />
      </div>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: C.white40,
        }}
      >
        © 2026 90th · Diseño + código que convierte
      </div>
    </footer>
  );
}

/* ──────────────────────────────────────────────────────────────────
   ROOT
   ────────────────────────────────────────────────────────────────── */
export function V2() {
  const beep = useBeeper(true);

  return (
    <>
      <PixelCursor />
      <PixelGridBg />
      <RightRail />

      <Nav beep={beep} />

      <main
        id="v2-shell"
        data-screen-label="V2 Home"
        style={{ position: "relative", zIndex: 2, paddingTop: 88 }}
      >
        <Hero beep={beep} />
        <Offer />
        <Process />
        <Guarantee />
        <Differentiators />
        <Cases beep={beep} />
        <FinalCTA beep={beep} />
        <FooterV2 />
      </main>

      <style>{`
        html { scroll-behavior: smooth; }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
        }

        @keyframes v2-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.85); }
        }

        .v2-step:hover { background: rgba(233,230,212,0.025); }
        .v2-step:hover .v2-step-ghost { color: rgba(233,230,212,0.18); }

        .v2-diff-card { background: transparent; }
        .v2-diff-card:hover { background: ${C.gold}; }
        .v2-diff-card:hover .v2-diff-head {
          color: ${C.night64} !important;
          border-bottom-color: ${C.night32} !important;
        }
        .v2-diff-card:hover .v2-diff-dot { background: ${C.night} !important; }
        .v2-diff-card:hover .v2-diff-icon { color: ${C.night} !important; }
        .v2-diff-card:hover .v2-diff-title { color: ${C.night} !important; }
        .v2-diff-card:hover .v2-diff-rule {
          background: ${C.night} !important;
          width: 88px !important;
        }
        .v2-diff-card:hover .v2-diff-text { color: ${C.night} !important; }
        .v2-diff-card:hover .v2-diff-foot { color: ${C.night} !important; }

        .v2-case-card { background: transparent; }
        .v2-case-card:hover { background: ${C.gold}; }
        .v2-case-card:hover .v2-case-head {
          color: ${C.night64} !important;
          border-bottom-color: ${C.night32} !important;
        }
        .v2-case-card:hover .v2-case-dot { background: ${C.night} !important; }
        .v2-case-card:hover .v2-case-visual { border-bottom-color: ${C.night32} !important; }
        .v2-case-card:hover .v2-case-image { filter: saturate(1.05) contrast(1.02); }
        .v2-case-card:hover .v2-case-rubro { color: ${C.night64} !important; }
        .v2-case-card:hover .v2-case-title { color: ${C.night} !important; }
        .v2-case-card:hover .v2-case-rule {
          background: ${C.night} !important;
          width: 88px !important;
        }
        .v2-case-card:hover .v2-case-foot { color: ${C.night} !important; }

        .v2-cases-scroller { scrollbar-width: none; -ms-overflow-style: none; }
        .v2-cases-scroller::-webkit-scrollbar { display: none; }

        .v2-cases-nav-btn:hover {
          background: ${C.gold};
          color: ${C.night};
          border-color: ${C.gold} !important;
        }

        .v2-nav-cta:hover { background: ${C.oldWhite}; border-color: ${C.oldWhite}; }

        @media (max-width: 980px) {
          .v2-nav { padding: 14px 24px !important; }
          .v2-nav-links { gap: 18px !important; }
          .v2-nav-links a:not(.v2-nav-cta) { display: none; }
          .v2-hero { padding: 24px 24px 32px !important; min-height: calc(100vh - 56px) !important; }
          .v2-hero-h1 { margin-top: 64px !important; }
          .v2-hero-scramble { font-size: clamp(12px, 3.6vw, 16px) !important; margin-top: 20px !important; }
          .v2-hero-scramble-pill { white-space: normal !important; word-break: break-word; }
          .v2-hero-stats { grid-template-columns: repeat(2, 1fr) !important; gap: 16px !important; }
          .v2-offer { padding: 80px 24px !important; }
          .v2-offer-list { grid-template-columns: 1fr !important; }
          .v2-process { padding: 80px 24px 24px !important; }
          .v2-step { grid-template-columns: 1fr !important; gap: 16px !important; padding: 32px 0 !important; }
          .v2-step-ghost { font-size: 64px !important; right: 16px !important; }
          .v2-guarantee { padding: 80px 20px !important; }
          .v2-guarantee-body { grid-template-columns: 1fr !important; }
          .v2-guarantee-left { border-right: none !important; border-bottom: 2px solid ${C.gold} !important; padding: 36px 24px 32px !important; }
          .v2-guarantee-left .v2-guarantee-rail { display: none !important; }
          .v2-guarantee-right { padding: 36px 24px 36px !important; }
          .v2-guarantee-header { padding: 10px 16px !important; font-size: 10px !important; letter-spacing: 0.16em !important; }
          .v2-guarantee-foot { padding: 10px 16px !important; }
          .v2-guarantee-row { grid-template-columns: minmax(96px, 32%) 1fr auto !important; }
          .v2-diffs { padding: 80px 24px !important; }
          .v2-diffs-grid { grid-template-columns: 1fr !important; }
          .v2-cases { padding: 80px 0 80px 24px !important; }
          .v2-cases-header { padding-right: 24px !important; }
          .v2-cases-scroller { padding-right: 24px !important; }
          .v2-case-card { width: clamp(260px, 78vw, 320px) !important; }
          .v2-final { padding: 100px 24px !important; }
          .v2-footer { padding: 24px !important; }
        }
      `}</style>
    </>
  );
}
