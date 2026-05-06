"use client";

import { useT } from "./i18n";
import { S, SHtml } from "./Scramble";

export function Footer() {
  const t = useT();
  const cols: Array<{
    id: string;
    h: string;
    items: Array<{ id: string; label: string; href: string | null }>;
  }> = [
    {
      id: "site",
      h: t.footer.site,
      items: t.footer.siteItems.map((label, i) => ({
        id: `site-${i}`,
        label,
        href: "#",
      })),
    },
    {
      id: "contact",
      h: t.footer.contact,
      items: [
        { id: "email", label: "hello@90th.tech", href: "mailto:hello@90th.tech" },
        { id: "phone", label: "+54 381 555 0042", href: "tel:+543815550042" },
        { id: "loc", label: "Tucumán, ARG / remote", href: null },
      ],
    },
    {
      id: "elsewhere",
      h: t.footer.elsewhere,
      items: [
        {
          id: "linkedin",
          label: "LinkedIn /company/90th-garage",
          href: "https://www.linkedin.com/company/90th-garage/",
        },
        {
          id: "github",
          label: "Github /90thGarage",
          href: "https://github.com/90thGarage",
        },
      ],
    },
  ];

  return (
    <footer
      className="footer-section"
      style={{
        background: "#1F1F1B",
        color: "#E9E6D4",
        padding: "64px 56px 0",
        overflow: "hidden",
      }}
    >
      <div
        className="currently"
        style={{
          border: "1px solid rgba(233,230,212,0.18)",
          padding: "20px 24px",
          display: "grid",
          gridTemplateColumns: "120px minmax(0, 1fr)",
          gap: 32,
          marginBottom: 56,
          background: "rgba(255,255,255,0.02)",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#FFFB26",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: 8,
                height: 8,
                background: "#FFFB26",
                animation: "blink-yellow 1s steps(2) infinite",
              }}
            />
            <S value={t.footer.currently} />
          </div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              letterSpacing: "0.14em",
              color: "rgba(233,230,212,0.4)",
              marginTop: 4,
            }}
          >
            <S value={t.footer.currentlyNote} />
          </div>
        </div>
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: 4,
            fontFamily: "var(--font-mono)",
            fontSize: 14,
            lineHeight: 1.5,
            letterSpacing: "0.02em",
            color: "rgba(233,230,212,0.85)",
          }}
        >
          {t.footer.currentlyItems.map((it, i) => (
            <li key={i}>
              <SHtml html={it} />
            </li>
          ))}
        </ul>
      </div>

      <div style={{ margin: "0 0 40px", lineHeight: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logos/logo-horizontal-white.svg"
          alt="90th Garage"
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      </div>

      <div
        className="footer-cols"
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr 1fr 1fr",
          gap: 32,
          borderTop: "1px solid rgba(233,230,212,0.18)",
          paddingTop: 32,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "rgba(233,230,212,0.4)",
              marginBottom: 8,
            }}
          >
            <S value={t.footer.studio} />
          </div>
          <p
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 13,
              lineHeight: 1.55,
              color: "rgba(233,230,212,0.7)",
              margin: 0,
              maxWidth: 360,
            }}
          >
            <S value={t.footer.studioCopy} />
            <br />
            <br />
            <S value={t.footer.copyright} />
          </p>
        </div>
        {cols.map((col) => (
          <div key={col.id}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "rgba(233,230,212,0.4)",
                marginBottom: 12,
              }}
            >
              <S value={col.h} />
            </div>
            <ul
              style={{
                listStyle: "none",
                margin: 0,
                padding: 0,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              {col.items.map((it) => {
                const baseStyle = {
                  fontFamily: "var(--font-mono)",
                  fontSize: 13,
                  color: "rgba(233,230,212,0.85)",
                };
                return (
                  <li key={it.id}>
                    {it.href ? (
                      <a
                        href={it.href}
                        target={it.href.startsWith("http") ? "_blank" : undefined}
                        rel={
                          it.href.startsWith("http")
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className="footer-link"
                        style={baseStyle}
                      >
                        <S value={it.label} />
                      </a>
                    ) : (
                      <span style={baseStyle}><S value={it.label} /></span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 56,
          marginLeft: -56,
          marginRight: -56,
          background: "#FF5837",
          color: "#1F1F1B",
          padding: "16px 56px",
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          fontWeight: 600,
        }}
      >
        <span>90th.tech / version 4.0</span>
        <span><S value={t.footer.builtBy} /></span>
      </div>

      <style>{`
        .footer-link {
          text-decoration: none;
        }
        .footer-link:hover {
          text-decoration: underline;
          text-underline-offset: 3px;
          text-decoration-thickness: 1px;
          text-decoration-color: rgba(233,230,212,0.4);
        }
        @media (max-width: 980px) {
          .footer-cols { grid-template-columns: 1fr 1fr !important; }
          .currently { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 760px) {
          .footer-section { padding: 56px 24px 0 !important; }
          .footer-cols { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </footer>
  );
}
