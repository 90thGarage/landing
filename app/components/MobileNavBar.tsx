'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';
import { useLang } from './i18n';
import { contactHref, isPageActive, PAGE_NAVIGATION } from './navigation';
import type { Beep } from './sound';

interface MobileNavBarProps {
  beep: Beep;
}

/* Figma "Menu - Mobile" (4409:5141 / 4409:5183). The bar lives at the bottom
   of the screen; opening it raises a full-screen scrim with a two-tab panel
   (Menu / About us) anchored to the top, and swaps the bar's first button to
   Close while the CTA turns gold. */

const OPEN_MS = 320; // panel travel — also how long the exit is kept mounted
const ROW_STAGGER_MS = 34; // each list row trails the one above it

const CREAM = '#f4f2e9';
const RULE = '#89877c';
const NIGHT = '#1f1f1b';

/* ── pixel glyphs, rects lifted from the comp ────────────────────── */
function MenuGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 18 18'
      shapeRendering='crispEdges'
      fill='currentColor'
      aria-hidden
      style={{ display: 'block', flex: 'none' }}
    >
      <rect x='1' y='4.5' width='16' height='1.5' />
      <rect x='1' y='8.25' width='16' height='1.5' />
      <rect x='1' y='12' width='16' height='1.5' />
    </svg>
  );
}

function CloseGlyph({ size = 18 }: { size?: number }) {
  const cells = [
    [3.75, 3.75], [5.25, 5.25], [6.75, 6.75], [8.25, 8.25],
    [9.75, 9.75], [11.25, 11.25], [12.75, 12.75],
    [12.75, 3.75], [11.25, 5.25], [9.75, 6.75],
    [6.75, 9.75], [5.25, 11.25], [3.75, 12.75],
  ];
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 18 18'
      shapeRendering='crispEdges'
      fill='currentColor'
      aria-hidden
      style={{ display: 'block', flex: 'none' }}
    >
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width='1.5' height='1.5' />
      ))}
    </svg>
  );
}

function UserGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 12 12'
      shapeRendering='crispEdges'
      fill='currentColor'
      aria-hidden
      style={{ display: 'block', flex: 'none' }}
    >
      <rect x='4.5' y='1' width='3' height='1' />
      <rect x='3.5' y='2' width='1' height='3' />
      <rect x='7.5' y='2' width='1' height='3' />
      <rect x='4.5' y='5' width='3' height='1' />
      <rect x='3' y='7' width='6' height='1' />
      <rect x='2' y='8' width='1' height='3' />
      <rect x='9' y='8' width='1' height='3' />
      <rect x='2' y='10' width='8' height='1' />
    </svg>
  );
}

function ArrowRightGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 18 18'
      shapeRendering='crispEdges'
      fill='currentColor'
      aria-hidden
      style={{ display: 'block', flex: 'none' }}
    >
      <rect x='3' y='8.25' width='12' height='1.5' />
      <rect x='9' y='3.75' width='1.5' height='1.5' />
      <rect x='10.5' y='5.25' width='1.5' height='1.5' />
      <rect x='12' y='6.75' width='1.5' height='1.5' />
      <rect x='12' y='9.75' width='1.5' height='1.5' />
      <rect x='10.5' y='11.25' width='1.5' height='1.5' />
      <rect x='9' y='12.75' width='1.5' height='1.5' />
    </svg>
  );
}

/* ── bar pieces ──────────────────────────────────────────────────── */
const barButton: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  width: 'var(--mobile-nav-button-width, 122px)',
  flex: 'none',
  height: 38,
  background: NIGHT,
  border: '1px solid rgba(233,230,212,0.64)',
  color: 'var(--old-white)',
  fontFamily: 'var(--font-mono)',
  fontWeight: 500,
  fontSize: 12,
  textDecoration: 'none',
  cursor: 'pointer',
  padding: 0,
};

export function MobileNavBar({ beep }: MobileNavBarProps) {
  const { t, lang, setLang } = useLang();
  const nav = t.landing.mobileNav;
  const pathname = usePathname();
  const contact = contactHref(pathname);
  // The overlay stays mounted and rides `visibility` + `opacity`: that is what
  // makes the CLOSE animate too. Unmounting on close would cut the exit off at
  // frame one. `visibility` flips instantly on the way in and only after the
  // fade on the way out, so a closed menu is neither clickable nor read out.
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'menu' | 'about'>('menu');
  const shown = open;

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => {
    beep('click');
    setOpen(false);
  };

  const linkRow = (
    label: string,
    href: string,
    index: number,
  ) => (
    <a
      key={href}
      href={href}
      onClick={close}
      className='m-nav-page-link'
      aria-current={isPageActive(pathname, href) ? 'page' : undefined}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 42,
        borderBottom: `1px solid ${RULE}`,
        color: 'var(--synthetic-night)',
        fontFamily: 'var(--font-mono)',
        fontWeight: 500,
        fontSize: 14,
        textDecoration: 'none',
        opacity: shown ? 1 : 0,
        transform: shown ? 'translateY(0)' : 'translateY(6px)',
        transition: `opacity ${OPEN_MS}ms cubic-bezier(0.65, 0, 0.35, 1) ${index * ROW_STAGGER_MS}ms, transform ${OPEN_MS}ms cubic-bezier(0.65, 0, 0.35, 1) ${index * ROW_STAGGER_MS}ms`,
      }}
    >
      <span>{label}</span>
      <ArrowRightGlyph />
    </a>
  );

  const tabButton = (
    id: 'menu' | 'about',
    label: string,
    glyph: React.ReactNode,
  ) => (
    <button
      type='button'
      onClick={() => {
        beep('click');
        setTab(id);
      }}
      aria-pressed={tab === id}
      style={{
        flex: 1,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        height: 38,
        padding: '0 16px',
        border: `1px solid ${RULE}`,
        // the active tab is the opaque cream one — it reads as the sheet of
        // paper the panel below is printed on
        background: tab === id ? CREAM : 'rgba(233,230,212,0.64)',
        color: '#000',
        fontFamily: 'var(--font-mono)',
        fontWeight: 500,
        fontSize: 14,
        cursor: 'pointer',
        transition: 'background-color 220ms cubic-bezier(0.65, 0, 0.35, 1)',
      }}
    >
      {glyph}
      <span>{label}</span>
    </button>
  );

  return (
    <>
      <nav
        className='m-nav-m'
        aria-label='90th'
        style={{
          display: 'none',
          position: 'relative',
          // above the sections it floats over (the left rail sits at 60)
          zIndex: 70,
          alignItems: 'center',
          // The comp's three pieces are FLUSH (122 + 99 + 122 = 343 on the
          // 375 frame). space-between opened that sum into a gap as soon as
          // the phone was wider than 375, so the row shares its width
          // instead: the two buttons keep 122 and the logo eats the slack.
          gap: 0,
          padding: '20px 0',
          marginTop: 'auto',
        }}
      >
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            border: '1px solid var(--steel)',
          }}
        >
          <button
            type='button'
            aria-expanded={open}
            onClick={() => {
              beep('click');
              setTab('menu');
              setOpen(true);
            }}
            style={barButton}
          >
            <MenuGlyph />
            {nav.menu}
          </button>
          {/* Native link lets SiteEntry run the curtain before routing. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href='/'
            onClick={() => beep('click')}
            aria-label={t.landing.rail.backToHome}
            style={{
              flex: 1,
              minWidth: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 38,
              background: 'rgba(31,31,27,0.88)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src='/logos/logo-white.svg'
              alt='90th'
              // the comp draws an 87x12 lockup; the exported mark is 2.5:1,
              // so it is sized by HEIGHT to keep air inside the 99x38 box
              // instead of filling it edge to edge
              style={{ height: 22, width: 'auto', display: 'block' }}
            />
          </a>
        </div>

        <a
          href={contact}
          onClick={() => beep('click')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 'var(--mobile-nav-button-width, 122px)',
            flex: 'none',
            height: 38,
            background: 'var(--old-white)',
            color: NIGHT,
            fontFamily: 'var(--font-mono)',
            fontWeight: 600,
            fontSize: 10,
            textDecoration: 'none',
          }}
        >
          {nav.startProject}
        </a>
      </nav>

      <div
          className='m-nav-overlay'
          role='dialog'
          aria-modal='true'
          aria-hidden={!open}
          aria-label={nav.menu}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            /* The comp's scrim is 64% → fully transparent. Over a hero
               carrying a 300px wordmark and a video that is not enough
               separation: the panel read as printed ON the page instead of
               over it. Kept the comp's top-heavy fade but blurred what is
               behind it — same move the service cards make — and gave the
               bottom stop some tint so the fade never reaches zero. */
            background:
              'linear-gradient(180deg, rgba(31,31,27,0.9) 0%, rgba(31,31,27,0.72) 55%, rgba(31,31,27,0.55) 100%)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            opacity: open ? 1 : 0,
            visibility: open ? 'visible' : 'hidden',
            pointerEvents: open ? 'auto' : 'none',
            transition: `opacity ${OPEN_MS}ms cubic-bezier(0.65, 0, 0.35, 1), visibility 0s linear ${open ? 0 : OPEN_MS}ms`,
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          {/* Let links bubble to SiteEntry and Lenis; only the scrim closes itself. */}
          <div
            style={{
              position: 'absolute',
              top: 25,
              left: 16,
              right: 16,
              maxHeight: 'calc(100dvh - 25px - 78px - 16px)',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              opacity: shown ? 1 : 0,
              transform: shown ? 'translateY(0)' : 'translateY(-10px)',
              transition: `opacity ${OPEN_MS}ms cubic-bezier(0.65, 0, 0.35, 1), transform ${OPEN_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
            }}
          >
            {/* tabs + close */}
            <div style={{ display: 'flex' }}>
              {tabButton('menu', nav.menu, <MenuGlyph size={12} />)}
              {tabButton('about', nav.about, <UserGlyph size={12} />)}
              <button
                type='button'
                onClick={close}
                aria-label={nav.close}
                style={{
                  width: 50,
                  height: 38,
                  flex: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#302f2a',
                  border: '1px solid var(--steel)',
                  color: '#fff',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <CloseGlyph />
              </button>
            </div>

            <div role='group' aria-label={t.common.language} style={{ display: 'flex', gap: 8 }}>
              {(['ES', 'EN'] as const).map((language) => (
                <button
                  key={language}
                  type='button'
                  aria-pressed={lang === language}
                  onClick={() => { beep('click'); setLang(language); }}
                  style={{
                    flex: 1,
                    minHeight: 38,
                    fontFamily: 'var(--font-mono)',
                    border: '1px solid var(--steel)',
                    background: lang === language ? 'var(--old-white)' : 'var(--synthetic-night)',
                    color: lang === language ? 'var(--synthetic-night)' : 'var(--old-white)',
                  }}
                >
                  {language}
                </button>
              ))}
            </div>

            {tab === 'menu' ? (
              <>
                <div style={{ background: CREAM, padding: 16 }}>
                  {linkRow(t.landing.navigation.home, '/', 0)}
                </div>
                <div style={{ background: CREAM, padding: 16 }}>
                  {PAGE_NAVIGATION.map((page, index) =>
                    linkRow(t.landing.navigation[page.key], page.href, index + 1),
                  )}
                </div>
              </>
            ) : (
              <div style={{ background: CREAM, padding: 16, color: '#000' }}>
                <h2
                  style={{
                    margin: 0,
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    fontSize: 20,
                    lineHeight: '22px',
                  }}
                >
                  {nav.aboutTitle}
                </h2>
                {nav.aboutBody.map((p, i) => (
                  <p
                    key={i}
                    style={{
                      margin: i === 0 ? '16px 0 0' : '16px 0 0',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 400,
                      fontSize: 14,
                      lineHeight: '16.8px',
                    }}
                  >
                    {p}
                  </p>
                ))}
              </div>
            )}

            <a
              href={contact}
              onClick={close}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: 46,
                flex: 'none',
                background: NIGHT,
                border: '1px solid rgba(233,230,212,0.64)',
                color: 'var(--old-white)',
                fontFamily: 'var(--font-mono)',
                fontWeight: 500,
                fontSize: 14,
                textDecoration: 'none',
              }}
            >
              {nav.workTogether}
            </a>
          </div>

          {/* bar in its open state — Close + logo, and the CTA turns gold */}
          <div
            style={{
              position: 'absolute',
              left: 16,
              right: 16,
              bottom: 20,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                border: '1px solid var(--steel)',
              }}
            >
              <button type='button' onClick={close} style={barButton}>
                <CloseGlyph />
                {nav.close}
              </button>
              {/* Native link preserves the shared route curtain. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href='/'
                aria-label={t.landing.rail.backToHome}
                onClick={close}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 38,
                  background: 'rgba(31,31,27,0.88)',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src='/logos/logo-white.svg'
                  alt='90th'
                  // the comp draws an 87x12 lockup; the exported mark is 2.5:1,
              // so it is sized by HEIGHT to keep air inside the 99x38 box
              // instead of filling it edge to edge
              style={{ height: 22, width: 'auto', display: 'block' }}
                />
              </a>
            </div>

            <a
              href={contact}
              onClick={close}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 'var(--mobile-nav-button-width, 122px)',
                flex: 'none',
                height: 38,
                background: 'var(--vintage-gold)',
                color: NIGHT,
                fontFamily: 'var(--font-mono)',
                fontWeight: 500,
                fontSize: 10,
                textDecoration: 'none',
              }}
            >
              {nav.startProject}
            </a>
          </div>
        </div>
      <style>{`
        @media (max-width: 374px) {
          .m-nav-m, .m-nav-overlay { --mobile-nav-button-width: 104px; }
        }
        .m-nav-page-link { padding: 0 8px; }
        .m-nav-page-link[aria-current='page'] {
          background: var(--synthetic-night);
          color: var(--old-white) !important;
        }
        .m-nav-page-link:hover, .m-nav-page-link:focus-visible {
          background: var(--vintage-gold);
          color: var(--synthetic-night) !important;
        }
      `}</style>
    </>
  );
}
