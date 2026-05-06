"use client";

import { useState } from "react";
import { Beep } from "./sound";
import { useT } from "./i18n";
import { S } from "./Scramble";

export function CTA({ beep }: { beep: Beep }) {
  const [hover, setHover] = useState(false);
  const t = useT();
  return (
    <section
      id="contact"
      className="cta-section"
      style={{
        background: "#1F1F1B",
        color: "#E9E6D4",
        padding: "140px 56px 120px",
        borderBottom: "1px solid rgba(233,230,212,0.12)",
        position: "relative",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "rgba(233,230,212,0.5)",
          marginBottom: 32,
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <span><S value={t.cta.indexLabel} /></span>
        <span><S value={t.cta.responseTime} /></span>
      </div>
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "clamp(72px, 11vw, 220px)",
          lineHeight: 0.84,
          letterSpacing: "-0.06em",
          textTransform: "uppercase",
          margin: 0,
          maxWidth: "14ch",
        }}
      >
        <S value={t.cta.title1} />
        <br />
        <S value={t.cta.title2} />
        <span style={{ color: "#FFFB26" }}><S value={t.cta.title3} /></span>
      </h2>
      <div
        className="cta-row"
        style={{
          marginTop: 48,
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) auto",
          gap: 56,
          alignItems: "end",
          maxWidth: 1280,
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 18,
            lineHeight: 1.5,
            letterSpacing: "0.02em",
            color: "rgba(233,230,212,0.7)",
            margin: 0,
            maxWidth: 520,
          }}
        >
          <S value={t.cta.copy} />
        </p>
        <a
          href="mailto:hello@90th.tech"
          onMouseEnter={() => {
            setHover(true);
            beep("hover");
          }}
          onMouseLeave={() => setHover(false)}
          onClick={() => beep("ok")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            fontFamily: "var(--font-mono)",
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            padding: "20px 28px",
            background: "#FFFB26",
            color: "#1F1F1B",
            border: "1px solid #FFFB26",
            textDecoration: "none",
            transform: hover ? "translate(0, 1px)" : "translate(0,0)",
            transition: "transform 80ms steps(2)",
          }}
        >
          <S value={t.cta.btn} />
        </a>
      </div>

      <div
        className="cta-contact"
        style={{
          marginTop: 80,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 32,
          borderTop: "1px solid rgba(233,230,212,0.12)",
          paddingTop: 28,
        }}
      >
        {(
          [
            { id: "email", k: t.cta.email, v: "hello@90th.tech", href: "mailto:hello@90th.tech" },
            { id: "calendar", k: t.cta.calendar, v: t.cta.calendarValue, href: "https://cal.com/90th" },
            { id: "signal", k: t.cta.signal, v: t.cta.signalValue, href: null },
          ] as const
        ).map(({ id, k, v, href }) => (
          <div key={id}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "rgba(233,230,212,0.4)",
                marginBottom: 6,
              }}
            >
              <S value={k} />
            </div>
            {href ? (
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                onMouseEnter={() => beep("hover")}
                onClick={() => beep("click")}
                className="cta-line-link"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 600,
                  fontSize: 24,
                  letterSpacing: "-0.02em",
                  wordBreak: "break-word",
                  color: "#E9E6D4",
                  textDecoration: "none",
                  display: "inline-block",
                }}
              >
                <S value={v} />
              </a>
            ) : (
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 600,
                  fontSize: 24,
                  letterSpacing: "-0.02em",
                  wordBreak: "break-word",
                }}
              >
                <S value={v} />
              </div>
            )}
          </div>
        ))}
      </div>

      <style>{`
        .cta-line-link:hover {
          text-decoration: underline;
          text-underline-offset: 4px;
          text-decoration-thickness: 1px;
          text-decoration-color: #FFFB26;
        }
        @media (max-width: 760px) {
          .cta-section { padding: 80px 24px 80px !important; }
          .cta-row { grid-template-columns: 1fr !important; }
          .cta-contact { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
