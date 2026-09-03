'use client';

import { useLenis } from 'lenis/react';
import { useEffect, useState } from 'react';
import { useT } from './i18n';
import {
  announceConsent,
  CONSENT_STORAGE_KEY,
  type ConsentPreferences,
} from './analytics';

/* ──────────────────────────────────────────────────────────────────
   COOKIE BANNER — Figma "Cookie settings" (4409:4625)

   Folder-tab label + content card, flush to the screen bottom. Appears
   AFTER the hero power-on cascade (b90:boot-done + delay), behaves as a
   blocking modal (backdrop + scroll lock) until the user answers.

   "Manage cookies" expands an in-card preferences panel (necessary is
   always on; analytics + marketing toggles) — every action stores a
   JSON consent object in localStorage and the banner never returns:
     { analytics: boolean, marketing: boolean }

   Mounted OUTSIDE #site-canvas (like SiteEntry): that container is
   `zoom`-scaled and a zoom ancestor becomes the containing block for
   position:fixed descendants in Chrome.
   ────────────────────────────────────────────────────────────────── */

const NIGHT = '#1F1F1B';
const CREAM = '#E9E6D4';

/* pixel folder glyph — Figma "folder" rects (12×12, currentColor) */
function FolderIcon() {
  return (
    <svg
      width={12}
      height={12}
      viewBox='0 0 12 12'
      shapeRendering='crispEdges'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      <rect x='1' y='2' width='5' height='1' />
      <rect x='5' y='3' width='6' height='1' />
      <rect x='1' y='2' width='1' height='8' />
      <rect x='10' y='3' width='1' height='7' />
      <rect x='1' y='9' width='10' height='1' />
    </svg>
  );
}

/* pixel checkbox — square outline, solid fill block when checked */
function PixelCheckbox({
  checked,
  disabled,
  onToggle,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onToggle?: () => void;
  label: string;
}) {
  return (
    <button
      type='button'
      role='switch'
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      style={{
        width: 14,
        height: 14,
        padding: 2,
        background: 'transparent',
        border: `1px solid ${disabled ? 'rgba(233,230,212,0.32)' : 'rgba(233,230,212,0.64)'}`,
        cursor: disabled ? 'default' : 'pointer',
        display: 'inline-flex',
        flex: 'none',
      }}
    >
      <span
        style={{
          width: '100%',
          height: '100%',
          background: checked
            ? disabled
              ? 'rgba(233,230,212,0.4)'
              : CREAM
            : 'transparent',
        }}
      />
    </button>
  );
}

export function CookieBanner() {
  const t = useT();
  const lenis = useLenis();
  const [show, setShow] = useState(false);
  const [managing, setManaging] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    } catch {
      /* storage blocked → just show it; the session still works */
    }
    if (stored) return;

    let done = false;
    let delayTimer = 0;
    const reveal = (delayMs: number) => {
      if (done) return;
      done = true;
      delayTimer = window.setTimeout(() => setShow(true), delayMs);
    };
    // boot done → wait for the hero power-on cascade to finish, then the
    // banner comes in (~6 staggered blocks × 0.1s + 0.45s anim ≈ 1s; 1.8s
    // leaves a beat of quiet hero before interrupting). Reduced-motion
    // never boots (no event, no cascade) and a frozen ticker can only exit
    // via the SiteEntry fail-safe, so mirror ScrollFX: event +
    // generous fallback, both without the cascade wait.
    const onBootDone = () => reveal(1800);
    window.addEventListener('b90:boot-done', onBootDone);
    const fallback = window.setTimeout(
      () => reveal(0),
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 800
        : 9000,
    );
    return () => {
      window.removeEventListener('b90:boot-done', onBootDone);
      window.clearTimeout(fallback);
      window.clearTimeout(delayTimer);
    };
  }, []);

  // Modal lock: body/html overflow alone does NOT stop Lenis (it drives the
  // scroll from wheel/touch on its own rAF) — stop the instance too.
  useEffect(() => {
    if (!show) return;
    lenis?.stop();
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      lenis?.start();
    };
  }, [show, lenis]);

  if (!show) return null;

  const persist = (consent: ConsentPreferences) => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consent));
    } catch {
      /* storage blocked — dismiss for this session anyway */
    }
    announceConsent(consent);
    setShow(false);
  };

  const mono10: React.CSSProperties = {
    fontFamily: 'var(--font-mono)',
    fontWeight: 500,
    fontSize: 10,
    lineHeight: '10px',
    letterSpacing: 0,
    textTransform: 'uppercase',
  };
  const btnBase: React.CSSProperties = {
    ...mono10,
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    height: 30,
    padding: '0 16px',
    cursor: 'pointer',
    textAlign: 'left',
  };
  const darkBtn: React.CSSProperties = {
    ...btnBase,
    background: NIGHT,
    border: '1px solid rgba(233,230,212,0.64)',
    color: CREAM,
  };
  const creamBtn: React.CSSProperties = {
    ...btnBase,
    background: CREAM,
    border: '1px solid rgba(31,31,27,0.64)',
    color: NIGHT,
  };
  const prefRow: React.CSSProperties = {
    ...mono10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: '8px 0',
    borderBottom: '1px solid rgba(233,230,212,0.16)',
  };
  const cardBg = 'rgba(31,31,27,0.92)';

  return (
    <>
      {/* blocking backdrop — dims the page and swallows every interaction
          until a choice is made */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 899,
          background: 'rgba(0,0,0,0.6)',
        }}
      />
      <aside
        className='fx-power-on cookie-banner'
        role='dialog'
        aria-modal='true'
        aria-label={t.landing.cookies.label}
        style={{
          position: 'fixed',
          left: 16,
          bottom: 0,
          width: 280,
          zIndex: 900,
          color: CREAM,
        }}
      >
        {/* desktop: pushed in from the left edge, toward the center;
            always flush to the screen bottom */}
        <style>{`
          @media (min-width: 761px) {
            .cookie-banner { left: clamp(96px, 14vw, 260px) !important; }
          }
        `}</style>

        {/* folder-tab label — manila-folder cut on the right edge */}
        <div
          style={{
            ...mono10,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            height: 24,
            padding: '0 22px 0 10px',
            background: cardBg,
            color: '#fff',
            clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 100%, 0 100%)',
          }}
        >
          <FolderIcon />
          {t.landing.cookies.label}
        </div>

        {/* content card */}
        <div
          style={{
            background: cardBg,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            padding: 16,
          }}
        >
          <div style={{ ...mono10, color: '#fff' }}>
            {t.landing.cookies.title}
          </div>
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontWeight: 400,
              fontSize: 12,
              lineHeight: '16px',
              letterSpacing: 0,
              color: 'rgba(233,230,212,0.88)',
              margin: '12px 0 0',
            }}
          >
            {t.landing.cookies.body1}
            {/* terms link → cookie policy down in the footer */}
            <a
              href='#footer'
              style={{
                color: 'inherit',
                textDecoration: 'underline',
                textUnderlineOffset: 3,
              }}
            >
              {t.landing.cookies.terms}
            </a>
            {t.landing.cookies.body2}
          </p>

          {managing ? (
            /* ── preferences panel — necessary always on + 2 toggles ── */
            <div style={{ marginTop: 16 }}>
              <div style={prefRow}>
                <span>
                  {t.landing.cookies.prefNecessary}{' '}
                  <span style={{ color: 'rgba(233,230,212,0.48)' }}>
                    — {t.landing.cookies.prefAlwaysOn}
                  </span>
                </span>
                <PixelCheckbox
                  checked
                  disabled
                  label={t.landing.cookies.prefNecessary}
                />
              </div>
              <div style={prefRow}>
                <span>{t.landing.cookies.prefAnalytics}</span>
                <PixelCheckbox
                  checked={analytics}
                  onToggle={() => setAnalytics((v) => !v)}
                  label={t.landing.cookies.prefAnalytics}
                />
              </div>
              <div style={prefRow}>
                <span>{t.landing.cookies.prefMarketing}</span>
                <PixelCheckbox
                  checked={marketing}
                  onToggle={() => setMarketing((v) => !v)}
                  label={t.landing.cookies.prefMarketing}
                />
              </div>
              <div
                style={{
                  marginTop: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <button
                  type='button'
                  onClick={() => setManaging(false)}
                  style={darkBtn}
                >
                  {t.landing.cookies.back}
                </button>
                <button
                  type='button'
                  onClick={() => persist({ analytics, marketing })}
                  style={creamBtn}
                >
                  {t.landing.cookies.save}
                </button>
              </div>
            </div>
          ) : (
            /* ── main actions ── */
            <div
              style={{
                marginTop: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <button
                type='button'
                onClick={() => setManaging(true)}
                style={darkBtn}
              >
                {t.landing.cookies.manage}
              </button>
              <button
                type='button'
                onClick={() => persist({ analytics: false, marketing: false })}
                style={darkBtn}
              >
                {t.landing.cookies.necessary}
              </button>
              <button
                type='button'
                onClick={() => persist({ analytics: true, marketing: true })}
                style={creamBtn}
              >
                {t.landing.cookies.all}
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
