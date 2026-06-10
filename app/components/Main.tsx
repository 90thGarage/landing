'use client';

import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import 'lenis/dist/lenis.css';
import { ReactLenis, useLenis } from 'lenis/react';
import { AnimatePresence, motion } from 'motion/react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Vector3 } from 'three';
import { BootLoader } from './BootLoader';
import { BrutalButton } from './BrutalButton';
import { CookieBanner } from './CookieBanner';
import { PixelGridBg } from './Chrome';
import { LeftRail, RightRail } from './HeroChrome';
import { LangProvider, useLang, useT } from './i18n';
import { mailtoHref } from './mailto';
import { S } from './Scramble';
import { ScrollFX } from './ScrollFX';
import { Beep, useBeeper } from './sound';

/* Calendar glyph — reconstructed 1:1 from Figma "calendar" rects (×3) */
function CalendarIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 48 48'
      shapeRendering='crispEdges'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      <rect x='14' y='4' width='4' height='4' />
      <rect x='30' y='4' width='4' height='4' />
      <rect x='6' y='8' width='4' height='8' />
      <rect x='38' y='8' width='4' height='8' />
      <rect x='10' y='8' width='28' height='4' />
      <rect x='6' y='16' width='36' height='4' />
      <rect x='6' y='20' width='4' height='24' />
      <rect x='38' y='20' width='4' height='24' />
      <rect x='10' y='40' width='28' height='4' />
    </svg>
  );
}

/* Arrow-right glyph — reconstructed 1:1 from Figma "arrow-right" rects (×3) */
function ArrowRightIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 48 48'
      shapeRendering='crispEdges'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      <rect x='8' y='22' width='32' height='4' />
      <rect x='32' y='18' width='4' height='4' />
      <rect x='28' y='14' width='4' height='4' />
      <rect x='24' y='10' width='4' height='4' />
      <rect x='32' y='26' width='4' height='4' />
      <rect x='28' y='30' width='4' height='4' />
      <rect x='24' y='34' width='4' height='4' />
    </svg>
  );
}

/* Pixel bug glyph — body + 6 legs + antennae */
function PixelBugIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 16 16'
      shapeRendering='crispEdges'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      {/* antennae */}
      <rect x='4' y='1' width='1' height='2' />
      <rect x='5' y='3' width='1' height='1' />
      <rect x='11' y='1' width='1' height='2' />
      <rect x='10' y='3' width='1' height='1' />
      {/* body outline + center divider */}
      <rect x='6' y='3' width='4' height='1' />
      <rect x='5' y='4' width='1' height='9' />
      <rect x='10' y='4' width='1' height='9' />
      <rect x='6' y='13' width='4' height='1' />
      <rect x='8' y='4' width='1' height='9' />
      {/* legs */}
      <rect x='2' y='6' width='3' height='1' />
      <rect x='2' y='9' width='3' height='1' />
      <rect x='2' y='12' width='3' height='1' />
      <rect x='11' y='6' width='3' height='1' />
      <rect x='11' y='9' width='3' height='1' />
      <rect x='11' y='12' width='3' height='1' />
    </svg>
  );
}

/* Pixel arrow-outward glyph (↗) — diagonal shaft + top-right corner head.
   Figma service-card CTA icon "arrow-outward". currentColor. */
function ArrowOutwardIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 16 16'
      shapeRendering='crispEdges'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      {/* head — top bar + right bar forming the ↗ corner */}
      <rect x='5' y='4' width='7' height='2' />
      <rect x='10' y='4' width='2' height='7' />
      {/* diagonal shaft from bottom-left into the corner */}
      <rect x='3' y='11' width='2' height='2' />
      <rect x='5' y='9' width='2' height='2' />
      <rect x='7' y='7' width='2' height='2' />
      <rect x='9' y='5' width='2' height='2' />
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────
   Tokens (used inline — design system only, no hard-coded variants)
   ────────────────────────────────────────────────────────────────── */
const C = {
  night: '#1F1F1B',
  oldWhite: 'var(--old-white)',
  gold: '#FFFB26',
  apple: '#FF5837',
  blue: '#7DC3FF',
  steel: 'var(--steel)', // #807E74 — hairlines / lighter borders
  steelDark: '#3E3F38', // darker border (header band + middle card)
  tagBg: 'var(--tag-bg)', // #302F2A — meta chips
  night64: 'rgba(31,31,27,0.64)',
  night32: 'rgba(31,31,27,0.32)',
  night08: 'rgba(31,31,27,0.08)',
  white88: 'rgba(233,230,212,0.88)',
  white64: 'rgba(233,230,212,0.64)',
  white48: 'rgba(233,230,212,0.48)',
  white40: 'rgba(233,230,212,0.4)',
  white32: 'rgba(233,230,212,0.32)',
  white20: 'rgba(233,230,212,0.2)',
  white12: 'rgba(233,230,212,0.12)',
  white08: 'rgba(233,230,212,0.08)',
};

/* ──────────────────────────────────────────────────────────────────
   02 — HERO
   ────────────────────────────────────────────────────────────────── */
function Hero({ beep }: { beep: Beep }) {
  const t = useT();

  const rule = '1px solid var(--steel)';
  // Figma header-strip text: Geist Mono 8px / 600 / −0.48px tracking
  const meta: React.CSSProperties = {
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    fontSize: 8,
    letterSpacing: '-0.06em',
    textTransform: 'uppercase',
  };

  return (
    <section
      id='top'
      className='m-hero'
      style={{
        position: 'relative',
        padding: '12px 64px 20px',
        background: C.night,
        color: C.oldWhite,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* full-bleed texture overlay (Figma "Texture" 4409:3957) */}
      <div
        aria-hidden
        className='m-hero-texture'
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          backgroundImage: 'url(/hero/texture.webp)',
          // match the global #texture-bg sizing so the grain is identical and
          // aligns at the hero→sections seam (both 100%-wide, tiled from top)
          backgroundSize: '100% auto',
          backgroundRepeat: 'repeat-y',
          backgroundPosition: 'top center',
          pointerEvents: 'none',
        }}
      />

      <div
        className='m-hero-inner'
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* ── Header strip — studio metadata ── */}
        <div
          className='m-hero-meta'
          data-reveal-hero
          style={{
            ...meta,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            padding: '8px 0',
            borderTop: rule,
            borderBottom: rule,
            color: C.white40,
          }}
        >
          <span
            style={{ display: 'inline-flex', gap: 20, whiteSpace: 'nowrap' }}
          >
            <span style={{ color: C.white64 }}>
              <S value={t.hero.breadcrumb} />
            </span>
            <span className='m-hero-meta-cmd'>
              <S value={t.hero.command} />
            </span>
          </span>
          <span className='m-hero-meta-mid'>
            <S value={t.hero.assumption} />
          </span>
          <span className='m-hero-meta-mid'>
            <S value={t.hero.location} />
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              whiteSpace: 'nowrap',
            }}
          >
            <span
              className='blink-dot'
              style={{
                width: 6,
                height: 6,
                background: C.apple,
                display: 'inline-block',
              }}
            />
            <S value={t.hero.sessionRecorded} />
          </span>
        </div>

        {/* ── Giant wordmark — WE [logo] BUILD ── */}
        <h1
          className='m-hero-wordmark'
          data-reveal-hero
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 232,
            lineHeight: 0.82,
            letterSpacing: '-0.04em',
            textTransform: 'uppercase',
            margin: '10px 0 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.05em',
          }}
        >
          <span>WE</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src='/hero/logo-90th.svg'
            alt='90th'
            className='m-hero-logobox'
            style={{
              flex: 'none',
              height: '0.34em',
              width: 'auto',
              display: 'block',
            }}
          />
          <span>BUILD</span>
        </h1>

        {/* ── Mid bar — claims ── */}
        <div
          className='m-hero-midbar'
          data-reveal-hero
          style={{
            ...meta,
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            padding: '16px 0',
            borderTop: rule,
            borderBottom: rule,
            color: C.oldWhite,
          }}
        >
          <span
            style={{ display: 'inline-flex', gap: 28, whiteSpace: 'nowrap' }}
          >
            <span>
              <S value={t.hero.nav14days} />
            </span>
            <span>
              <S value={t.hero.navCustomStack} />
            </span>
          </span>
          <span style={{ whiteSpace: 'nowrap' }}>
            <S value={t.hero.navDesign} />
          </span>
        </div>

        {/* ── Mobile-only tagline box — Figma mobile "Navigation Container"
            (343x38, bordered, Geist Mono 14). Hidden on desktop via the
            MainInner stylesheet; replaces the midbar below 760px. */}
        <div
          className='m-hero-tagline-m'
          data-reveal-hero
          style={{
            display: 'none',
            border: rule,
            padding: '12px 16px',
            fontFamily: 'var(--font-mono)',
            fontWeight: 500,
            fontSize: 14,
            textTransform: 'uppercase',
            color: C.oldWhite,
          }}
        >
          <S value={t.hero.navTagline} />
        </div>
      </div>
      {/* /.m-hero-inner — solo el texto; el video va aparte, debajo
              de la textura */}

      {/* ── Center visual — Figma "BG Video" (4409:3307) ──
          Capa propia, FUERA de .m-hero-inner, así pinta por DEBAJO de la
          textura (in-flow sin position → bajo la textura posicionada z1). El
          video da el alto extra del hero (scroll). mix-blend-mode:screen tira
          su fondo oscuro para que el night de la plataforma se vea como fondo
          del video, y la textura le pasa el grano por encima. */}
      <div
        className='m-hero-visual'
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 0',
        }}
      >
        <video
          src='/hero/bg-video.mp4'
          autoPlay
          loop
          muted
          playsInline
          aria-hidden
          className='m-hero-visual-img'
          style={{
            width: 837,
            maxWidth: '100%',
            height: 'auto',
            display: 'block',
            // lighten = max(video, bg). Necesita que videoBg <= pageBg.
            // brightness(0.92) empuja el render YUV→RGB del fondo del mp4
            // unos puntos abajo de #1F1F1B para que lighten clampee al page bg
            // de forma confiable. La línea de arte sigue muy por encima del bg
            // → apenas perceptible la baja de brillo.
            mixBlendMode: 'lighten',
            filter: 'brightness(0.92)',
          }}
        />
      </div>

      {/* ── Bottom row overlay ──
          Anchored to the FIRST viewport bottom but kept in the hero's document
          flow (absolute, NOT sticky): a one-viewport-tall box pinned at the
          hero top, with the row justified to its bottom. It scrolls AWAY with
          the page as you scroll down to reveal the rest of the BG video. */}
      <div
        className='m-hero-foot-overlay'
        style={{
          position: 'absolute',
          top: 0,
          left: 64,
          right: 64,
          height: 'calc(1200px * 100svh / 100vw)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          paddingBottom: 20,
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        <div
          className='m-hero-foot'
          data-reveal-hero
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            flexWrap: 'wrap',
          }}
        >
          <div
            className='m-hero-foot-info'
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 28,
              paddingLeft: 16,
              fontFamily: 'var(--font-mono)',
              fontWeight: 500,
              fontSize: 10,
              letterSpacing: 0,
              textTransform: 'uppercase',
              color: C.white40,
            }}
          >
            <span>
              <S value={t.hero.scrollDown} />
            </span>
            <span className='m-hero-foot-sep' style={{ color: C.white20 }}>
              /
            </span>
            <span
              className='m-hero-foot-space'
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <S value={t.hero.pressSpace} />
              <PixelBugIcon />
            </span>
          </div>

          <div
            className='m-hero-foot-ctas'
            style={{ display: 'inline-flex', gap: 10, flexWrap: 'wrap' }}
          >
            <BrutalButton
              href='#contacto'
              size='sm'
              icon={<CalendarIcon />}
              onMouseEnter={() => beep('hover')}
              onClick={() => beep('click')}
            >
              <S value={t.hero.cta1} />
            </BrutalButton>
            <BrutalButton
              href='#proceso'
              size='sm'
              icon={<ArrowRightIcon />}
              onMouseEnter={() => beep('hover')}
              onClick={() => beep('click')}
            >
              <S value={t.hero.cta2} />
            </BrutalButton>
          </div>
        </div>
      </div>

      <MobileNavBar beep={beep} />
    </section>
  );
}

/* ── Mobile Nav Bar — Figma mobile "Nav Bar" (375x78, hero bottom):
   [Menu ☰][logo] ............ [start a project]. Hidden on desktop (the
   side rails cover nav there); shown ≤760px via the MainInner stylesheet.
   Menu toggles a dropdown with the same section anchors as the left rail. */
function MobileNavBar({ beep }: { beep: Beep }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const box: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    height: 38,
    padding: '0 16px',
    border: '1px solid var(--steel)',
    background: 'rgba(31,31,27,0.64)',
    color: C.oldWhite,
    fontFamily: 'var(--font-mono)',
    fontWeight: 500,
    fontSize: 12,
    textDecoration: 'none',
    cursor: 'pointer',
  };
  const links = [
    { href: '#services', label: t.landing.rail.whatWeDo },
    { href: '#trabajo', label: t.landing.rail.ourWork },
    { href: '#trusted-by', label: t.landing.rail.partnerships },
    { href: '#process', label: t.landing.rail.howWeWork },
  ];
  return (
    <nav
      className='m-nav-m'
      aria-label='90th'
      style={{
        display: 'none',
        position: 'relative',
        zIndex: 4,
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '20px 0',
        marginTop: 'auto',
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 0 }}>
        <button
          type='button'
          aria-expanded={open}
          onClick={() => {
            beep('click');
            setOpen((v) => !v);
          }}
          style={box}
        >
          {/* hamburger — 3 pixel bars (Figma "menu" 18x18) */}
          <svg
            width={16}
            height={16}
            viewBox='0 0 16 16'
            shapeRendering='crispEdges'
            fill='currentColor'
            style={{ display: 'block' }}
          >
            <rect x='1' y='4' width='14' height='2' />
            <rect x='1' y='7' width='14' height='2' />
            <rect x='1' y='10' width='14' height='2' />
          </svg>
          Menu
        </button>
        <a
          href='#top'
          onClick={() => beep('click')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            height: 38,
            padding: '0 12px',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src='/logos/logo-white.svg'
            alt='90th'
            style={{ width: 87, height: 'auto', display: 'block' }}
          />
        </a>
      </div>
      <a
        href='#contacto'
        onClick={() => beep('click')}
        style={{
          ...box,
          fontSize: 10,
          fontWeight: 600,
        }}
      >
        {t.landing.rail.startProject}
      </a>

      {/* dropdown — section anchors, mirrors the desktop left rail */}
      {open && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            right: 0,
            marginBottom: 4,
            border: '1px solid var(--steel)',
            background: 'rgba(31,31,27,0.94)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => {
                beep('click');
                setOpen(false);
              }}
              style={{
                padding: '12px 16px',
                borderTop: i > 0 ? '1px solid var(--steel)' : 'none',
                color: C.oldWhite,
                fontFamily: 'var(--font-mono)',
                fontWeight: 500,
                fontSize: 12,
                textTransform: 'uppercase',
                textDecoration: 'none',
              }}
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}

/* ──────────────────────────────────────────────────────────────────
   04 — THE OFFER
   ────────────────────────────────────────────────────────────────── */
/* Figma "Container" (4409:3351) — services section "THREE TRACKS, ONE TEAM".
   Rebuilt 1:1 on the 1200px comp (absolute coords = Figma x, y−1267). The
   three dithered visuals live in /public/services (export pending). */
const SERVICES = [
  {
    num: '/01',
    tagNum: '.01',
    tag: 'live / web',
    title: 'Web development',
    desc: 'Marketing sites, e-commerce, landing pages, migrations. From scratch or rescuing a Webflow that aged badly. Performance-budgeted, accessible, on-brand.',
    price: 'From USD 1,000',
    meta: 'Weekly Code / framer',
    stroke: C.steel,
    visual: { type: 'img' as const, src: '/services/web.png', w: 362, h: 362 },
  },
  {
    num: '/02',
    tagNum: '.02',
    tag: 'live / product',
    title: 'Product design\n+ engineering',
    desc: "Lovable MVPs and v2s. We pair design and engineering in tight loops — Friday demos to real users, Monday we kill what didn't earn its place.",
    price: 'From USD 8,000 / MO',
    meta: 'Weekly ships',
    stroke: C.steelDark,
    visual: {
      type: 'img' as const,
      src: '/services/product.png',
      w: 426,
      h: 426,
    },
  },
  {
    num: '/03',
    tagNum: '.03',
    tag: 'live / partnership',
    title: 'Agency partnerships',
    desc: "The dev team your agency doesn't have. We embed white-label for 8+ weeks, ship the engineering your strategists promised, and disappear when you don't need us.",
    price: 'From USD 6,000 / MO',
    meta: 'Embed for 8+ weeks',
    stroke: C.steel,
    visual: {
      type: 'img' as const,
      src: '/services/partnership.png',
      w: 707,
      h: 426,
      fullBleed: true,
    },
  },
];

function Services() {
  const t = useT();
  const sectionRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null); // book-a-call (mirrors card 1)
  const headerRef = useRef<HTMLDivElement>(null); // "WHAT WE DO" band — sticky top
  const cardRefs = useRef<(HTMLElement | null)[]>([]); // cards — stack
  // Scroll-driven layout (stacking cards + book-a-call). Driven by
  // Lenis: useLenis runs this inside Lenis's rAF loop, so the transforms land
  // in the SAME frame as the (smooth) scroll → no jitter.
  const update = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const zoom = rect.width / 1200 || 1;
    // below 760 the comp re-flows natively (no zoom) → pin transforms off
    const mobile = window.innerWidth < 760;

    // constants (comp px)
    const HEADER_Y = 24; // header band Y in the section
    const CARD_TOP = [272, 697, 1122]; // each card Y in the section

    // ── stacking: pin the header + each card at the top (sticky line = 0) as
    //    they scroll up; later cards (DOM order) paint over earlier ones ──
    const sectionTopComp = rect.top / zoom;
    // release point: when the last card reaches the top, every pinned element
    // freezes its pin and the whole stack (header + cards) scrolls up together.
    const RELEASE = CARD_TOP[CARD_TOP.length - 1];
    const header = headerRef.current;
    if (header) {
      const cap = RELEASE - HEADER_Y;
      const ty = mobile
        ? 0
        : Math.max(0, Math.min(cap, -sectionTopComp - HEADER_Y));
      header.style.transform = `translate3d(0,${ty}px,0)`;
    }
    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      // Pin each card at the top, capped at the last card's offset (= RELEASE).
      // The last card's cap is 0 → it never pins (scrolls naturally, on top).
      const cap = RELEASE - CARD_TOP[i];
      const ty = mobile
        ? 0
        : Math.max(0, Math.min(cap, -sectionTopComp - CARD_TOP[i]));
      card.style.transform = `translate3d(0,${ty}px,0)`;
    });

    // ── book-a-call: sticky-bottom with a range. It starts at card 1's
    //    bottom-left (base top:611), sticks to the VIEWPORT bottom-left while
    //    scrolling, and when the last card arrives it rests at the LAST card's
    //    bottom-left and scrolls up with it (span = last − first card offset). ──
    const cta = ctaRef.current;
    if (cta) {
      const GAP = 24; // px above the viewport bottom
      const H = 63; // block height
      const bottomY = window.innerHeight / zoom - GAP - H; // viewport stick line
      const startY = 611; // card 1's bottom-left (= base top)
      const span = CARD_TOP[CARD_TOP.length - 1] - CARD_TOP[0]; // → last card BL
      const cty = mobile
        ? 0
        : Math.max(0, Math.min(span, bottomY - sectionTopComp - startY));
      cta.style.transform = `translate3d(0,${cty}px,0)`;
    }
  }, []);

  // run on every Lenis scroll frame → synced with the smooth scroll (no jitter)
  useLenis(update);

  // initial position + recompute on resize (zoom changes)
  useEffect(() => {
    update();
    const onResize = () => update();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [update]);

  const mono = (
    size: number,
    color: string,
    weight = 500,
  ): React.CSSProperties => ({
    fontFamily: 'var(--font-mono)',
    fontWeight: weight,
    fontSize: size,
    letterSpacing: 0,
    lineHeight: 1,
    textTransform: 'uppercase',
    color,
  });
  const display = (
    size: number,
    color: string,
    lh: number,
    ls: number,
  ): React.CSSProperties => ({
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
    fontSize: size,
    lineHeight: `${lh}px`,
    letterSpacing: `${ls}px`,
    textTransform: 'uppercase',
    color,
  });

  // shared content for the in-canvas and the fixed (portal'd) copies
  const bookACall = (
    <>
      <div
        style={{
          ...mono(10, C.white88),
          lineHeight: '14px',
          whiteSpace: 'pre-line',
          marginBottom: 8,
        }}
      >
        {'Something on\nyour mind?'}
      </div>
      <BrutalButton href='#contacto' size='sm' icon={<CalendarIcon />}>
        Book a call
      </BrutalButton>
    </>
  );

  return (
    <section
      ref={sectionRef}
      id='services'
      className='m-services'
      style={{
        position: 'relative',
        width: 1200,
        // Último card termina en 1548. Figma deja 226px de aire; nosotros
        // dejamos ~72px de aire antes del Footer.
        height: 1620,
        color: C.oldWhite,
      }}
    >
      {/* ── Header band — eyebrow + "THREE TRACKS, ONE TEAM." (sticky top) ── */}
      <div
        ref={headerRef}
        className='m-svc-header'
        style={{
          position: 'absolute',
          left: 64,
          top: 24,
          width: 1072,
          height: 200,
          borderTop: `1px solid ${C.steelDark}`,
          borderBottom: `1px solid ${C.steelDark}`,
          zIndex: 5,
          willChange: 'transform',
        }}
      >
        <div
          className='m-svc-header-divider'
          style={{
            position: 'absolute',
            left: 365,
            top: 0,
            width: 1,
            height: 200,
            background: C.steelDark,
          }}
        />
        {/* intersection markers (Figma checkbox glyphs 4409:3364/3365) —
            small squares tucked INSIDE the band: top one flush under the top
            line, bottom one flush above the bottom line; centered on divider */}
        {[0, 195].map((top) => (
          <span
            key={top}
            className='m-svc-header-mark'
            aria-hidden
            style={{
              position: 'absolute',
              left: 365,
              top,
              width: 5,
              height: 5,
              transform: 'translateX(-50%)',
              background: C.oldWhite,
            }}
          />
        ))}
        <div
          className='m-svc-eyebrow'
          style={{
            position: 'absolute',
            left: 413,
            top: 32,
            display: 'flex',
            gap: 16,
            ...mono(10, C.white88),
          }}
        >
          <span style={{ color: C.white48 }}>/02</span>
          <span>
            <S value={t.landing.services.eyebrow} />
          </span>
        </div>
        <h2
          className='m-svc-h2'
          data-reveal
          style={{
            position: 'absolute',
            left: 413,
            top: 60,
            margin: 0,
            ...display(64, C.white88, 51.2, -3.84),
          }}
        >
          <span style={{ display: 'block', color: C.white88 }}>
            <S value={t.landing.services.headlineA} />
          </span>
          <span style={{ display: 'block', color: C.white32 }}>
            <S value={t.landing.services.headlineB} />
          </span>
        </h2>
      </div>

      {/* ── Cards stack ── */}
      <div
        className='m-svc-stack'
        style={{
          position: 'absolute',
          left: 64,
          top: 272,
          width: 1042,
          zIndex: 6,
        }}
      >
        {SERVICES.map((s, i) => (
          <article
            key={i}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className='m-svc-card'
            style={{
              position: 'relative',
              display: 'flex',
              width: 1042,
              height: 426,
              // frosted glass: semi-transparent + blur the backdrop (the
              // previous stacked card + texture show through, blurred)
              background: 'rgba(31,31,27,0.76)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              border: `1px solid ${s.stroke}`,
              marginTop: i ? -1 : 0,
              willChange: 'transform',
            }}
          >
            {/* left visual — opaque night bg (= the images' own bg #1F1F1B) so
                the image merges into it instead of reading as a solid square.
                Grain overlay (same texture.webp as the hero / m-shell) sits on
                top of the image for consistency across the landing. */}
            <div
              className='m-svc-visual'
              style={{
                position: 'relative',
                width: 707,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                background: C.night,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.visual.src}
                alt=''
                aria-hidden
                className={
                  'fullBleed' in s.visual && s.visual.fullBleed
                    ? 'm-svc-img m-svc-img-bleed'
                    : 'm-svc-img'
                }
                style={{
                  ...('fullBleed' in s.visual && s.visual.fullBleed
                    ? {
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover' as const,
                      }
                    : {
                        width: s.visual.w,
                        height: s.visual.h,
                        objectFit: 'contain' as const,
                      }),
                  display: 'block',
                }}
              />
              {/* grain overlay — same params as .m-hero-texture so el grano
                  se ve continuo a través de la landing */}
              <div
                aria-hidden
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: 'url(/hero/texture.webp)',
                  backgroundSize: '100% auto',
                  backgroundRepeat: 'repeat-y',
                  backgroundPosition: 'top center',
                  pointerEvents: 'none',
                }}
              />
            </div>

            {/* right content column */}
            <div
              className='m-svc-content'
              style={{
                position: 'relative',
                width: 335,
                borderLeft: `1px solid ${C.steel}`,
              }}
            >
              {/* divider intersection markers (Figma 4409:3387/3406/3426/3427)
                  — top of every card (= the boundary between cards) plus the
                  bottom of the LAST card; tucked INSIDE, centered on divider */}
              <span
                aria-hidden
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: 5,
                  height: 5,
                  transform: 'translateX(-50%)',
                  background: C.oldWhite,
                }}
              />
              {i === SERVICES.length - 1 && (
                <span
                  aria-hidden
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 421,
                    width: 5,
                    height: 5,
                    transform: 'translateX(-50%)',
                    background: C.oldWhite,
                  }}
                />
              )}
              {/* label tag */}
              <div
                className='m-svc-tag'
                style={{
                  position: 'absolute',
                  top: 24,
                  left: 32,
                  height: 24,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '0 12px',
                  background: C.night64,
                  ...mono(8, C.white88),
                }}
              >
                <span style={{ color: C.white48 }}>{s.tagNum}</span>
                <span>{t.landing.services.items[i].tag}</span>
              </div>
              {/* bottom-anchored content block */}
              <div
                className='m-svc-block'
                style={{
                  position: 'absolute',
                  left: 32,
                  right: 32,
                  bottom: 24,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                }}
              >
                <span style={display(32, C.white32, 25.6, -1.28)}>{s.num}</span>
                <span
                  style={{
                    marginTop: 4,
                    whiteSpace: 'pre-line',
                    ...display(32, C.white88, 25.6, -1.28),
                  }}
                >
                  {t.landing.services.items[i].title}
                </span>
                <p
                  style={{
                    margin: '24px 0 0',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 400,
                    fontSize: 12,
                    lineHeight: '14.4px',
                    letterSpacing: 0,
                    color: C.white88,
                  }}
                >
                  {t.landing.services.items[i].desc}
                </p>
                <div style={{ marginTop: 32, display: 'flex' }}>
                  <span
                    style={{
                      height: 18,
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '0 8px',
                      background: C.white88,
                      ...mono(10, C.night64),
                    }}
                  >
                    {t.landing.services.items[i].price}
                  </span>
                  <span
                    style={{
                      height: 18,
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '0 8px',
                      background: C.tagBg,
                      ...mono(10, C.white88),
                    }}
                  >
                    {t.landing.services.items[i].meta}
                  </span>
                </div>
                <a
                  href='#contacto'
                  className='m-svc-cta'
                  style={{
                    marginTop: 32,
                    width: 152,
                    height: 30,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 16px',
                    background: C.gold,
                    textDecoration: 'none',
                    ...mono(10, C.night),
                  }}
                >
                  <span>{t.landing.services.cta}</span>
                  <ArrowOutwardIcon size={14} />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* ── Right rail (Figma 4409:3428) — naranja con trama azul WIP ── */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        aria-hidden
        src='/services/right-rail.svg'
        alt=''
        className='m-svc-rail'
        style={{
          position: 'absolute',
          left: 1106,
          top: 272,
          width: 30,
          height: 1278,
          display: 'block',
          pointerEvents: 'none',
          // por encima del header sticky (z:5) para que el border-bottom de
          // "What we do" no se vea sobre el rail.
          zIndex: 6,
        }}
      />

      {/* ── "Something on your mind? / Book a call" ──
          Base = card 1's bottom-left (top:611). The scroll handler sticks it to
          the viewport bottom-left while scrolling, then hands it to the last
          card's bottom-left. z-index:7 keeps it above the stacking cards. */}
      <div
        ref={ctaRef}
        className='m-svc-bookacall'
        style={{
          position: 'absolute',
          left: 80,
          top: 611,
          zIndex: 7,
          willChange: 'transform',
        }}
      >
        {bookACall}
      </div>

      <style>{`
        /* ── Services MOBILE — Figma "Root Frame" (375x2833): heading band,
           then the 3 cards stacked full-width (visual on top, copy below).
           Stacking/pin transforms are disabled by the scroll handler. */
        @media (max-width: 760px) {
          .m-services {
            width: auto !important;
            height: auto !important;
            padding: 64px 16px 48px !important;
          }
          .m-svc-header {
            position: static !important;
            width: auto !important;
            height: auto !important;
            padding: 24px 0 32px;
            transform: none !important;
          }
          .m-svc-header-divider, .m-svc-header-mark { display: none !important; }
          .m-svc-eyebrow { position: static !important; }
          .m-svc-h2 {
            position: static !important;
            margin-top: 24px !important;
            font-size: clamp(48px, 17vw, 76px) !important;
            letter-spacing: -0.06em !important;
            line-height: 0.8 !important;
          }
          .m-svc-stack { position: static !important; width: auto !important; }
          .m-svc-card {
            width: auto !important;
            height: auto !important;
            flex-direction: column !important;
            transform: none !important;
          }
          .m-svc-visual { width: 100% !important; padding: 12px 0; }
          .m-svc-img { width: min(265px, 80vw) !important; height: auto !important; }
          .m-svc-img-bleed { width: 100% !important; height: 265px !important; }
          .m-svc-content { width: auto !important; border-left: none !important; }
          /* divider intersection markers — no divider on mobile */
          .m-svc-content > span[aria-hidden] { display: none !important; }
          .m-svc-tag { left: 16px !important; }
          .m-svc-block {
            position: static !important;
            padding: 72px 16px 24px;
          }
          .m-svc-rail, .m-svc-bookacall { display: none !important; }
        }
      `}</style>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   05 — PROCESS
   ────────────────────────────────────────────────────────────────── */
function Process() {
  const t = useT();
  return (
    <section
      id='proceso'
      style={{
        background: C.night,
        color: C.oldWhite,
        padding: '120px 56px 40px',
        borderBottom: `1px solid ${C.white08}`,
      }}
      className='m-process'
    >
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: C.gold,
          fontWeight: 700,
          marginBottom: 48,
        }}
      >
        <S value={t.main.process.indexLabel} />
      </div>

      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 'clamp(24px, 3vw, 50px)',
          lineHeight: 0.98,
          letterSpacing: '-0.025em',
          margin: 0,
          maxWidth: '12ch',
          textTransform: 'uppercase',
        }}
      >
        <S value={t.process.title1} />
        <br />
        <S value={t.process.title2} />
        <br />
        <span
          style={{
            background: C.gold,
            color: C.night,
            padding: '2px 14px',
            display: 'inline-block',
            marginTop: 6,
          }}
        >
          <S value={t.main.process.title3} />
        </span>
      </h2>

      <p
        style={{
          marginTop: 40,
          maxWidth: 640,
          fontFamily: 'var(--font-mono)',
          fontSize: 16,
          lineHeight: 1.55,
          color: C.white64,
        }}
      >
        <S value={t.main.process.body} />
      </p>

      <div
        style={{
          marginTop: 88,
          borderTop: `1px solid ${C.white12}`,
        }}
      >
        {t.main.process.steps.map((step, i) => (
          <div
            key={i}
            className='m-step'
            style={{
              position: 'relative',
              borderBottom: `1px solid ${C.white12}`,
              padding: '40px 0',
              display: 'grid',
              gridTemplateColumns:
                'minmax(180px, 240px) minmax(0, 1fr) minmax(220px, 320px)',
              gap: 48,
              alignItems: 'start',
              transition: 'background 200ms ease',
            }}
          >
            <span
              aria-hidden
              className='m-step-ghost'
              style={{
                position: 'absolute',
                top: '50%',
                right: 32,
                transform: 'translateY(-50%)',
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: 'clamp(60px, 9vw, 140px)',
                lineHeight: 1,
                letterSpacing: '-0.03em',
                color: C.white08,
                pointerEvents: 'none',
                userSelect: 'none',
                transition: 'color 240ms ease',
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>

            <div
              style={{
                position: 'relative',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: C.gold,
              }}
            >
              <S value={step.days} />
            </div>

            <div style={{ position: 'relative' }}>
              <h3
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 'clamp(28px, 3.4vw, 44px)',
                  lineHeight: 1.05,
                  letterSpacing: '-0.025em',
                }}
              >
                <S value={step.title} />
              </h3>
              <p
                style={{
                  marginTop: 16,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 15,
                  lineHeight: 1.55,
                  color: C.white64,
                  maxWidth: 620,
                }}
              >
                <S value={step.body} />
              </p>
              {'callout' in step && step.callout ? (
                <div
                  style={{
                    marginTop: 20,
                    paddingLeft: 16,
                    borderLeft: `2px solid ${C.gold}`,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 13,
                    fontStyle: 'italic',
                    lineHeight: 1.5,
                    color: C.white64,
                    maxWidth: 580,
                  }}
                >
                  <S value={step.callout} />
                </div>
              ) : null}
            </div>

            <div
              style={{
                position: 'relative',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: C.white40,
                paddingTop: 6,
              }}
            >
              <div style={{ marginBottom: 8 }}>
                <S value={t.main.process.deliverableLabel} />
              </div>
              <div
                style={{
                  color: C.gold,
                  letterSpacing: '0.04em',
                  textTransform: 'none',
                  fontSize: 14,
                  lineHeight: 1.4,
                }}
              >
                <S value={step.deliverable} />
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
function GCorner({ x, y }: { x: 'l' | 'r'; y: 't' | 'b' }) {
  const top = y === 't' ? -7 : 'auto';
  const bottom = y === 'b' ? -7 : 'auto';
  const left = x === 'l' ? -7 : 'auto';
  const right = x === 'r' ? -7 : 'auto';
  return (
    <span
      aria-hidden
      style={{
        position: 'absolute',
        top,
        bottom,
        left,
        right,
        width: 14,
        height: 14,
        color: C.gold,
        fontFamily: 'var(--font-mono)',
        fontWeight: 700,
        fontSize: 18,
        lineHeight: '14px',
        textAlign: 'center',
        userSelect: 'none',
        pointerEvents: 'none',
      }}
    >
      +
    </span>
  );
}

function Guarantee() {
  const t = useT();
  return (
    <section
      id='garantia'
      style={{
        position: 'relative',
        background: '#0E0E0B',
        color: C.oldWhite,
        padding: '120px 56px',
        overflow: 'hidden',
        backgroundImage: `repeating-linear-gradient(45deg, ${C.white08} 0 1px, transparent 1px 14px)`,
      }}
      className='m-guarantee'
    >
      <div
        style={{
          position: 'relative',
          maxWidth: 1180,
          margin: '0 auto',
        }}
        className='m-guarantee-stack'
      >
        {/* Backplate — gold paper offset to mimic stacked card */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'translate(14px, 14px)',
            background: C.gold,
            border: `2px solid ${C.gold}`,
          }}
        />
        {/* Secondary thin offset line for extra depth */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'translate(7px, 7px)',
            border: `1px solid ${C.white20}`,
          }}
        />

        <div
          className='m-guarantee-frame'
          style={{
            position: 'relative',
            background: '#0E0E0B',
            border: `3px solid ${C.gold}`,
            padding: 0,
          }}
        >
          <GCorner x='l' y='t' />
          <GCorner x='r' y='t' />
          <GCorner x='l' y='b' />
          <GCorner x='r' y='b' />

          {/* Header — terminal/file stripe */}
          <header
            className='m-guarantee-header'
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              padding: '12px 22px',
              borderBottom: `2px solid ${C.gold}`,
              background: C.gold,
              color: C.night,
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
            }}
          >
            <span>
              <S value={t.main.guarantee.filename} />
            </span>
            <span
              style={{ display: 'inline-flex', gap: 14, alignItems: 'center' }}
            >
              <span style={{ opacity: 0.7 }}>
                <S value={t.main.guarantee.signed} />
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: C.night,
                  color: C.gold,
                  padding: '3px 10px',
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    background: C.gold,
                    display: 'inline-block',
                    animation: 'm-pulse 1.6s ease-in-out infinite',
                  }}
                />
                <S value={t.main.guarantee.active} />
              </span>
            </span>
          </header>

          {/* Body grid */}
          <div
            className='m-guarantee-body'
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)',
              gap: 0,
            }}
          >
            {/* LEFT — huge 60% block */}
            <div
              className='m-guarantee-left'
              style={{
                position: 'relative',
                padding: '56px 40px 48px',
                borderRight: `2px solid ${C.gold}`,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.28em',
                  textTransform: 'uppercase',
                  color: C.white40,
                  marginBottom: 12,
                }}
              >
                <S value={t.main.guarantee.refundLabel} />
              </div>

              <div
                className='m-guarantee-num'
                style={{
                  position: 'relative',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 'clamp(96px, 13vw, 180px)',
                  lineHeight: 0.85,
                  letterSpacing: '-0.05em',
                  color: C.gold,
                  marginLeft: '-0.02em',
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
                  padding: '8px 14px',
                  display: 'inline-flex',
                  gap: 18,
                  alignItems: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: '0.24em',
                  textTransform: 'uppercase',
                  transform: 'rotate(-1.2deg)',
                  boxShadow: `4px 4px 0 ${C.night}`,
                }}
              >
                {t.main.guarantee.tape.map((w, i) => (
                  <span
                    key={i}
                    style={{
                      display: 'inline-flex',
                      gap: 18,
                      alignItems: 'center',
                    }}
                  >
                    {i > 0 ? <span style={{ opacity: 0.55 }}>·</span> : null}
                    <span>
                      <S value={w} />
                    </span>
                  </span>
                ))}
              </div>

              {/* Vertical side-rail */}
              <div
                aria-hidden
                className='m-guarantee-rail'
                style={{
                  position: 'absolute',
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
              className='m-guarantee-right'
              style={{
                padding: '56px 44px 48px',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 'clamp(28px, 3.2vw, 46px)',
                  lineHeight: 0.98,
                  letterSpacing: '-0.025em',
                  textTransform: 'uppercase',
                  maxWidth: '16ch',
                }}
              >
                <S value={t.main.guarantee.title1} />
                <br />
                <S value={t.main.guarantee.title2} />
                <br />
                <span
                  style={{
                    background: C.gold,
                    color: C.night,
                    padding: '2px 14px',
                    display: 'inline-block',
                    boxShadow: `4px 4px 0 ${C.oldWhite}`,
                  }}
                >
                  <S value={t.main.guarantee.title3} />
                </span>
              </h2>

              <p
                style={{
                  marginTop: 28,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: C.white64,
                  maxWidth: '44ch',
                  borderLeft: `2px solid ${C.gold}`,
                  paddingLeft: 14,
                }}
              >
                <S value={t.main.guarantee.body} />
              </p>

              {/* Spec sheet */}
              <dl
                className='m-guarantee-spec'
                style={{
                  marginTop: 36,
                  padding: '20px 0 8px',
                  borderTop: `1px dashed ${C.white20}`,
                  borderBottom: `1px dashed ${C.white20}`,
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  gap: 0,
                }}
              >
                {t.main.guarantee.spec.map((row, idx) => (
                  <div
                    key={idx}
                    className='m-guarantee-row'
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(110px, 26%) 1fr auto',
                      alignItems: 'baseline',
                      gap: 10,
                      padding: '8px 0',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12,
                      letterSpacing: '0.04em',
                      color: C.oldWhite,
                    }}
                  >
                    <dt
                      style={{
                        fontWeight: 700,
                        letterSpacing: '0.18em',
                        textTransform: 'uppercase',
                        color: C.gold,
                        fontSize: 10,
                      }}
                    >
                      <S value={row.k} />
                    </dt>
                    <span
                      aria-hidden
                      style={{
                        borderTop: `1px dotted ${C.white20}`,
                        transform: 'translateY(-3px)',
                      }}
                    />
                    <dd
                      style={{
                        margin: 0,
                        textAlign: 'right',
                        color: C.oldWhite,
                      }}
                    >
                      <S value={row.v} />
                    </dd>
                  </div>
                ))}
              </dl>

              <p
                style={{
                  marginTop: 24,
                  fontFamily: 'var(--font-mono)',
                  fontStyle: 'italic',
                  fontSize: 12,
                  lineHeight: 1.55,
                  color: C.white40,
                  maxWidth: '52ch',
                }}
              >
                <S value={t.main.guarantee.note} />
              </p>
            </div>
          </div>

          {/* Footer barcode-ish strip */}
          <footer
            className='m-guarantee-foot'
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              padding: '10px 22px',
              borderTop: `2px solid ${C.gold}`,
              background: C.night,
              color: C.gold,
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
            }}
          >
            <span>
              <S value={t.main.guarantee.footL} />
            </span>
            <span
              aria-hidden
              style={{
                flex: 1,
                margin: '0 18px',
                height: 14,
                backgroundImage: `repeating-linear-gradient(90deg, ${C.gold} 0 2px, transparent 2px 5px, ${C.gold} 5px 6px, transparent 6px 11px)`,
              }}
            />
            <span>
              <S value={t.main.guarantee.footR} />
            </span>
          </footer>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   07 — DIFFERENTIATORS
   ────────────────────────────────────────────────────────────────── */
type DiffIconName = 'spark' | 'bolt' | 'target' | 'dialog' | 'clock' | 'shield';

function DiffIcon({ name, size = 28 }: { name: DiffIconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    shapeRendering: 'crispEdges' as const,
    style: { display: 'block' as const },
  };
  switch (name) {
    case 'spark':
      return (
        <svg {...common}>
          <rect x='11' y='0' width='2' height='24' />
          <rect x='0' y='11' width='24' height='2' />
          <rect x='4' y='4' width='2' height='2' />
          <rect x='6' y='6' width='2' height='2' />
          <rect x='18' y='18' width='2' height='2' />
          <rect x='16' y='16' width='2' height='2' />
          <rect x='4' y='18' width='2' height='2' />
          <rect x='6' y='16' width='2' height='2' />
          <rect x='18' y='4' width='2' height='2' />
          <rect x='16' y='6' width='2' height='2' />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...common}>
          <polygon points='14,1 3,14 11,14 9,23 21,10 13,10 16,1' />
        </svg>
      );
    case 'target':
      return (
        <svg {...common}>
          <path
            d='M1 1 H23 V23 H1 Z M1 1 V3 H21 V21 H3 V3 H1 Z'
            fillRule='evenodd'
          />
          <path
            d='M6 6 H18 V18 H6 Z M6 6 V8 H16 V16 H8 V8 H6 Z'
            fillRule='evenodd'
          />
          <rect x='11' y='11' width='2' height='2' />
        </svg>
      );
    case 'dialog':
      return (
        <svg {...common}>
          <path
            d='M1 2 H23 V18 H13 L8 23 V18 H1 Z M1 2 V4 H21 V16 H12 L10 18 V16 H3 V4 H1 Z'
            fillRule='evenodd'
          />
          <rect x='6' y='9' width='2' height='2' />
          <rect x='11' y='9' width='2' height='2' />
          <rect x='16' y='9' width='2' height='2' />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <path
            d='M1 1 H23 V23 H1 Z M1 1 V3 H21 V21 H3 V3 H1 Z'
            fillRule='evenodd'
          />
          <rect x='11' y='5' width='2' height='8' />
          <rect x='11' y='11' width='7' height='2' />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <polygon points='12,1 2,4 2,12 12,23 22,12 22,4' />
        </svg>
      );
  }
}

const DIFF_ICONS: DiffIconName[] = [
  'spark',
  'bolt',
  'target',
  'dialog',
  'clock',
  'shield',
];

function Differentiators() {
  const t = useT();
  return (
    <section
      style={{
        background: C.night,
        color: C.oldWhite,
        padding: '120px 56px',
        borderTop: `1px solid ${C.white08}`,
        borderBottom: `1px solid ${C.white08}`,
      }}
      className='m-diffs'
    >
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: C.gold,
          fontWeight: 700,
          marginBottom: 48,
        }}
      >
        <S value={t.main.diffs.indexLabel} />
      </div>

      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 'clamp(24px, 3vw, 50px)',
          lineHeight: 0.98,
          letterSpacing: '-0.025em',
          margin: 0,
          maxWidth: '14ch',
          textTransform: 'uppercase',
        }}
      >
        <S value={t.main.diffs.title1} />
        <br />
        <span
          style={{
            background: C.gold,
            color: C.night,
            padding: '2px 14px',
            display: 'inline-block',
            marginTop: 6,
          }}
        >
          <S value={t.main.diffs.title2} />
        </span>
      </h2>

      <p
        style={{
          marginTop: 32,
          maxWidth: 580,
          fontFamily: 'var(--font-mono)',
          fontSize: 16,
          lineHeight: 1.55,
          color: C.white64,
        }}
      >
        <S value={t.main.diffs.body} />
      </p>

      <div
        className='m-diffs-grid'
        style={{
          marginTop: 80,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 0,
          borderTop: `1px solid ${C.white12}`,
          borderLeft: `1px solid ${C.white12}`,
        }}
      >
        {t.main.diffs.items.map((d, i) => (
          <article
            key={i}
            className='m-diff-card'
            style={{
              borderRight: `1px solid ${C.white12}`,
              borderBottom: `1px solid ${C.white12}`,
              position: 'relative',
              transition: 'background 160ms ease',
            }}
          >
            <header
              className='m-diff-head'
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 24px',
                borderBottom: `1px solid ${C.white12}`,
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: C.white40,
                transition: 'color 160ms ease, border-color 160ms ease',
              }}
            >
              <span>{`// ${String(i + 1).padStart(2, '0')}`}</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  className='m-diff-dot'
                  style={{
                    width: 7,
                    height: 7,
                    background: C.gold,
                    display: 'inline-block',
                    transition: 'background 160ms ease',
                  }}
                />
                <S value={t.main.diffs.itemLabel} />
              </span>
            </header>

            <div className='m-diff-body' style={{ padding: '36px 24px 40px' }}>
              <div
                className='m-diff-icon'
                style={{
                  color: C.gold,
                  marginBottom: 28,
                  transition: 'color 160ms ease',
                }}
              >
                <DiffIcon name={DIFF_ICONS[i] ?? 'spark'} size={44} />
              </div>

              <h3
                className='m-diff-title'
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 22,
                  lineHeight: 1.05,
                  letterSpacing: '-0.02em',
                  textTransform: 'uppercase',
                  color: C.oldWhite,
                  transition: 'color 160ms ease',
                }}
              >
                <S value={`${d.title}.`} />
              </h3>

              <div
                className='m-diff-rule'
                style={{
                  marginTop: 24,
                  width: 56,
                  height: 3,
                  background: C.gold,
                  transition: 'background 160ms ease, width 200ms ease',
                }}
              />

              <p
                className='m-diff-text'
                style={{
                  marginTop: 24,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: C.white64,
                  transition: 'color 160ms ease',
                }}
              >
                <S value={d.body} />
              </p>

              <div
                className='m-diff-foot'
                style={{
                  marginTop: 28,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.24em',
                  textTransform: 'uppercase',
                  color: C.white40,
                  transition: 'color 160ms ease',
                }}
              >
                [ SPEC.{String(i + 1).padStart(2, '0')} ]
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
type CaseKey = 'infomanager' | 'romar' | 'ghamilton';
type Case = {
  key: CaseKey;
  image: string;
  href: string;
};
const CASES: Case[] = [
  {
    key: 'infomanager',
    image: '/projects/infomanager.jpg',
    href: 'https://www.infomanager.com.ar/',
  },
  {
    key: 'romar',
    image: '/projects/romar.jpg',
    href: 'https://gruporomar.com.ar/',
  },
  {
    key: 'ghamilton',
    image: '/projects/garcia-hamilton.jpg',
    href: 'https://www.ghamilton.com.ar/',
  },
];

function Cases({ beep }: { beep: Beep }) {
  const t = useT();
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.m-case-card');
    const step = (card?.offsetWidth ?? 360) + 0; // borders shared, no gap
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section
      id='trabajo'
      style={{
        background: C.night,
        color: C.oldWhite,
        padding: '120px 0 120px 56px',
      }}
      className='m-cases'
    >
      <div
        style={{
          paddingRight: 56,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 32,
          flexWrap: 'wrap',
        }}
        className='m-cases-header'
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: C.gold,
              fontWeight: 700,
              marginBottom: 48,
            }}
          >
            <S value={t.main.cases.indexLabel} />
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 'clamp(24px, 3vw, 50px)',
              lineHeight: 0.98,
              letterSpacing: '-0.025em',
              margin: 0,
              textTransform: 'uppercase',
            }}
          >
            <S value={t.main.cases.title1} />{' '}
            <span
              style={{
                background: C.gold,
                color: C.night,
                padding: '2px 14px',
                display: 'inline-block',
              }}
            >
              <S value={t.main.cases.title2} />
            </span>
          </h2>

          <p
            style={{
              marginTop: 32,
              maxWidth: 520,
              fontFamily: 'var(--font-mono)',
              fontSize: 16,
              lineHeight: 1.55,
              color: C.white64,
            }}
          >
            <S value={t.main.cases.body} />
          </p>
        </div>

        <div
          className='m-cases-nav'
          style={{ display: 'flex', gap: 0, marginBottom: 4 }}
          aria-label={t.main.cases.navAria}
        >
          <button
            type='button'
            aria-label={t.main.cases.prevAria}
            onMouseEnter={() => beep('hover')}
            onClick={() => {
              beep('click');
              scrollBy(-1);
            }}
            className='m-cases-nav-btn'
            style={{
              width: 56,
              height: 56,
              border: `1px solid ${C.white12}`,
              background: 'transparent',
              color: C.oldWhite,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: 18,
              padding: 0,
              position: 'relative',
              transition:
                'background 160ms ease, color 160ms ease, border-color 160ms ease',
            }}
          >
            ←
          </button>
          <button
            type='button'
            aria-label={t.main.cases.nextAria}
            onMouseEnter={() => beep('hover')}
            onClick={() => {
              beep('click');
              scrollBy(1);
            }}
            className='m-cases-nav-btn'
            style={{
              width: 56,
              height: 56,
              border: `1px solid ${C.white12}`,
              background: 'transparent',
              color: C.oldWhite,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: 18,
              padding: 0,
              position: 'relative',
              marginLeft: -1,
              transition:
                'background 160ms ease, color 160ms ease, border-color 160ms ease',
            }}
          >
            →
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className='m-cases-scroller'
        style={{
          marginTop: 72,
          display: 'flex',
          flexDirection: 'row',
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollSnapType: 'x mandatory',
          scrollPaddingLeft: 0,
          borderTop: `1px solid ${C.white12}`,
          borderBottom: `1px solid ${C.white12}`,
          paddingRight: 56,
        }}
      >
        {CASES.map((c, i) => (
          <a
            key={c.key}
            href={c.href}
            target='_blank'
            rel='noopener noreferrer'
            onMouseEnter={() => beep('hover')}
            onClick={() => beep('click')}
            onMouseMove={(e) => {
              const el = e.currentTarget;
              const visual = el.querySelector<HTMLElement>('.m-case-visual');
              if (!visual) return;
              const r = visual.getBoundingClientRect();
              const nx = (e.clientX - r.left) / r.width - 0.5;
              const ny = (e.clientY - r.top) / r.height - 0.5;
              const max = 18;
              visual.style.setProperty('--mx', `${(-nx * max).toFixed(2)}px`);
              visual.style.setProperty('--my', `${(-ny * max).toFixed(2)}px`);
            }}
            onMouseLeave={(e) => {
              const visual =
                e.currentTarget.querySelector<HTMLElement>('.m-case-visual');
              if (!visual) return;
              visual.style.setProperty('--mx', '0px');
              visual.style.setProperty('--my', '0px');
            }}
            className='m-case-card'
            style={{
              flex: 'none',
              width: 'clamp(280px, 30vw, 380px)',
              scrollSnapAlign: 'start',
              borderRight: `1px solid ${C.white12}`,
              borderLeft: i === 0 ? `1px solid ${C.white12}` : 'none',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              textDecoration: 'none',
              color: 'inherit',
              transition: 'background 160ms ease',
            }}
          >
            <header
              className='m-case-head'
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 24px',
                borderBottom: `1px solid ${C.white12}`,
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: C.white40,
                transition: 'color 160ms ease, border-color 160ms ease',
              }}
            >
              <span>{`// ${String(i + 1).padStart(2, '0')}`}</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  className='m-case-dot'
                  style={{
                    width: 7,
                    height: 7,
                    background: C.gold,
                    display: 'inline-block',
                    transition: 'background 160ms ease',
                  }}
                />
                <S value={t.main.cases.live} />
              </span>
            </header>

            <div
              className='m-case-visual'
              style={{
                aspectRatio: '5 / 3',
                position: 'relative',
                borderBottom: `1px solid ${C.white12}`,
                overflow: 'hidden',
                transition: 'border-color 160ms ease',
              }}
            >
              <div
                aria-hidden
                className='m-case-image'
                style={{
                  position: 'absolute',
                  inset: '-8%',
                  backgroundImage: `url(${c.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  imageRendering: 'pixelated',
                  transform:
                    'translate3d(var(--mx, 0px), var(--my, 0px), 0) scale(1.08)',
                  transition:
                    'transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1), filter 200ms ease',
                  willChange: 'transform',
                }}
              />
            </div>

            <div
              className='m-case-body'
              style={{
                padding: '28px 24px 32px',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
              }}
            >
              <div
                className='m-case-rubro'
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.22em',
                  textTransform: 'uppercase',
                  color: C.white40,
                  marginBottom: 14,
                  transition: 'color 160ms ease',
                }}
              >
                <S value={t.main.cases.items[c.key].rubro} />
              </div>

              <h3
                className='m-case-title'
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 24,
                  lineHeight: 1.05,
                  letterSpacing: '-0.02em',
                  textTransform: 'uppercase',
                  color: C.oldWhite,
                  transition: 'color 160ms ease',
                }}
              >
                <S value={`${t.main.cases.items[c.key].proyecto}.`} />
              </h3>

              <div
                className='m-case-rule'
                style={{
                  marginTop: 20,
                  width: 56,
                  height: 3,
                  background: C.gold,
                  transition: 'background 160ms ease, width 200ms ease',
                }}
              />

              <div
                className='m-case-foot'
                style={{
                  marginTop: 'auto',
                  paddingTop: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.24em',
                  textTransform: 'uppercase',
                  color: C.white40,
                  transition: 'color 160ms ease',
                }}
              >
                <span>[ CASE.{String(i + 1).padStart(2, '0')} ]</span>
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
function nextMonthLabel(months: readonly string[]) {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return `${months[next.getMonth()]} ${next.getFullYear()}`;
}

function FinalCTA({ beep }: { beep: Beep }) {
  const t = useT();
  const slotsLabel = t.main.finalCTA.slotsTemplate
    .replace('{n}', t.main.finalCTA.slotsCount)
    .replace('{month}', nextMonthLabel(t.main.months));
  return (
    <section
      id='contacto'
      style={{
        background: C.oldWhite,
        color: C.night,
        padding: '160px 56px',
        textAlign: 'center',
        borderTop: `1px solid ${C.night08}`,
        borderBottom: `1px solid ${C.night08}`,
      }}
      className='m-final'
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 14px',
          border: `1px solid ${C.night32}`,
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: C.night64,
          marginBottom: 56,
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            background: C.apple,
            display: 'inline-block',
            animation: 'm-pulse 1.6s ease-in-out infinite',
          }}
        />
        <S value={slotsLabel} />
      </div>

      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 'clamp(24px, 3vw, 50px)',
          lineHeight: 0.98,
          letterSpacing: '-0.025em',
          margin: '0 auto',
          maxWidth: '20ch',
          textTransform: 'uppercase',
        }}
      >
        <S value={t.main.finalCTA.title1} />{' '}
        <span
          style={{
            background: C.apple,
            color: C.oldWhite,
            padding: '2px 14px',
            display: 'inline-block',
          }}
        >
          <S value={t.main.finalCTA.title2} />
        </span>
      </h2>

      <p
        style={{
          margin: '40px auto 0',
          maxWidth: 620,
          fontFamily: 'var(--font-mono)',
          fontSize: 16,
          lineHeight: 1.6,
          color: C.night64,
        }}
      >
        <S value={t.main.finalCTA.body} />
      </p>

      <div
        style={{
          marginTop: 56,
          display: 'inline-flex',
          justifyContent: 'center',
        }}
      >
        <BrutalButton
          href={mailtoHref('hello@90th.tech', t.main.finalCTA.mailSubject)}
          size='lg'
          onMouseEnter={() => beep('hover')}
          onClick={() => beep('ok')}
        >
          <S value={t.main.finalCTA.cta} />
        </BrutalButton>
      </div>

      <div
        style={{
          marginTop: 16,
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          color: C.night64,
        }}
      >
        <S value={t.main.finalCTA.contactLabel} />:{' '}
        <a
          href={mailtoHref('hello@90th.tech', t.main.finalCTA.mailSubject)}
          onMouseEnter={() => beep('hover')}
          onClick={() => beep('click')}
          style={{
            color: 'inherit',
            textDecoration: 'underline',
            textUnderlineOffset: 4,
          }}
        >
          hello@90th.tech
        </a>
      </div>

      <div
        style={{
          marginTop: 36,
          display: 'flex',
          gap: 32,
          justifyContent: 'center',
          flexWrap: 'wrap',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: C.night64,
        }}
      >
        <span>
          <S value={t.main.finalCTA.foot1} />
        </span>
        <span>
          <S value={t.main.finalCTA.foot2} />
        </span>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   09b — SELECTED WORK (Figma 4409:3469 — 1:1 reconstruction)
   ────────────────────────────────────────────────────────────────── */
type SelectedWorkItem = {
  key: string;
  name: string;
  image: string;
  tags: string[];
};
const SELECTED_WORK_ITEMS: SelectedWorkItem[] = [
  {
    key: 'infomanager',
    name: 'Infomanager',
    image: '/projects/infomanager.jpg',
    tags: ['b2b', 'saas'],
  },
  {
    key: 'romar',
    name: 'Grupo Romar',
    image: '/projects/romar.jpg',
    tags: ['b2b', 'holding'],
  },
  {
    key: 'ghamilton',
    name: 'García Hamilton',
    image: '/projects/garcia-hamilton.jpg',
    tags: ['b2b', 'real-estate'],
  },
];

function SelectedWork() {
  const t = useT();
  const [active, setActive] = useState(0);
  // dirección del último cambio (+1 = next, -1 = prev) → alimenta las variants
  const [direction, setDirection] = useState(1);
  const [progress, setProgress] = useState(0); // 0..1 dentro del slot actual
  const total = SELECTED_WORK_ITEMS.length;
  const current = SELECTED_WORK_ITEMS[active];
  const SEGMENTS = 25;
  const SLOT_MS = 5000;

  // setter con dirección — usado por autoplay y por todos los nav controls
  const go = useCallback(
    (target: number, dir: 1 | -1) => {
      setDirection(dir);
      setActive(((target % total) + total) % total);
    },
    [total],
  );

  // auto-advance: rAF anima el progress 0→1 en SLOT_MS, luego salta al siguiente
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / SLOT_MS);
      setProgress(p);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        go(active + 1, 1);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, go]);

  const filledSegments = Math.round(progress * SEGMENTS);

  // variants para la transición de slides (image+title+tags+pill)
  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0 }),
  };
  const slideTransition = {
    x: { type: 'spring' as const, stiffness: 220, damping: 32 },
    opacity: { duration: 0.28, ease: 'easeOut' as const },
  };

  const mono = (
    size: number,
    color: string,
    opacity = 1,
  ): React.CSSProperties => ({
    fontFamily: 'var(--font-mono)',
    fontWeight: 500,
    fontSize: size,
    lineHeight: `${size}px`,
    letterSpacing: 0,
    color,
    opacity,
  });
  const display = (
    size: number,
    color: string,
    opacity = 1,
  ): React.CSSProperties => ({
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
    fontSize: size,
    lineHeight: `${Math.round(size * 0.8)}px`,
    letterSpacing: `${size * -0.06}px`,
    color,
    opacity,
  });

  return (
    <section
      id='trabajo'
      className='m-sw'
      style={{
        position: 'relative',
        width: 1200,
        // bg transparente → la textura global de #m-shell se ve a través
        background: 'transparent',
        color: C.oldWhite,
        padding: '48px 64px 64px',
      }}
    >
      {/* ── Row header: '22 · heading · '26 ── */}
      <div
        className='m-sw-row'
        style={{
          position: 'relative',
          width: 1072,
          height: 222,
          borderTop: `1px solid ${C.steelDark}`,
          borderBottom: `1px solid ${C.steelDark}`,
          display: 'grid',
          gridTemplateColumns: '244px 1fr 251px',
        }}
      >
        {/* Left column: '22 + since 2022 */}
        <div className='m-sw-col-side' style={{ position: 'relative' }}>
          <div
            style={{
              ...display(192, C.oldWhite, 0.16),
              position: 'absolute',
              left: 0,
              top: 44,
              lineHeight: '153.6px',
            }}
          >
            {'‘22'}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 108,
              top: 103,
              background: C.tagBg,
              padding: '4px 8px',
              ...mono(8, C.oldWhite, 0.88),
              textTransform: 'uppercase',
            }}
          >
            <S value={t.main.selectedWork.sinceTag} />
          </div>
        </div>

        {/* Center column: eyebrow + headline + actions */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 24,
            paddingBottom: 24,
            gap: 24,
          }}
        >
          {/* eyebrow */}
          <div data-reveal style={{ display: 'flex', gap: 12 }}>
            <span style={mono(10, C.oldWhite, 0.48)}>
              <S value={t.main.selectedWork.index} />
            </span>
            <span
              style={{
                ...mono(10, C.oldWhite, 0.88),
                textTransform: 'uppercase',
              }}
            >
              <S value={t.main.selectedWork.eyebrow} />
            </span>
          </div>

          {/* headline */}
          <div data-reveal style={{ textAlign: 'center' }}>
            <div
              style={{
                ...display(48, '#ffffff'),
                lineHeight: '38.4px',
                textTransform: 'uppercase',
              }}
            >
              <S value={t.main.selectedWork.title1} />
            </div>
            <div
              style={{
                ...display(48, C.oldWhite, 0.88),
                lineHeight: '38.4px',
                textTransform: 'uppercase',
              }}
            >
              <S value={t.main.selectedWork.title2} />
            </div>
          </div>

          {/* actions: hash-stripe + bug-pad + button + folder-pad + hash-stripe */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className='m-sw-deco' style={{ display: 'contents' }}>
              <HashStripe width={56} height={40} />
            </span>
            <div
              className='m-sw-deco'
              aria-hidden
              style={{
                width: 40,
                height: 40,
                background: 'rgba(233,230,212,0.32)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BugGlyph />
            </div>
            <a
              href='#cases'
              style={{
                width: 195,
                height: 38,
                background: C.night,
                border: `1px solid rgba(233,230,212,0.64)`,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 16px',
                margin: '0 4px',
                ...mono(14, C.oldWhite),
                textTransform: 'uppercase',
                textDecoration: 'none',
              }}
            >
              <S value={t.main.selectedWork.seeAll} />
              <ArrowRightGlyph />
            </a>
            <div
              className='m-sw-deco'
              aria-hidden
              style={{
                width: 38,
                height: 38,
                background: 'rgba(233,230,212,0.32)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FolderPlusGlyph />
            </div>
            <span className='m-sw-deco' style={{ display: 'contents' }}>
              <HashStripe width={56} height={40} />
            </span>
          </div>
        </div>

        {/* Right column: '26 + making cool S#!t */}
        <div className='m-sw-col-side' style={{ position: 'relative' }}>
          <div
            style={{
              ...display(192, C.oldWhite, 0.16),
              position: 'absolute',
              left: 0,
              top: 44,
              lineHeight: '153.6px',
            }}
          >
            {'‘26'}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 88.5,
              top: 102,
              background: C.tagBg,
              padding: '4px 8px',
              ...mono(8, C.oldWhite, 0.88),
              textTransform: 'uppercase',
            }}
          >
            <S value={t.main.selectedWork.makingTag} />
          </div>
        </div>
      </div>

      {/* ── Project card (image + header + nav + yellow pill) ── */}
      <div
        id='cases'
        className='m-sw-card'
        style={{
          position: 'relative',
          width: 1072,
          height: 580,
          marginTop: 48,
          scrollMarginTop: 24,
          backgroundColor: '#2a2a26',
          overflow: 'hidden',
        }}
      >
        {/* Slide layer animado (image bg + título + tags + pill) — keyed por active
            para que AnimatePresence haga slide horizontal según `direction`. */}
        <AnimatePresence custom={direction} initial={false} mode='sync'>
          <motion.div
            key={current.key}
            custom={direction}
            variants={slideVariants}
            initial='enter'
            animate='center'
            exit='exit'
            transition={slideTransition}
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${current.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              willChange: 'transform, opacity',
              zIndex: 1,
            }}
          >
            {/* Header: title + tags */}
            <div
              className='m-sw-head'
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                right: 0,
                padding: '16px 16px 0 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <h3
                style={{
                  margin: 0,
                  ...display(64, '#ffffff'),
                  lineHeight: '51.2px',
                  textTransform: 'uppercase',
                }}
              >
                {current.name}
              </h3>
              <div style={{ display: 'flex', gap: 2, marginTop: 17.5 }}>
                {current.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      background: C.tagBg,
                      padding: '4px 8px',
                      ...mono(8, C.oldWhite, 0.88),
                      textTransform: 'uppercase',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Yellow pill: marquee continuo "view case view case…" — fuera del
            slide layer, posición absoluta dentro del card, no se anima entre
            proyectos. El track tiene el texto duplicado para loop seamless
            con keyframe `marquee` (translateX 0 → -50%). */}
        <a
          href='#'
          aria-label={`View case ${current.name}`}
          className='m-sw-pill'
          style={{
            position: 'absolute',
            top: 140,
            right: 80,
            width: 162,
            height: 32,
            background: C.gold,
            color: C.night,
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden',
            textDecoration: 'none',
            zIndex: 30,
          }}
        >
          <div
            style={{
              ...mono(16, C.night),
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              animation: 'marquee 12s linear infinite',
              willChange: 'transform',
              textTransform: 'uppercase',
            }}
          >
            {/* dos sets idénticos × 8 copias cada uno → translateX 0 → -50%
                desplaza un set completo mientras el otro entra; sin seam visible. */}
            {Array.from({ length: 2 }).map((_, setIdx) => (
              <span
                key={setIdx}
                aria-hidden={setIdx === 1}
                style={{ display: 'inline-flex' }}
              >
                {Array.from({ length: 8 }).map((__, i) => (
                  <span key={i} style={{ paddingRight: 14 }}>
                    <S value={t.main.selectedWork.viewCase} />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </a>

        {/* Bottom gradient navigation — encima del slide */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 164,
            background:
              'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.44) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            zIndex: 20,
          }}
        >
          <button
            type='button'
            aria-label='Previous'
            className='m-sw-nav m-sw-nav-prev'
            onClick={() => go(active - 1, -1)}
            style={{
              ...mono(14, C.oldWhite, 0.88),
              background: 'none',
              border: 0,
              cursor: 'pointer',
              padding: '0 8px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span>[</span>
            <span
              className='m-sw-nav-arrow'
              style={{ transform: 'scaleX(-1)', display: 'inline-flex' }}
            >
              <ArrowRightGlyph size={12} />
            </span>
            <span>]</span>
          </button>
          <div
            style={{
              position: 'relative',
              display: 'flex',
              gap: 12,
              alignItems: 'center',
            }}
          >
            {SELECTED_WORK_ITEMS.map((it, i) => {
              const isActive = i === active;
              return (
                <button
                  key={it.key + i}
                  type='button'
                  onClick={() => go(i, i >= active ? 1 : -1)}
                  aria-label={`Show ${it.name}`}
                  style={{
                    position: 'relative',
                    width: 78,
                    height: 52,
                    padding: 0,
                    border: 0,
                    cursor: 'pointer',
                    backgroundImage: `url(${it.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundColor: '#313131',
                    outline: isActive ? `1px solid ${C.steel}` : 'none',
                    outlineOffset: 6,
                  }}
                >
                  {isActive && <ThumbBrackets />}
                </button>
              );
            })}
          </div>
          <button
            type='button'
            aria-label='Next'
            className='m-sw-nav m-sw-nav-next'
            onClick={() => go(active + 1, 1)}
            style={{
              ...mono(14, C.oldWhite, 0.88),
              background: 'none',
              border: 0,
              cursor: 'pointer',
              padding: '0 8px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span>[</span>
            <span className='m-sw-nav-arrow' style={{ display: 'inline-flex' }}>
              <ArrowRightGlyph size={12} />
            </span>
            <span>]</span>
          </button>
        </div>
      </div>

      {/* ── Pagination strip ── */}
      <div
        className='m-sw-pag'
        style={{
          position: 'relative',
          width: 1072,
          height: 36,
          border: `1px solid ${C.steel}`,
          display: 'grid',
          gridTemplateColumns: '16px 1fr 100px 12px',
          alignItems: 'stretch',
          marginTop: 0,
        }}
      >
        {/* left grid decoration */}
        <div
          aria-hidden
          style={{
            borderRight: `1px solid ${C.steel}`,
            backgroundImage: `repeating-linear-gradient(90deg, ${C.steel} 0 1px, transparent 1px 3.2px)`,
          }}
        />
        {/* 01 / 03 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 8,
            gap: 4,
          }}
        >
          <span style={mono(10, C.oldWhite, 0.48)}>
            {String(active + 1).padStart(2, '0')}
          </span>
          <span style={mono(10, C.oldWhite, 0.48)}>/</span>
          <span style={mono(10, C.oldWhite, 0.48)}>
            {String(total).padStart(2, '0')}
          </span>
        </div>
        {/* See more button */}
        <a
          href='#cases'
          className='m-sw-seemore'
          style={{
            background: C.night,
            border: `1px solid rgba(233,230,212,0.64)`,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 12px',
            ...mono(12, C.oldWhite),
            textDecoration: 'none',
            margin: -1,
          }}
        >
          <S value={t.main.selectedWork.seeMore} />
          <span
            aria-hidden
            style={{ ...mono(14, C.oldWhite), fontWeight: 700 }}
          >
            +
          </span>
        </a>
        {/* right grid decoration — X con líneas que van de esquina a esquina */}
        <div
          aria-hidden
          style={{
            borderLeft: `1px solid ${C.steel}`,
            position: 'relative',
          }}
        >
          <svg
            width='100%'
            height='100%'
            viewBox='0 0 12 36'
            preserveAspectRatio='none'
            style={{ display: 'block', position: 'absolute', inset: 0 }}
          >
            <line
              x1='0'
              y1='0'
              x2='12'
              y2='36'
              stroke='var(--steel)'
              strokeWidth='1'
              vectorEffect='non-scaling-stroke'
            />
            <line
              x1='12'
              y1='0'
              x2='0'
              y2='36'
              stroke='var(--steel)'
              strokeWidth='1'
              vectorEffect='non-scaling-stroke'
            />
          </svg>
        </div>

        {/* segmented bar — centrada absolutamente con respecto al strip completo */}
        <div
          className='m-sw-bar'
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `1px solid #d1cebe`,
            padding: '0 4px',
            gap: 1,
            height: 14,
          }}
        >
          {Array.from({ length: SEGMENTS }).map((_, i) => (
            <span
              key={i}
              style={{
                width: 4,
                height: 6,
                background: C.oldWhite,
                opacity: i < filledSegments ? 0.88 : 0.08,
                display: 'block',
                transition: 'opacity 100ms linear',
              }}
            />
          ))}
        </div>
      </div>

      <style>{`
        /* ── SelectedWork MOBILE — Figma "Container" (375x1056): heading
           block with 16px margins, full-bleed project card, pagination strip
           with page info left + segmented bar right. */
        @media (max-width: 760px) {
          .m-sw { width: auto !important; padding: 40px 0 48px !important; }
          .m-sw-row {
            width: auto !important;
            height: auto !important;
            margin: 0 16px;
            display: block !important;
            padding: 24px 0 32px;
          }
          /* '22 / '26 ghost-year side columns out */
          .m-sw-col-side { display: none !important; }
          .m-sw-deco { display: none !important; }
          /* headline left-aligned (Figma), eyebrow + button stay centered */
          .m-sw-row > div > div[data-reveal] + div[data-reveal] {
            text-align: left !important;
            align-self: stretch;
          }
          .m-sw-head h3 { font-size: 48px !important; line-height: 38.4px !important; }
          .m-sw-card { width: auto !important; height: 492px !important; }
          /* title + tags stack vertically on the image */
          .m-sw-head {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 12px;
            padding: 32px 16px 0 !important;
          }
          .m-sw-head > div { margin-top: 0 !important; }
          .m-sw-pill { display: none !important; }
          .m-sw-pag {
            width: auto !important;
            margin: 0 16px;
            grid-template-columns: 16px 1fr 12px !important;
          }
          .m-sw-seemore { display: none !important; }
          .m-sw-bar {
            left: auto !important;
            right: 16px !important;
            transform: translateY(-50%) !important;
          }
        }
      `}</style>
    </section>
  );
}

/* tiny pixel-art glyphs used by SelectedWork actions/thumbs */
/* "construction tape" diagonal hash — frames the action row */
function HashStripe({ width, height }: { width: number; height: number }) {
  return (
    <span
      aria-hidden
      style={{
        display: 'block',
        width,
        height,
        backgroundImage: `repeating-linear-gradient(135deg, ${C.oldWhite} 0 8px, transparent 8px 16px)`,
        opacity: 0.32,
      }}
    />
  );
}

function BugGlyph() {
  return (
    <svg
      width='16'
      height='16'
      viewBox='0 0 16 16'
      fill='currentColor'
      shapeRendering='crispEdges'
      style={{ color: C.oldWhite, display: 'block' }}
    >
      <rect x='6' y='2' width='4' height='2' />
      <rect x='4' y='4' width='8' height='2' />
      <rect x='2' y='6' width='12' height='6' />
      <rect x='4' y='12' width='8' height='2' />
      <rect x='0' y='8' width='2' height='2' />
      <rect x='14' y='8' width='2' height='2' />
    </svg>
  );
}
function ArrowRightGlyph({ size = 18 }: { size?: number } = {}) {
  // pixel-art arrow: cabeza más abierta (45°), stem fino (1px)
  // Usa currentColor → hereda del botón padre (para hover/gold)
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 12 12'
      shapeRendering='crispEdges'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      {/* stem (fino, 1px) */}
      <rect x='1' y='5' width='10' height='1' />
      {/* cabeza superior 45° */}
      <rect x='6' y='1' width='1' height='1' />
      <rect x='7' y='2' width='1' height='1' />
      <rect x='8' y='3' width='1' height='1' />
      <rect x='9' y='4' width='1' height='1' />
      {/* cabeza inferior 45° */}
      <rect x='9' y='6' width='1' height='1' />
      <rect x='8' y='7' width='1' height='1' />
      <rect x='7' y='8' width='1' height='1' />
      <rect x='6' y='9' width='1' height='1' />
    </svg>
  );
}
function FolderPlusGlyph() {
  return (
    <svg
      width='22'
      height='22'
      viewBox='0 0 22 22'
      fill='currentColor'
      shapeRendering='crispEdges'
      style={{ color: C.oldWhite, display: 'block' }}
    >
      <rect x='1' y='3' width='9' height='2' />
      <rect x='1' y='3' width='2' height='15' />
      <rect x='1' y='16' width='20' height='2' />
      <rect x='19' y='6' width='2' height='12' />
      <rect x='8' y='5' width='11' height='2' />
      <rect x='14' y='9' width='2' height='6' />
      <rect x='12' y='11' width='6' height='2' />
    </svg>
  );
}
function ThumbBrackets() {
  // 4 corner brackets that sit just outside the thumb
  const bracket = (corner: 'tl' | 'tr' | 'bl' | 'br') => {
    const top = corner.startsWith('t');
    const left = corner.endsWith('l');
    return (
      <span
        style={
          {
            position: 'absolute',
            width: 5,
            height: 5,
            background: C.steel,
            [top ? 'top' : 'bottom']: -7,
            [left ? 'left' : 'right']: -7,
          } as React.CSSProperties
        }
      />
    );
  };
  return (
    <>
      {bracket('tl')}
      {bracket('tr')}
      {bracket('bl')}
      {bracket('br')}
    </>
  );
}

/* ──────────────────────────────────────────────────────────────────
   09b — TRUSTED BY (constellation of partner logos converging to a
   bright yellow pill — node 4409:3565, 1200×975 comp)
   ────────────────────────────────────────────────────────────────── */
/* Partner metadata only — names + tooltip copy. 3D positions are
   generated programmatically (Fibonacci sphere) so there are zero
   hand-tuned coordinates to drift. `w` = placeholder label width. */
type TbLogo = { w?: number; name: string; meta: string };
/* No real partners yet — every node is an open slot. When partners land,
   swap these for { name, meta } real entries (and put the real names back
   in the hover card). */
const TB_LOGOS: TbLogo[] = Array.from({ length: 12 }, (_, i) => ({
  name: `Slot ${String(i + 1).padStart(2, '0')}`,
  meta: 'reserved · 2026',
}));

/* Logical container coordinate space (pre-zoom). The whole section lives
   inside #site-canvas which has `zoom: calc(100vw/1200px)`. EVERYTHING here
   is positioned in this 1072×663 logical space — the SVG (viewBox), the
   logo divs, and the pill — so the browser's zoom scales them uniformly
   and they stay consistent with each other.

   CRITICAL: this is why drei <Html> failed. drei computes pixel offsets
   from the canvas's measured (un-zoomed) size and applies them as
   transforms; the browser then zoom-multiplies those from the canvas
   top-left origin, pushing every logo down-right proportional to its
   distance from origin → the whole constellation drifted down-right of
   the CSS-centered pill. Projecting to this fixed logical space instead
   of the zoomed pixel size removes the bug entirely. */
const TB_CW = 1072;
const TB_CH = 663;
const TB_SPHERE_R = 1.5; // world radius of the constellation

/* Fibonacci sphere — N points spread uniformly on a unit sphere via the
   golden angle, latitudes offset by 1/N to avoid exact poles (so no logo
   sits on the Y rotation axis → all of them sweep under rotation). The
   centroid is subtracted so the cloud's center of mass is EXACTLY at the
   origin = the orbit target = the projected pill center. */
function tbFibonacciSphere(n: number): [number, number, number][] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pts: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * i + 1) / n; // (-1,1), offset → no poles
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    pts.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
  }
  // recenter on exact centroid
  const c = pts.reduce(
    (a, [x, y, z]) => [a[0] + x, a[1] + y, a[2] + z],
    [0, 0, 0],
  );
  c[0] /= n;
  c[1] /= n;
  c[2] /= n;
  return pts.map(([x, y, z]) => [
    (x - c[0]) * TB_SPHERE_R,
    (y - c[1]) * TB_SPHERE_R,
    (z - c[2]) * TB_SPHERE_R,
  ]);
}

/* Per-frame projector: reads the THREE camera, projects each world point
   to the LOGICAL 1072×663 space (NOT the zoomed pixel size), and writes
   the result imperatively to:
     • the logo div  → transform translate + scale (depth parallax) + z
     • the SVG line  → x1/y1 endpoint
   No React re-render per frame; positions are pure DOM writes. */
function TbProjector({
  positions,
  logosRef,
  linesRef,
  hoveredRef,
  cw,
  ch,
}: {
  positions: [number, number, number][];
  logosRef: React.MutableRefObject<(HTMLDivElement | null)[]>;
  linesRef: React.MutableRefObject<(SVGLineElement | null)[]>;
  hoveredRef: React.MutableRefObject<number | null>;
  cw: number;
  ch: number;
}) {
  const { camera } = useThree();
  const vRef = useRef(new Vector3());
  useFrame(() => {
    const v = vRef.current;
    const camDist = camera.position.length(); // target is origin
    const hov = hoveredRef.current;
    for (let i = 0; i < positions.length; i++) {
      const [wx, wy, wz] = positions[i];
      // distance camera→point for parallax scale (before projection mutates v)
      v.set(wx, wy, wz);
      const dist = camera.position.distanceTo(v);
      v.project(camera); // → NDC [-1,1]
      const sx = (v.x * 0.5 + 0.5) * cw;
      const sy = (-v.y * 0.5 + 0.5) * ch;
      // closer than camera-center → bigger; farther → smaller
      const scale = Math.min(1.35, Math.max(0.62, (camDist / dist) * 0.95));
      // depth 0..1 (1 = nearest) for z-index + opacity
      const depth = (v.z + 1) / 2; // NDC z 0(near)..1(far) in WebGL
      const near = 1 - depth;
      const isHov = i === hov;

      const logo = logosRef.current[i];
      if (logo) {
        // hovered logo: pin to readable scale + full opacity + top z so the
        // tooltip (a child, inherits opacity) renders solid above everything.
        const s = isHov ? Math.max(scale, 1) : scale;
        logo.style.transform = `translate(-50%,-50%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) scale(${s.toFixed(3)})`;
        logo.style.zIndex = isHov ? '999' : String(10 + Math.round(near * 20));
        logo.style.opacity = isHov ? '1' : (0.32 + near * 0.68).toFixed(2);
      }
      const line = linesRef.current[i];
      if (line) {
        line.setAttribute('x1', sx.toFixed(2));
        line.setAttribute('y1', sy.toFixed(2));
      }
    }
  });
  return null;
}

/* Empty driver: hosts the camera + OrbitControls (drag/touch) + the
   projector. Renders NOTHING visible — the constellation is plain DOM. */
function TbCameraRig({
  positions,
  logosRef,
  linesRef,
  hoveredRef,
  hovered,
  cw,
  ch,
}: {
  positions: [number, number, number][];
  logosRef: React.MutableRefObject<(HTMLDivElement | null)[]>;
  linesRef: React.MutableRefObject<(SVGLineElement | null)[]>;
  hoveredRef: React.MutableRefObject<number | null>;
  hovered: boolean;
  cw: number;
  ch: number;
}) {
  // narrow (portrait) container → pull the camera back so the full sphere
  // fits the reduced horizontal frustum (mobile comp)
  const camZ = cw / ch < 1 ? 6.4 : 4.2;
  return (
    <Canvas
      camera={{ position: [0, 0, camZ], fov: 50 }}
      style={{ position: 'absolute', inset: 0, cursor: 'grab' }}
      gl={{ antialias: false, alpha: true }}
      dpr={1}
    >
      <OrbitControls
        target={[0, 0, 0]}
        autoRotate={!hovered}
        autoRotateSpeed={2.2}
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.7}
        enableDamping
        dampingFactor={0.08}
        makeDefault
      />
      <TbProjector
        positions={positions}
        logosRef={logosRef}
        linesRef={linesRef}
        hoveredRef={hoveredRef}
        cw={cw}
        ch={ch}
      />
    </Canvas>
  );
}

/* 3D constellation — logos + lines are plain DOM in the logical 1072×663
   space (zoom-consistent); the Canvas only drives the camera. Each frame
   TbProjector writes positions onto the DOM nodes via refs. */
function TrustedByCanvas() {
  const [hovered, setHovered] = useState<number | null>(null);
  const logosRef = useRef<(HTMLDivElement | null)[]>([]);
  const linesRef = useRef<(SVGLineElement | null)[]>([]);
  // mirror of `hovered` the per-frame projector can read without re-subscribing
  const hoveredRef = useRef<number | null>(null);
  hoveredRef.current = hovered;
  const positions = useMemo(() => tbFibonacciSphere(TB_LOGOS.length), []);

  // Projection space = the container's LAYOUT size (offsetWidth ignores the
  // ancestor `zoom`, so on desktop this stays the logical 1072×663; on
  // mobile it follows the real container → constellation fits 375px).
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: TB_CW, h: TB_CH });
  // layout effect: medir ANTES del primer paint del cliente — que ni un
  // frame pinte el svg a 1072 en mobile
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () =>
      setSize({ w: el.offsetWidth || TB_CW, h: el.offsetHeight || TB_CH });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const tipBase: React.CSSProperties = {
    fontFamily: 'var(--font-mono)',
    fontWeight: 500,
    letterSpacing: 0,
    lineHeight: 1,
  };

  const cxPx = size.w / 2;
  const cyPx = size.h / 2;

  return (
    <>
      {/* size probe — fills the container, drives the projection space */}
      <div
        ref={boxRef}
        aria-hidden
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      />
      {/* invisible 3D driver — camera + OrbitControls + per-frame projector */}
      <TbCameraRig
        positions={positions}
        logosRef={logosRef}
        linesRef={linesRef}
        hoveredRef={hoveredRef}
        hovered={hovered !== null}
        cw={size.w}
        ch={size.h}
      />

      {/* SVG lines — logical viewBox, endpoints synced each frame */}
      <svg
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      >
        {TB_LOGOS.map((_, i) => (
          <line
            key={i}
            ref={(el) => {
              linesRef.current[i] = el;
            }}
            x1={cxPx}
            y1={cyPx}
            x2={cxPx}
            y2={cyPx}
            stroke={C.steelDark}
            strokeWidth={1}
            opacity={hovered === i ? 1 : 0.95}
          />
        ))}
      </svg>

      {/* logo overlay — absolute divs in logical space, positioned via
          refs each frame. pointer-events:none on the layer so drag on
          empty space reaches the canvas; each logo re-enables its own.
          z: the center pill sits at zIndex 5 (sibling layer), so the
          hover card (z inside THIS layer) can never paint above it from
          z2 — while something is hovered, lift the whole layer above the
          pill so the card isn't covered by the yellow block. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: hovered != null ? 6 : 2,
        }}
      >
        {TB_LOGOS.map((logo, i) => {
          const w = logo.w ?? 83;
          const isHovered = hovered === i;
          return (
            <div
              key={i}
              ref={(el) => {
                logosRef.current[i] = el;
              }}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: w,
                height: 16,
                // hovered node (and its card) above the sibling nodes
                zIndex: isHovered ? 5 : undefined,
                // transform set imperatively by TbProjector; this is the
                // pre-paint fallback (center) before the first frame
                transform: `translate(-50%,-50%) translate(${cxPx}px, ${cyPx}px)`,
                willChange: 'transform',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 500,
                  fontSize: 10,
                  letterSpacing: 0,
                  color: isHovered ? C.white88 : C.white64,
                  whiteSpace: 'nowrap',
                  pointerEvents: 'auto',
                  cursor: 'pointer',
                  userSelect: 'none',
                  transition: 'color 160ms ease',
                }}
              >
                {/* invisible hit-area extender */}
                <span
                  aria-hidden
                  style={{
                    position: 'absolute',
                    inset: '-12px -16px',
                    zIndex: 1,
                  }}
                />
                <span
                  aria-hidden
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: isHovered ? C.gold : C.white12,
                    flex: 'none',
                    transition: 'background 160ms ease',
                    position: 'relative',
                    zIndex: 2,
                  }}
                />
                <span style={{ position: 'relative', zIndex: 2 }}>
                  {logo.name}
                </span>

                {isHovered && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 24,
                      left: 0,
                      width: 200,
                      padding: '10px 12px',
                      background: C.night,
                      border: `1px solid ${C.steelDark}`,
                      pointerEvents: 'none',
                      zIndex: 30,
                    }}
                  >
                    <div
                      style={{
                        ...tipBase,
                        fontSize: 8,
                        color: C.white48,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      partner slot
                    </div>
                    <div
                      style={{
                        ...tipBase,
                        marginTop: 4,
                        fontSize: 12,
                        fontWeight: 600,
                        color: C.gold,
                        textTransform: 'uppercase',
                      }}
                    >
                      Coming soon
                    </div>
                    <div
                      style={{
                        ...tipBase,
                        marginTop: 4,
                        fontSize: 10,
                        color: C.white48,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {logo.meta}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function TrustedBy() {
  const t = useT();
  const mono = (
    size: number,
    color: string,
    weight = 500,
  ): React.CSSProperties => ({
    fontFamily: 'var(--font-mono)',
    fontWeight: weight,
    fontSize: size,
    letterSpacing: 0,
    lineHeight: 1,
    color,
  });
  const display = (
    size: number,
    color: string,
    lh: number,
    ls: number,
  ): React.CSSProperties => ({
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
    fontSize: size,
    lineHeight: `${lh}px`,
    letterSpacing: `${ls}px`,
    color,
  });

  // tiny old-white intersection square (Figma "Checkbox" 5×5 markers)
  const marker = (left: number, top: number) => (
    <span
      aria-hidden
      className='m-tb-marker'
      style={{
        position: 'absolute',
        left,
        top,
        width: 5,
        height: 5,
        transform: 'translate(-50%,-50%)',
        background: C.oldWhite,
        zIndex: 2,
      }}
    />
  );

  return (
    <section
      id='trusted-by'
      className='m-tb'
      style={{
        position: 'relative',
        width: 1200,
        color: C.oldWhite,
      }}
    >
      {/* ── Side rails — vertical borders down the full content column,
          from the header top to the bottom of the orange sign-off bar ── */}
      <div
        aria-hidden
        className='m-tb-rails'
        style={{
          position: 'absolute',
          left: 64,
          top: 0,
          width: 1072,
          height: 975.56,
          borderLeft: `1px solid ${C.steelDark}`,
          borderRight: `1px solid ${C.steelDark}`,
          pointerEvents: 'none',
          zIndex: 6,
        }}
      />

      {/* ── Header band (264) ── */}
      <div
        className='m-tb-header'
        style={{
          position: 'absolute',
          left: 64,
          top: 0,
          width: 1072,
          height: 264,
          borderTop: `1px solid ${C.steelDark}`,
          borderBottom: `1px solid ${C.steelDark}`,
          // above the side rails (z6) so the corner intersection markers
          // paint over the vertical borders
          zIndex: 7,
        }}
      >
        {/* 4 corners + 2 central divider markers */}
        {marker(0, 0)}
        {marker(1072, 0)}
        {marker(0, 264)}
        {marker(1072, 264)}
        {marker(443, 0)}
        {marker(443, 264)}

        {/* central divider line */}
        <div
          className='m-tb-divider'
          style={{
            position: 'absolute',
            left: 443,
            top: 0,
            width: 1,
            height: 264,
            background: C.steelDark,
          }}
        />

        {/* LEFT — tag pill + partner counts */}
        <div
          className='m-tb-tag'
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '0 12px',
            height: 24,
            background: C.night64,
            ...mono(8, C.white88, 500),
            textTransform: 'uppercase',
          }}
        >
          <span>our</span>
          <span style={{ color: C.white48 }}>[ future ]</span>
          <span>partners</span>
        </div>

        <div
          className='m-tb-counts'
          style={{
            position: 'absolute',
            bottom: 24,
            left: 24,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            ...mono(10, C.white48),
            textTransform: 'uppercase',
          }}
        >
          <span>{TB_LOGOS.length} partner slots</span>
          <span>•</span>
          <span>opening 2026</span>
        </div>

        {/* RIGHT — section number + headline + description + index */}
        <div
          className='m-tb-eyebrow'
          data-reveal
          style={{
            position: 'absolute',
            top: 24,
            left: 467,
            display: 'inline-flex',
            gap: 26,
            ...mono(10, C.white88),
            textTransform: 'uppercase',
          }}
        >
          <span style={{ color: C.white48 }}>/04</span>
          <span>
            <S value={t.landing.trusted.eyebrow} />
          </span>
        </div>

        <h2
          className='m-tb-h2'
          data-reveal
          style={{
            position: 'absolute',
            top: 58,
            left: 467,
            margin: 0,
            textTransform: 'uppercase',
            ...display(64, C.white32, 51.2, -3.84),
          }}
        >
          <span style={{ display: 'block' }}>
            <S value={t.landing.trusted.headlineA} />
          </span>
          <span style={{ display: 'block', color: C.white88 }}>
            <S value={t.landing.trusted.headlineB} />
          </span>
        </h2>

        <p
          className='m-tb-desc'
          data-reveal
          style={{
            position: 'absolute',
            top: 184,
            left: 467,
            width: 344,
            margin: 0,
            fontFamily: 'var(--font-mono)',
            fontWeight: 400,
            fontSize: 12,
            lineHeight: '14.4px',
            letterSpacing: 0,
            color: C.white88,
          }}
        >
          <S value={t.landing.trusted.desc} />
        </p>

        <div
          className='m-tb-index'
          style={{
            position: 'absolute',
            top: 184,
            right: 24,
            display: 'flex',
            flexDirection: 'column',
            ...mono(12, C.white32, 400),
            lineHeight: '14.4px',
          }}
        >
          <span>01</span>
          <span>02</span>
          <span>03</span>
          <span>04</span>
        </div>
      </div>

      {/* ── Logo Container (663) — R3F constellation canvas ── */}
      <div
        className='m-tb-canvas'
        style={{
          position: 'absolute',
          left: 64,
          top: 264,
          width: 1072,
          height: 663,
          borderBottom: `1px solid ${C.steelDark}`,
          overflow: 'hidden',
        }}
      >
        <TrustedByCanvas />

        {/* Center pill — pinned to container center. The constellation lines
            converge here (world origin → canvas center). The pill itself is
            given real 3D volume: a perspective wrapper + a gently floating
            tilt (rotateX/Y) + an extruded slab (stacked translateZ faces in
            preserve-3d) so it reads as a solid block at the sphere's core.
            It rotates about its own center → center pixel stays fixed →
            lines still converge. */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            perspective: '700px',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          <div className='tb-pill'>
            {/* extruded depth faces — darker gold slabs pushed back in Z */}
            <span
              aria-hidden
              className='tb-pill-face'
              style={{ background: '#b8b41c' }}
            />
            <span
              aria-hidden
              className='tb-pill-face'
              style={{ background: '#7d7a12' }}
            />
            <span className='tb-pill-front'>{t.landing.trusted.pill}</span>
          </div>
        </div>
        <style>{`
          .tb-pill {
            position: relative;
            transform-style: preserve-3d;
            animation: tb-pill-float 9s ease-in-out infinite;
            will-change: transform;
          }
          .tb-pill-front,
          .tb-pill-face {
            display: inline-flex;
            align-items: center;
            height: 32px;
            padding: 0 12px;
            font-family: var(--font-mono);
            font-weight: 500;
            font-size: 14px;
            line-height: 14px;
            letter-spacing: 0;
            text-transform: uppercase;
            white-space: nowrap;
          }
          .tb-pill-front {
            position: relative;
            background: ${C.gold};
            color: ${C.night};
            transform: translateZ(10px);
            box-shadow: 0 0 0 1px rgba(31,31,27,0.25);
          }
          /* depth faces sit behind the front, same footprint, stepped back in
             Z so the slab has visible thickness as it tilts */
          .tb-pill-face {
            position: absolute;
            inset: 0;
            color: transparent;
          }
          .tb-pill-face:nth-child(1) { transform: translateZ(4px); }
          .tb-pill-face:nth-child(2) { transform: translateZ(-2px); }
          @keyframes tb-pill-float {
            0%   { transform: rotateX(9deg)  rotateY(-14deg); }
            50%  { transform: rotateX(13deg) rotateY(14deg); }
            100% { transform: rotateX(9deg)  rotateY(-14deg); }
          }
          @media (prefers-reduced-motion: reduce) {
            .tb-pill { animation: none; transform: rotateX(10deg) rotateY(-8deg); }
          }
        `}</style>
      </div>

      {/* ── Footer bar (Figma 4409:3660) — sign-off strip, top 927, h≈24.5 ── */}
      <div
        className='m-tb-signoff'
        style={{
          position: 'absolute',
          left: 64,
          top: 927,
          width: 1072,
          height: 24.56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          fontFamily: 'var(--font-mono)',
          fontWeight: 500,
          fontSize: 8,
          letterSpacing: 0,
          textTransform: 'uppercase',
          color: C.white48,
        }}
      >
        <span>Fast. And done properly.</span>
        <span>90th garage</span>
      </div>

      {/* ── Decorative vector bar (Figma 4409:3663) — yellow base with the
          orange dithered pattern on top, top ≈951.5, 1072×24 ── */}
      <div
        aria-hidden
        className='m-tb-vector'
        style={{
          position: 'absolute',
          left: 64,
          top: 951.56,
          width: 1072,
          height: 24,
          background: C.gold,
          pointerEvents: 'none',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=''
          src='/trusted/sign-off-bar.svg'
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'block',
          }}
        />
      </div>

      {/* spacer gives the section its full height (Figma 975.56) so the
          absolutely-positioned header + canvas + footer bars are reserved */}
      <div aria-hidden className='m-tb-spacer' style={{ height: 975.56 }} />

      <style>{`
        /* ── TrustedBy MOBILE — Figma "Frame 48099112" (375x1027): header
           keeps only eyebrow + headline; the constellation re-flows to the
           full container width (projection space follows the real size). */
        @media (max-width: 760px) {
          .m-tb { width: auto !important; }
          .m-tb-rails, .m-tb-marker, .m-tb-divider, .m-tb-tag,
          .m-tb-counts, .m-tb-desc, .m-tb-index, .m-tb-spacer {
            display: none !important;
          }
          .m-tb-header {
            position: static !important;
            width: auto !important;
            height: auto !important;
            padding: 24px 16px 40px;
          }
          .m-tb-eyebrow { position: static !important; }
          .m-tb-h2 {
            position: static !important;
            margin-top: 24px !important;
            font-size: clamp(44px, 16vw, 64px) !important;
            letter-spacing: -0.06em !important;
            line-height: 0.8 !important;
          }
          /* relative (NO static): el svg de líneas, el Canvas y los logos son
             hijos absolutos — static los sacaba de este containing block y el
             svg SSR (1072px) desbordaba el documento SIN que el overflow:hidden
             pudiera clipearlo (el clipping solo aplica dentro de la cadena de
             containing blocks). */
          .m-tb-canvas {
            position: relative !important;
            top: auto !important;
            left: auto !important;
            width: auto !important;
            border-top: 1px solid ${C.steelDark};
          }
          .m-tb-signoff {
            position: static !important;
            width: auto !important;
            height: auto !important;
            padding: 8px 16px !important;
          }
          /* relative (NO static): el img de la trama es absolute inset:0 y
             necesita este div como containing block — static lo anclaba a la
             sección y la trama quedaba flotando en el medio. */
          .m-tb-vector {
            position: relative !important;
            top: auto !important;
            left: auto !important;
            width: auto !important;
          }
        }
      `}</style>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   10 — FOOTER
   ────────────────────────────────────────────────────────────────── */
function MainFooter() {
  const t = useT();
  const cellBase: React.CSSProperties = {
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    fontSize: 9,
    letterSpacing: '-0.06em',
    color: C.steelDark,
    textTransform: 'uppercase',
    display: 'flex',
    alignItems: 'center',
    padding: '0 10px',
    border: `1px solid ${C.steelDark}`,
    height: 18,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
  };

  return (
    <footer
      className='m-footer'
      style={{
        background: 'transparent',
        padding: '0 64px',
        fontFamily: 'var(--font-mono)',
      }}
    >
      {/* ── Orange tagline bar ── */}
      <div
        className='m-footer-bar'
        data-reveal
        style={{
          background: C.apple,
          color: C.night,
          padding: '0 20px',
          height: 60,
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: 16,
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: 0,
          textTransform: 'uppercase',
        }}
      >
        <span style={{ textAlign: 'left' }}>
          <S value={t.main.footer.tagline} />
        </span>
        <span
          style={{
            lineHeight: 0,
            display: 'inline-flex',
            justifyContent: 'center',
          }}
        >
          {/* logo recoloreado vía mask para coincidir con el texto del bar */}
          <span
            role='img'
            aria-label='90th'
            style={{
              display: 'block',
              width: 48,
              height: 20,
              backgroundColor: C.night,
              WebkitMaskImage: 'url(/hero/logo-90th.svg)',
              maskImage: 'url(/hero/logo-90th.svg)',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
            }}
          />
        </span>
        <span style={{ textAlign: 'right' }}>
          <S value={t.main.footer.brand} />
        </span>
      </div>

      {/* ── Barcode-style data grid ── */}
      <div
        className='m-footer-grid'
        style={{
          display: 'flex',
          flexDirection: 'column',
          marginTop: -1,
        }}
      >
        {/* Row 1: five even-ish cells */}
        <div
          className='m-footer-row1'
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr',
          }}
        >
          <div style={cellBase}>0.045315</div>
          <div style={{ ...cellBase, marginLeft: -1 }}>87849-5022</div>
          <div style={{ ...cellBase, marginLeft: -1 }}>90th.tech</div>
          <div style={{ ...cellBase, marginLeft: -1 }}>25,490</div>
          <div
            style={{ ...cellBase, marginLeft: -1, justifyContent: 'flex-end' }}
          >
            90th garage
          </div>
        </div>

        {/* Row 2: barcode-ish denser data */}
        <div
          className='m-footer-row2'
          style={{
            display: 'grid',
            gridTemplateColumns:
              '1.55fr 0.55fr 0.55fr 1.1fr 0.6fr 0.32fr 0.32fr 2.8fr',
            marginTop: -1,
          }}
        >
          <div style={{ ...cellBase, justifyContent: 'center' }}>0.045315</div>
          <div
            style={{ ...cellBase, marginLeft: -1, justifyContent: 'center' }}
          >
            47340
          </div>
          <div
            style={{ ...cellBase, marginLeft: -1, justifyContent: 'center' }}
          >
            375
          </div>
          <div
            style={{ ...cellBase, marginLeft: -1, justifyContent: 'center' }}
          >
            978-0-7960-1823-6
          </div>
          <div
            style={{ ...cellBase, marginLeft: -1, justifyContent: 'center' }}
          >
            375
          </div>
          <div
            style={{
              ...cellBase,
              marginLeft: -1,
              justifyContent: 'center',
              color: C.apple,
            }}
          >
            m
          </div>
          <div
            style={{
              ...cellBase,
              marginLeft: -1,
              justifyContent: 'center',
              color: C.apple,
            }}
          >
            00
          </div>
          <div style={{ ...cellBase, marginLeft: -1 }}>
            <span style={{ marginLeft: 'auto', marginRight: 'auto' }}>
              garAge
            </span>
          </div>
        </div>
      </div>

      {/* visually-hidden copyright for SEO/a11y */}
      <span
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        <S value={t.main.footer.copyright} />
      </span>

      <style>{`
        /* ── MainFooter MOBILE — Figma strip (375x96): tagline row fs8,
           barcode rows compressed to the cells the mobile comp keeps. */
        @media (max-width: 760px) {
          .m-footer { padding: 0 16px !important; }
          .m-footer-bar {
            height: 44px !important;
            padding: 0 12px !important;
            font-size: 8px !important;
            gap: 8px !important;
          }
          .m-footer-grid { font-size: 6px; }
          .m-footer-row1 { grid-template-columns: 1fr 1fr 1fr !important; }
          .m-footer-row1 > div:nth-child(2),
          .m-footer-row1 > div:nth-child(4) { display: none !important; }
          .m-footer-row2 {
            grid-template-columns: 1.5fr 0.6fr 0.6fr 0.4fr 0.4fr 1.5fr !important;
          }
          .m-footer-row2 > div:nth-child(2),
          .m-footer-row2 > div:nth-child(4) { display: none !important; }
          .m-footer-grid > div > div { font-size: 6px !important; padding: 0 6px !important; }
        }
      `}</style>
    </footer>
  );
}

/* ──────────────────────────────────────────────────────────────────
   FOUR VERBS — Figma 4409:3665
   "Four verbs / every week." → Think · Build · Test · Ship process
   ────────────────────────────────────────────────────────────────── */
function FourVerbs() {
  const t = useT();
  const { lang } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const steps = [
    {
      n: '01',
      word: t.process.think.word,
      copy: t.process.think.copy,
      art: '/process/think.png',
    },
    {
      n: '02',
      word: t.process.build.word,
      copy: t.process.build.copy,
      art: '/process/build.png',
    },
    {
      n: '03',
      word: t.process.test.word,
      copy: t.process.test.copy,
      art: '/process/test.png',
    },
    {
      n: '04',
      word: t.process.ship.word,
      copy: t.process.ship.copy,
      art: '/process/ship.png',
    },
  ];

  // Pin each card right below the sticky header. PIN_Y debe matchear el
  // BOTTOM del header sticky (= .m-fv-header height + top: 0). El header
  // mide 222 (1:1 Figma 4409:3665) → PIN_Y = 222.
  // CARD_TOP[i] = Y position natural del card i dentro del section (design).
  // OJO: los valores tienen que reflejar el flow REAL del DOM. Cálculo:
  //   80 (padding-top) + 10 (eyebrow content) + 40 (collapsed eyebrow-mb
  //   con header-mt) + 222 (header height) + 40 (header mb) + 16 (row1
  //   padding-top) = 408 → card 1
  // Cada card subsiguiente suma 32 (row padding-top) + 288 (card) + 40
  // (row spacer interno) = 360 — excepto el último (sin spacer post).
  // Last value = release point; all cards travel together past it.
  // En MOBILE (<760, sin zoom) el flow es nativo y las alturas variables →
  // las posiciones se MIDEN del DOM (offsetTop/offsetHeight no se afectan
  // por los translate3d que aplicamos, a diferencia de getBoundingClientRect).
  const PIN_Y = 222;
  const CARD_TOP = [408, 768, 1128, 1488];
  const headerRef = useRef<HTMLDivElement>(null);

  const update = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const mobile = window.innerWidth < 760;
    // sin zoom en mobile: 1 unidad = 1px real
    const zoom = mobile ? 1 : rect.width / 1200 || 1;
    const sectionTopComp = rect.top / zoom;

    let pinY = PIN_Y;
    let cardTop = CARD_TOP;
    let scrollOut = 288; // one desktop card height
    if (mobile) {
      // header sticky a top:0 → su bottom on-screen = su altura
      pinY = headerRef.current?.offsetHeight ?? 0;
      // offsetTop relativo a la sección (.m-fv es position:relative →
      // offsetParent chain: row → .m-fv-stack → section)
      const offsetWithin = (el: HTMLElement) => {
        let y = 0;
        let n: HTMLElement | null = el;
        while (n && n !== section) {
          y += n.offsetTop;
          n = n.offsetParent as HTMLElement | null;
        }
        return y;
      };
      // medir el top de la CARD interna, no del row: los rows tienen
      // padding-top distinto (16 el primero, 32 el resto) y pinear el row
      // dejaría la primera card 16px más arriba que las demás
      cardTop = cardRefs.current.map((c) => {
        if (!c) return 0;
        const inner = c.querySelector<HTMLElement>('.m-fv-card');
        return offsetWithin(c) + (inner?.offsetTop ?? 0);
      });
      const last = cardRefs.current[cardRefs.current.length - 1];
      scrollOut = last?.offsetHeight ?? 600;
    }
    const RELEASE = cardTop[cardTop.length - 1];

    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const cap = RELEASE - cardTop[i];
      const pinTy = pinY - sectionTopComp - cardTop[i];
      let ty: number;
      if (pinTy <= 0) {
        // before pin → no transform (natural flow)
        ty = 0;
      } else if (pinTy <= cap) {
        // pinned at pinY
        ty = pinTy;
      } else {
        // past release → slide UP at 1x extra scroll rate (2x effective)
        const overshoot = Math.min(scrollOut, pinTy - cap);
        ty = cap - overshoot;
      }
      card.style.transform = `translate3d(0,${ty}px,0)`;
    });
  }, []);

  useLenis(update);

  useEffect(() => {
    update();
    const onResize = () => update();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [update]);

  const dot: React.CSSProperties = {
    position: 'absolute',
    width: 5,
    height: 5,
    background: '#807E74',
  };

  return (
    <section
      ref={sectionRef}
      id='process'
      className={`m-fv${lang === 'ES' ? ' m-fv-es' : ''}`}
      aria-label='Four verbs'
    >
      {/* section eyebrow — keeps the document numbering sequential */}
      <div className='m-fv-eyebrow' data-reveal>
        <span className='m-fv-eyebrow-num'>/05</span>
        <span>
          <S value={t.landing.processEyebrow} />
        </span>
      </div>

      {/* ── Top header band ── */}
      <div ref={headerRef} className='m-fv-header'>
        {/* side brackets — stepped 5-band shapes, mirrored on the right */}
        <svg
          aria-hidden
          className='m-fv-bracket m-fv-bracket-l'
          width='96'
          height='210'
          viewBox='0 0 96 210'
          fill='none'
          preserveAspectRatio='none'
        >
          <path
            d='M24 78.395H-24V131.597H24V78.395Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
          <path
            d='M47.995 25.2019H-48.0051V78.4037H47.995V25.2019Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
          <path
            d='M96 -28H-96V25.2018H96V-28Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
          <path
            d='M47.995 131.597H-48.0051V184.799H47.995V131.597Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
          <path
            d='M96 184.798H-96V238H96V184.798Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
        </svg>
        <svg
          aria-hidden
          className='m-fv-bracket m-fv-bracket-r'
          width='96'
          height='210'
          viewBox='0 0 96 210'
          fill='none'
          preserveAspectRatio='none'
        >
          <path
            d='M24 78.395H-24V131.597H24V78.395Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
          <path
            d='M47.995 25.2019H-48.0051V78.4037H47.995V25.2019Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
          <path
            d='M96 -28H-96V25.2018H96V-28Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
          <path
            d='M47.995 131.597H-48.0051V184.799H47.995V131.597Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
          <path
            d='M96 184.798H-96V238H96V184.798Z'
            fill='#E9E6D4'
            fillOpacity='0.32'
          />
        </svg>
        <div className='m-fv-header-inner'>
          {/* Row 1: title left + nav text right */}
          <div className='m-fv-row1' data-reveal>
            <h2 className='m-fv-headline'>
              <S value={t.process.title1} />
            </h2>
            <div className='m-fv-nav'>
              {/* arrow-to-bar pixel icon */}
              <svg
                aria-hidden
                className='m-fv-icon'
                width='14'
                height='14'
                viewBox='0 0 12 12'
                fill='currentColor'
                shapeRendering='crispEdges'
              >
                <rect x='1' y='5' width='7' height='2' />
                <rect x='6' y='3' width='2' height='2' />
                <rect x='6' y='7' width='2' height='2' />
                <rect x='7' y='4' width='2' height='2' />
                <rect x='7' y='6' width='2' height='2' />
                <rect x='9' y='2' width='2' height='8' />
              </svg>
              <span className='m-fv-nav-text'>
                <S value={t.process.topRight} />
              </span>
            </div>
          </div>
          {/* horizontal divider */}
          <div className='m-fv-divider' />
          {/* Row 2: loop note left + headline right */}
          <div className='m-fv-row2' data-reveal>
            <div className='m-fv-loop'>
              <span className='m-fv-nav-text'>
                <S value={t.process.loopNote} />
              </span>
              {/* refresh / loop pixel icon */}
              <svg
                aria-hidden
                className='m-fv-icon'
                width='14'
                height='14'
                viewBox='0 0 12 12'
                fill='currentColor'
                shapeRendering='crispEdges'
              >
                <rect x='3' y='1' width='4' height='1' />
                <rect x='2' y='2' width='1' height='1' />
                <rect x='7' y='2' width='1' height='1' />
                <rect x='1' y='3' width='1' height='3' />
                <rect x='8' y='3' width='1' height='3' />
                <rect x='2' y='6' width='1' height='1' />
                <rect x='7' y='6' width='1' height='1' />
                <rect x='3' y='7' width='4' height='1' />
                <rect x='9' y='6' width='1' height='2' />
                <rect x='10' y='5' width='1' height='1' />
                <rect x='8' y='8' width='1' height='1' />
              </svg>
              {/* bug pixel icon */}
              <svg
                aria-hidden
                className='m-fv-icon'
                width='14'
                height='14'
                viewBox='0 0 12 12'
                fill='currentColor'
                shapeRendering='crispEdges'
              >
                <rect x='4' y='1' width='1' height='1' />
                <rect x='7' y='1' width='1' height='1' />
                <rect x='3' y='2' width='6' height='1' />
                <rect x='2' y='3' width='1' height='1' />
                <rect x='9' y='3' width='1' height='1' />
                <rect x='3' y='3' width='6' height='5' />
                <rect x='1' y='4' width='1' height='1' />
                <rect x='10' y='4' width='1' height='1' />
                <rect x='1' y='6' width='1' height='1' />
                <rect x='10' y='6' width='1' height='1' />
                <rect x='2' y='8' width='1' height='1' />
                <rect x='9' y='8' width='1' height='1' />
                <rect x='4' y='9' width='1' height='1' />
                <rect x='7' y='9' width='1' height='1' />
              </svg>
            </div>
            <h2 className='m-fv-headline m-fv-headline-r'>
              <S value={t.process.title2} />
            </h2>
          </div>
        </div>
      </div>

      {/* ── 4 sections (stacking via translate3d, Lenis-driven) ── */}
      <div className='m-fv-stack'>
        {steps.map((s, i) => (
          <div
            key={s.n}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className='m-fv-section-row'
          >
            <div className='m-fv-card'>
              <div className='m-fv-card-inner'>
                {/* Left info column */}
                <div className='m-fv-info'>
                  <div className='m-fv-info-head'>
                    <div className='m-fv-title-row'>
                      <span className='m-fv-num'>{s.n}</span>
                      <span className='m-fv-word'>
                        <S value={s.word} />
                      </span>
                    </div>
                    <div className='m-fv-pagination'>
                      <span className='m-fv-page-current'>{s.n}</span>
                      <span className='m-fv-page-total'>/0{steps.length}</span>
                    </div>
                  </div>
                  <div className='m-fv-info-desc'>
                    <p className='m-fv-desc-text'>
                      <S value={s.copy} />
                    </p>
                  </div>

                  {/* corner dots — section info area (4 corners) */}
                  <span aria-hidden style={{ ...dot, left: 0, top: 0 }} />
                  <span aria-hidden style={{ ...dot, right: 0, top: 0 }} />
                  <span aria-hidden style={{ ...dot, left: 0, bottom: 0 }} />
                  <span aria-hidden style={{ ...dot, right: 0, bottom: 0 }} />
                  {/* corner dots on mid-divider */}
                  <span aria-hidden style={{ ...dot, left: 0, top: 141.5 }} />
                  <span aria-hidden style={{ ...dot, right: 0, top: 141.5 }} />
                </div>

                {/* Right art column */}
                <div className='m-fv-art'>
                  <img
                    src={s.art}
                    alt=''
                    loading='lazy'
                    aria-hidden
                    draggable={false}
                  />
                  {/* grain overlay — same params as the Services visuals so
                      el grano se ve continuo a través de la landing */}
                  <div
                    aria-hidden
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundImage: 'url(/hero/texture.webp)',
                      backgroundSize: '100% auto',
                      backgroundRepeat: 'repeat-y',
                      backgroundPosition: 'top center',
                      pointerEvents: 'none',
                    }}
                  />
                  <span aria-hidden style={{ ...dot, right: 0, top: 0 }} />
                  <span aria-hidden style={{ ...dot, right: 0, bottom: 0 }} />
                </div>
              </div>
            </div>
            {/* spacing between rows */}
            {i < steps.length - 1 && <div aria-hidden style={{ height: 40 }} />}
          </div>
        ))}
      </div>

      <style>{`
        .m-fv {
          /* relative → offsetParent de los cards: el pinning mobile mide
             offsetTop contra la sección */
          position: relative;
          padding: 80px 64px 0;
          background: transparent;
          color: ${C.oldWhite};
          font-family: var(--font-mono);
        }
        .m-fv-eyebrow {
          display: flex;
          gap: 16px;
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 10px;
          line-height: 1;
          text-transform: uppercase;
          color: ${C.white88};
          margin-bottom: 16px;
        }
        .m-fv-eyebrow-num { color: ${C.white48}; }

        /* ── Header band ── */
        .m-fv-header {
          position: sticky;
          top: 0;
          z-index: 5;
          background: transparent;
          /* Figma 4409:3665 → header band 1072×222. NO subir esta altura sin
             actualizar PIN_Y en el JS (controla dónde pinean los cards). */
          height: 222px;
          box-sizing: border-box;
          /* allow corner brackets to sit above/below the band */
          margin: 40px 0;
        }
        /* side brackets — stepped pixel-art shapes, left + mirrored right */
        .m-fv-bracket {
          position: absolute;
          top: 0;
          height: 100%;
          width: 96px;
          pointer-events: none;
          z-index: 2;
        }
        .m-fv-bracket-l { left: 0; }
        .m-fv-bracket-r { right: 0; transform: scaleX(-1); }

        .m-fv-header-inner {
          height: 100%;
          border: 1px solid rgba(209,206,190,0.32);
          background-color: ${C.night};
          background-image: url(/hero/texture.webp);
          background-repeat: repeat;
          background-size: auto;
          /* inner content padded to match Figma inner box */
          position: relative;
          padding: 12px 150px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 0;
        }
        .m-fv-row1, .m-fv-row2 {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
        }
        .m-fv-row2 { align-items: baseline; }
        .m-fv-headline {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 96px;
          line-height: 0.8;
          letter-spacing: -0.02em;
          margin: 0;
          color: ${C.white88};
          text-transform: none;
        }
        .m-fv-headline-r { text-align: right; margin-left: auto; }
        /* Spanish words are longer → shrink so they fit the band */
        .m-fv-es .m-fv-headline { font-size: 68px; }
        .m-fv-divider {
          height: 1px;
          background: rgba(209,206,190,0.24);
          margin: 14px 0;
        }
        .m-fv-nav, .m-fv-loop {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 59px; /* aligns with Figma y=5449 within title */
        }
        .m-fv-nav-text {
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 10px;
          line-height: 1;
          color: ${C.white48};
          letter-spacing: 0;
          white-space: nowrap;
        }
        .m-fv-loop {
          margin-top: 0;
          align-self: flex-end;
          padding-bottom: 14px;
        }
        .m-fv-icon {
          color: ${C.white48};
          display: inline-block;
          flex-shrink: 0;
        }

        /* ── Section cards ── */
        .m-fv-stack { position: relative; }
        .m-fv-section-row {
          padding-top: 32px;
          position: relative;
          background: transparent;
          will-change: transform;
        }
        .m-fv-section-row:first-of-type { padding-top: 16px; }
        /* later rows paint on top of earlier ones (DOM order) */
        .m-fv-section-row:nth-of-type(1) { z-index: 1; }
        .m-fv-section-row:nth-of-type(2) { z-index: 2; }
        .m-fv-section-row:nth-of-type(3) { z-index: 3; }
        .m-fv-section-row:nth-of-type(4) { z-index: 4; }
        .m-fv-card {
          background-color: ${C.night};
          background-image: url(/hero/texture.webp);
          background-repeat: repeat;
          background-size: auto;
          border-top: 1px solid ${C.steel};
          border-bottom: 1px solid ${C.steel};
          height: 288px;
          display: flex;
          justify-content: center;
          box-sizing: border-box;
          overflow: hidden;
          position: relative;
        }
        .m-fv-card-inner {
          width: 772px;
          height: 100%;
          display: grid;
          grid-template-columns: 520px 252px;
          grid-template-rows: 288px;
          position: relative;
          border: none;
          box-sizing: border-box;
          overflow: hidden;
        }
        .m-fv-info {
          position: relative;
          padding: 0;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
          overflow: hidden;
          border-left: 1px solid ${C.steel};
        }
        .m-fv-info-head {
          height: 143.5px;
          box-sizing: border-box;
          padding: 16px 16px 16px 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          border-bottom: 1px solid ${C.steel};
        }
        .m-fv-title-row {
          display: flex;
          align-items: baseline;
          gap: 16px;
        }
        .m-fv-num {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 64px;
          line-height: 0.8;
          letter-spacing: -0.06em;
          color: ${C.white32};
          text-transform: none;
        }
        .m-fv-word {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 64px;
          line-height: 0.8;
          letter-spacing: -0.06em;
          color: ${C.white88};
          text-transform: none;
        }
        .m-fv-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 10px;
          line-height: 1;
        }
        .m-fv-page-current { color: ${C.white88}; }
        .m-fv-page-total { color: ${C.white48}; }
        .m-fv-info-desc {
          height: 143.5px;
          box-sizing: border-box;
          padding: 16px;
          display: flex;
          align-items: flex-end;
        }
        .m-fv-desc-text {
          font-family: var(--font-mono);
          font-weight: 400;
          font-size: 14px;
          line-height: 1.2;
          color: ${C.white88};
          margin: 0;
          max-width: 320px;
        }
        .m-fv-art {
          position: relative;
          border-left: 1px solid ${C.steel};
          border-right: 1px solid ${C.steel};
          overflow: hidden;
          background: transparent;
          box-sizing: border-box;
          width: 252px;
          height: 288px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
        }
        .m-fv-art img {
          display: block;
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: auto;
          object-fit: contain;
          opacity: 1;
          user-select: none;
          pointer-events: none;
          margin: 0;
          border: none;
          outline: none;
          box-shadow: none;
          padding: 0;
        }

        /* ── MOBILE — Figma "Main container" (375x2632): banda de header con
           "Four verbs" / línea / "every week." apilados, una sola línea de
           nav text, y cards en columna (info arriba, dot-art 304 abajo). */
        @media (max-width: 760px) {
          .m-fv { padding: 64px 16px; }
          /* mismo efecto que desktop: header sticky arriba + cards que se
             acumulan debajo (el JS mide las posiciones reales del DOM) */
          .m-fv-header { height: auto; margin: 24px 0; }
          .m-fv-bracket { display: none; }
          .m-fv-header-inner { padding: 20px 16px; }
          .m-fv-headline,
          .m-fv-es .m-fv-headline { font-size: clamp(40px, 15vw, 64px); }
          .m-fv-headline-r { text-align: left; margin-left: 0; }
          .m-fv-row1, .m-fv-row2 { flex-direction: column; gap: 8px; }
          /* Figma mobile: una sola línea de nav text, debajo del título */
          .m-fv-nav { display: none; }
          .m-fv-loop { margin-top: 12px; order: 2; align-self: flex-start; padding-bottom: 0; }
          .m-fv-card { height: auto; }
          .m-fv-card-inner { width: 100%; grid-template-columns: 1fr; grid-template-rows: none; }
          .m-fv-info { border-right: 1px solid ${C.steel}; }
          .m-fv-info-head { height: auto; padding: 16px; }
          .m-fv-pagination { display: none; }
          .m-fv-info-desc { height: auto; min-height: 0; padding: 16px; }
          .m-fv-art {
            width: 100%;
            height: 304px;
            border-left: 1px solid ${C.steel};
            border-top: 1px solid ${C.steel};
          }
        }
      `}</style>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   CTA SECTION — Figma 4409:3779
   "SOMETHING TO BUILD?" + Get my free diagnosis button
   ────────────────────────────────────────────────────────────────── */
function CTASection() {
  const t = useT();
  // Make the frame exactly screen-height *visually*, regardless of the
  // #site-canvas zoom. Convert real viewport height → design space px
  // (1200-wide canvas) and expose it as a CSS var.
  useEffect(() => {
    const update = () => {
      const designH =
        (window.innerHeight * 1200) / Math.max(1, window.innerWidth);
      document.documentElement.style.setProperty(
        '--cta-screen-h',
        `${designH}px`,
      );
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <section id='contacto' className='m-cta' aria-label='Call to action'>
      <div className='m-cta-frame'>
        {/* faint bg video — mismo rol que el viejo /cta/bg.png pseudo-bg.
            El mp4 tiene fondo casi #000 (mucho más oscuro que el page bg).
            La clave es LEVANTAR los blacks antes de opacity:
              contrast(0.3)  → pixel = (pixel - 0.5)*0.3 + 0.5
                               → #000 (0) → ~#85 (medio gris)
                               → #FFF (255) → ~#A6
              brightness(1.6) → boost: #000→#D4, #FFF→clamp 255
            Después de los filtros, TODO el video está dentro del rango
            medio-gris-a-blanco, sin negros. Con opacity 0.3 sobre el page
            bg #1F1F1B, queda un velo gris-claro casi imperceptible que
            "lifts" el fondo del frame de forma uniforme, sin mostrar
            rectángulo oscuro. mixBlendMode: screen suma extra brillo donde
            el video original era más claro (contenido visible). */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            pointerEvents: 'none',
            overflow: 'hidden',
          }}
        >
          <video
            src='/cta/bg.mp4'
            autoPlay
            loop
            muted
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'brightness(2.3) blur(6px)',
              transform: 'scale(1.05)',
              opacity: 0.4,
              display: 'block',
            }}
          />
        </div>

        {/* corner brackets — 4 small L-shaped marks at each corner */}
        <span aria-hidden className='m-cta-cnr tl' />
        <span aria-hidden className='m-cta-cnr tr' />
        <span aria-hidden className='m-cta-cnr bl' />
        <span aria-hidden className='m-cta-cnr br' />

        {/* section eyebrow — keeps the document numbering sequential */}
        <div className='m-cta-eyebrow' data-reveal>
          <span className='m-cta-eyebrow-num'>/06</span>
          <span>
            <S value={t.landing.cta.eyebrow} />
          </span>
        </div>

        {/* main content */}
        <div className='m-cta-content'>
          <h2 className='m-cta-headline' data-reveal>
            {t.landing.cta.headlineLines.map((line, li) => (
              <span key={li} className='m-cta-line'>
                {line.map((tok, ti) =>
                  tok === '{img}' ? (
                    <span key={ti} className='m-cta-accent' aria-hidden>
                      <img
                        src='/cta/accent.png'
                        alt=''
                        loading='lazy'
                        draggable={false}
                      />
                    </span>
                  ) : (
                    <span key={ti}>{tok}</span>
                  ),
                )}
              </span>
            ))}
          </h2>

          <div className='m-cta-btn-wrap' data-reveal>
            <span aria-hidden className='m-cta-btn-cnr tl' />
            <span aria-hidden className='m-cta-btn-cnr tr' />
            <span aria-hidden className='m-cta-btn-cnr bl' />
            <span aria-hidden className='m-cta-btn-cnr br' />
            <BrutalButton
              href='mailto:hello@90th.tech?subject=Free%20diagnosis'
              size='sm'
              icon={<CalendarIcon />}
            >
              <S value={t.landing.cta.button} />
            </BrutalButton>
          </div>
        </div>
      </div>

      <style>{`
        .m-cta {
          padding: 0 64px;
          background: transparent;
          font-family: var(--font-mono);
          color: ${C.oldWhite};
        }
        .m-cta-eyebrow {
          position: absolute;
          top: 24px;
          left: 24px;
          z-index: 3;
          display: flex;
          gap: 16px;
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 10px;
          line-height: 1;
          text-transform: uppercase;
          color: ${C.white88};
        }
        .m-cta-eyebrow-num { color: ${C.white48}; }
        .m-cta-frame {
          position: relative;
          width: 1072px;
          min-height: var(--cta-screen-h, 652px);
          margin: 0 auto;
          background: transparent;
          overflow: hidden;
          box-sizing: border-box;
        }
        /* faint bg video lives inline as a JSX child (see video src=/cta/bg.mp4
           in the CTA frame). The > * rule below still applies z:2 to all
           direct children, but the video overrides it inline with z-index:0. */
        .m-cta-frame > * { position: relative; z-index: 2; }

        /* corner brackets — small L-shaped marks at each corner */
        .m-cta-cnr {
          position: absolute;
          width: 24px;
          height: 24px;
          pointer-events: none;
          border-color: ${C.steel};
          border-style: solid;
          border-width: 0;
        }
        .m-cta-cnr.tl { top: 48px;    left: 48px;    border-top-width: 1px; border-left-width: 1px; }
        .m-cta-cnr.tr { top: 48px;    right: 48px;   border-top-width: 1px; border-right-width: 1px; }
        .m-cta-cnr.bl { bottom: 48px; left: 48px;    border-bottom-width: 1px; border-left-width: 1px; }
        .m-cta-cnr.br { bottom: 48px; right: 48px;   border-bottom-width: 1px; border-right-width: 1px; }

        /* decorative vector rows (top + bottom) — thin lines with tiny ticks */
        .m-cta-vec {
          position: absolute;
          left: 56px;
          right: 56px;
          height: 1px;
          background: ${C.steel};
          opacity: 0.32;
          pointer-events: none;
        }
        .m-cta-vec-top    { top: 68px; }
        .m-cta-vec-bottom { bottom: 86px; }

        /* main content stack */
        .m-cta-content {
          position: relative;
          z-index: 2;
          width: 100%;
          margin: 0 auto;
          padding-top: 160px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .m-cta-headline {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 128px;
          line-height: 0.8;
          letter-spacing: -0.02em;
          color: rgba(233,230,212,0.88);
          margin: 0;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0;
        }
        .m-cta-line {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
          text-align: center;
          white-space: nowrap;
        }
        .m-cta-accent {
          display: inline-block;
          width: 77px;
          height: 91px;
          flex-shrink: 0;
          background: #fffb26;
          position: relative;
          overflow: hidden;
          border-radius: 20px;
          margin: 0 8px 0 14px;
        }
        .m-cta-accent img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          border-radius: 20px;
        }

        /* wrapper for BrutalButton — top spacing + 4 outer L-bracket corners */
        .m-cta-btn-wrap {
          position: relative;
          margin-top: 48px;
          padding: 10px 10px;
          display: inline-block;
        }
        .m-cta-btn-cnr {
          position: absolute;
          width: 12px;
          height: 12px;
          border-color: ${C.steel};
          border-style: solid;
          border-width: 0;
          pointer-events: none;
        }
        .m-cta-btn-cnr.tl { top: 0;    left: 0;    border-top-width: 1px;    border-left-width: 1px;  }
        .m-cta-btn-cnr.tr { top: 0;    right: 0;   border-top-width: 1px;    border-right-width: 1px; }
        .m-cta-btn-cnr.bl { bottom: 0; left: 0;    border-bottom-width: 1px; border-left-width: 1px;  }
        .m-cta-btn-cnr.br { bottom: 0; right: 0;   border-bottom-width: 1px; border-right-width: 1px; }

        /* ── MOBILE — Figma "CTA section" (375x552): full-bleed frame,
           headline 2 líneas con accent chico, botón centrado.
           OJO: --cta-screen-h está en design-px (comp 1200) → inválido sin
           zoom; abajo de 760 se reemplaza por 100svh. */
        @media (max-width: 760px) {
          .m-cta { padding: 0; }
          .m-cta-frame {
            width: auto;
            min-height: 100svh;
            display: flex;
            flex-direction: column;
            justify-content: center;
          }
          .m-cta-content { padding-top: 0; }
          .m-cta-eyebrow { top: 16px; left: 16px; }
          .m-cta-cnr.tl { top: 16px;    left: 16px;  }
          .m-cta-cnr.tr { top: 16px;    right: 16px; }
          .m-cta-cnr.bl { bottom: 16px; left: 16px;  }
          .m-cta-cnr.br { bottom: 16px; right: 16px; }
          .m-cta-headline { font-size: clamp(44px, 18.5vw, 72px); }
          .m-cta-accent {
            width: 0.6em;
            height: 0.72em;
            border-radius: 10px;
            margin: 0 5px 0 9px;
          }
          .m-cta-accent img { border-radius: 10px; }
          .m-cta-btn-wrap { margin-top: 32px; }
        }
      `}</style>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   LANDING FOOTER — Figma 4409:3817
   Full footer that slides UP over the CTA section as user scrolls past.
   ────────────────────────────────────────────────────────────────── */
function LandingFooter() {
  const t = useT();
  const { lang } = useLang();
  // Always show NEXT month + year (e.g. in January → "February 2026"),
  // localised to the active language.
  const nextMonthLabel = (() => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const month = next.toLocaleString(lang === 'ES' ? 'es-ES' : 'en-US', {
      month: 'long',
    });
    return `${month} ${next.getFullYear()}`;
  })();

  // shared cell style for the thin "data" rows at top + bottom
  const cellLbl: React.CSSProperties = {
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    fontSize: 6,
    letterSpacing: '-0.06em',
    color: C.steelDark,
    height: 18,
    display: 'flex',
    alignItems: 'center',
    padding: '0 8px',
    border: `1px solid ${C.steelDark}`,
    whiteSpace: 'nowrap',
  };
  const ArrowOut = () => (
    <svg
      width='14'
      height='14'
      viewBox='0 0 12 12'
      fill='currentColor'
      shapeRendering='crispEdges'
      aria-hidden
      style={{ flexShrink: 0 }}
    >
      <rect x='3' y='2' width='7' height='1' />
      <rect x='9' y='2' width='1' height='7' />
      <rect x='2' y='3' width='1' height='1' />
      <rect x='3' y='4' width='1' height='1' />
      <rect x='4' y='5' width='1' height='1' />
      <rect x='5' y='6' width='1' height='1' />
      <rect x='6' y='7' width='1' height='1' />
      <rect x='7' y='8' width='1' height='1' />
      <rect x='8' y='9' width='1' height='1' />
    </svg>
  );

  return (
    <footer id='footer' className='landing-footer'>
      {/* ── Top data rows (dim mono labels) ── */}
      <div className='lf-data lf-data-top'>
        <div
          className='lf-row'
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr',
          }}
        >
          <span style={cellLbl}>0.045315</span>
          <span style={{ ...cellLbl, marginLeft: -1 }}>87849-5022</span>
          <span style={{ ...cellLbl, marginLeft: -1 }}>90th.tech</span>
          <span style={{ ...cellLbl, marginLeft: -1 }}>25,490</span>
          <span
            style={{ ...cellLbl, marginLeft: -1, justifyContent: 'flex-end' }}
          >
            90th garage
          </span>
        </div>
        <div
          className='lf-row'
          style={{
            display: 'grid',
            gridTemplateColumns:
              '1.6fr 0.5fr 0.5fr 1.1fr 1.6fr 0.4fr 0.4fr 2.8fr',
            marginTop: -1,
          }}
        >
          <span style={{ ...cellLbl, justifyContent: 'center' }}>0.045315</span>
          <span
            style={{ ...cellLbl, marginLeft: -1, justifyContent: 'center' }}
          >
            47340
          </span>
          <span
            style={{ ...cellLbl, marginLeft: -1, justifyContent: 'center' }}
          >
            375
          </span>
          <span
            style={{ ...cellLbl, marginLeft: -1, justifyContent: 'center' }}
          >
            978-0-7960-1823-6
          </span>
          <span
            style={{ ...cellLbl, marginLeft: -1, justifyContent: 'center' }}
          >
            375
          </span>
          <span
            style={{
              ...cellLbl,
              marginLeft: -1,
              justifyContent: 'center',
              color: C.apple,
            }}
          >
            m
          </span>
          <span
            style={{
              ...cellLbl,
              marginLeft: -1,
              justifyContent: 'center',
              color: C.apple,
            }}
          >
            00
          </span>
          <span
            style={{ ...cellLbl, marginLeft: -1, justifyContent: 'center' }}
          >
            garAge
          </span>
        </div>
      </div>

      {/* ── Main content: button + socials + contact + tags ── */}
      <div className='lf-content-wrap' data-reveal>
        <span aria-hidden className='lf-content-cnr tl' />
        <span aria-hidden className='lf-content-cnr tr' />
        <span aria-hidden className='lf-content-cnr bl' />
        <span aria-hidden className='lf-content-cnr br' />
        <div className='lf-content'>
          {/* "2 SLOTS AVAILABLE • JUNE 2026" with 4 corner dots */}
          <div className='lf-slots'>
            <span aria-hidden className='lf-slots-cnr tl' />
            <span aria-hidden className='lf-slots-cnr tr' />
            <span aria-hidden className='lf-slots-cnr bl' />
            <span aria-hidden className='lf-slots-cnr br' />
            <div className='lf-slots-inner'>
              <span className='lf-slots-dot' aria-hidden />
              <span className='lf-slots-text'>
                2 <S value={t.landing.footer.slotsAvailable} />
              </span>
              <span className='lf-slots-sep' aria-hidden>
                •
              </span>
              <span className='lf-slots-date'>{nextMonthLabel}</span>
            </div>
          </div>

          {/* socials */}
          <div className='lf-col'>
            <div className='lf-col-label'>
              <S value={t.landing.footer.socials} />
            </div>
            <a
              className='lf-link'
              href='https://www.linkedin.com/company/90th-garage/'
              target='_blank'
              rel='noopener noreferrer'
            >
              LinkedIn <ArrowOut />
            </a>
            <a
              className='lf-link'
              href='https://www.instagram.com/90thgarage/'
              target='_blank'
              rel='noopener noreferrer'
            >
              Instagram <ArrowOut />
            </a>
          </div>

          {/* elsewhere */}
          <div className='lf-col'>
            <div className='lf-col-label'>
              <S value={t.landing.footer.elsewhere} />
            </div>
            <a
              className='lf-link'
              href='https://www.framer.com/@90th/'
              target='_blank'
              rel='noopener noreferrer'
            >
              framer <ArrowOut />
            </a>
            <a
              className='lf-link'
              href='https://github.com/90thGarage/'
              target='_blank'
              rel='noopener noreferrer'
            >
              github <ArrowOut />
            </a>
          </div>

          {/* contact */}
          <div className='lf-col'>
            <div className='lf-col-label'>
              <S value={t.landing.footer.elsewhere} />
            </div>
            <p className='lf-contact-row'>T: +1 (505) 348 6266</p>
            <p className='lf-contact-row'>e: hello@90th.tech</p>
          </div>

          {/* tags column */}
          <div className='lf-tags'>
            <div className='lf-tag lf-tag-cream'>
              <S value={t.landing.footer.reply} />
            </div>
            <div className='lf-tag lf-tag-yellow'>
              <S value={t.landing.footer.guaranteed} /> ✓
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom data row ── */}
      <div className='lf-data lf-data-bottom'>
        <div
          className='lf-row'
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr',
          }}
        >
          <span style={{ ...cellLbl, opacity: 0.32 }}>0.045315</span>
          <span style={{ ...cellLbl, marginLeft: -1, opacity: 0.32 }}>
            87849-5022
          </span>
          <span style={{ ...cellLbl, marginLeft: -1, opacity: 0.32 }}>
            90th.tech
          </span>
          <span style={{ ...cellLbl, marginLeft: -1, opacity: 0.32 }}>
            25,490
          </span>
          <span
            style={{
              ...cellLbl,
              marginLeft: -1,
              justifyContent: 'flex-end',
              opacity: 0.32,
            }}
          >
            90th garage
          </span>
        </div>
      </div>

      {/* ── Big 90th wordmark ── */}
      <div className='lf-wordmark' aria-hidden>
        <img src='/hero/logo-90th.svg' alt='' />
      </div>

      {/* ── Final row: 5 columns (cols 2 + 3 empty) ── */}
      <div className='lf-meta'>
        <a className='lf-meta-link' href='#'>
          <S value={t.landing.footer.cookiePolicy} />
        </a>
        <span aria-hidden />
        <span aria-hidden />
        <span className='lf-meta-copy'>
          <S value={t.landing.footer.rights1} />
          <br />
          <S value={t.landing.footer.rights2} />
        </span>
        <span className='lf-meta-made'>
          <S value={t.landing.footer.madeBy1} />
          <br />
          <S value={t.landing.footer.madeBy2} />
        </span>
      </div>

      <style>{`
        .landing-footer {
          position: relative;
          width: 1200px;
          padding: 48px 64px 0;
          background-color: ${C.night};
          background-image: url(/hero/texture.webp);
          background-repeat: repeat;
          background-size: auto;
          color: ${C.oldWhite};
          font-family: var(--font-mono);
          box-sizing: border-box;
        }
        .lf-data {
          display: flex;
          flex-direction: column;
        }
        .lf-data-bottom { margin-top: 22px; }

        /* ── Main content wrap: outline + 4 corner ticks ── */
        .lf-content-wrap {
          position: relative;
          border: 1px solid ${C.steelDark};
          margin-top: 16px;
        }
        .lf-content-cnr {
          position: absolute;
          width: 6px;
          height: 6px;
          background: ${C.steelDark};
          pointer-events: none;
        }
        .lf-content-cnr.tl { top: -3px;    left: -3px;    }
        .lf-content-cnr.tr { top: -3px;    right: -3px;   }
        .lf-content-cnr.bl { bottom: -3px; left: -3px;    }
        .lf-content-cnr.br { bottom: -3px; right: -3px;   }

        /* ── Main content row ── */
        .lf-content {
          display: grid;
          grid-template-columns: 352px 113px 113px 230px 1fr;
          gap: 24px;
          align-items: stretch;
          padding: 24px;
        }
        /* single vertical divider between the SLOTS area and the rest —
           stretched to the full height of the content box (cancels the
           24px vertical padding so it reaches top + bottom edges) */
        .lf-content > *:nth-child(2) {
          padding-left: 24px;
          border-left: 1px solid ${C.steelDark};
          margin-top: -24px;
          margin-bottom: -24px;
          padding-top: 24px;
          padding-bottom: 24px;
        }
        .lf-col-label {
          font-size: 8px;
          line-height: 1;
          color: ${C.white48};
          text-transform: uppercase;
          margin-bottom: 12px;
        }
        .lf-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 10px;
          line-height: 1;
          color: ${C.oldWhite};
          text-transform: uppercase;
          text-decoration: none;
          padding: 2px 0;
        }
        .lf-contact-row {
          font-size: 10px;
          line-height: 14px;
          color: ${C.oldWhite};
          margin: 0;
          text-transform: uppercase;
        }

        /* ── 2 slots available button (left side) ── */
        .lf-slots {
          position: relative;
          width: 352px;
          height: 46px;
          margin: 0;
          align-self: center;
        }
        .lf-slots-cnr {
          position: absolute;
          width: 6px;
          height: 6px;
          background: ${C.steelDark};
          pointer-events: none;
        }
        .lf-slots-cnr.tl { top: 0; left: 0; }
        .lf-slots-cnr.tr { top: 0; right: 0; }
        .lf-slots-cnr.bl { bottom: 0; left: 0; }
        .lf-slots-cnr.br { bottom: 0; right: 0; }
        .lf-slots-inner {
          position: absolute;
          inset: 8px;
          background: rgba(31,31,27,0.64);
          border: 1px solid ${C.steelDark};
          display: flex;
          align-items: center;
          padding: 0 10px;
          gap: 10px;
        }
        .lf-slots-dot {
          width: 8px;
          height: 8px;
          background: ${C.apple};
          flex-shrink: 0;
          animation: blinkDot 1.4s steps(1, end) infinite;
        }
        .lf-slots-text {
          font-size: 14px;
          line-height: 1;
          color: ${C.white88};
          text-transform: uppercase;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .lf-slots-sep {
          font-size: 14px;
          color: ${C.white88};
          flex-shrink: 0;
        }
        .lf-slots-date {
          font-size: 14px;
          color: ${C.white48};
          text-transform: uppercase;
          white-space: nowrap;
          flex-shrink: 0;
        }

        /* ── Tag pills (cream + yellow) ── */
        .lf-tags {
          display: flex;
          flex-direction: column;
          gap: 0;
          justify-self: end;
          align-self: start;
          margin-top: 0;
        }
        .lf-tag {
          font-size: 8px;
          line-height: 1;
          padding: 4px 8px;
          text-transform: uppercase;
          white-space: nowrap;
          color: #000;
          height: 16px;
          display: flex;
          align-items: center;
          width: 132px;
          box-sizing: border-box;
        }
        .lf-tag-cream { background: #f4f2e9; }
        .lf-tag-yellow { background: ${C.gold}; }

        /* ── Big 90th wordmark — full natural size; bumped UP and the
              meta row overlaps it visually so the text sits ON the logo ── */
        .lf-wordmark {
          margin-top: 0;
          margin-bottom: 0;
          width: 100%;
          height: 400px;
          overflow: hidden;
          display: block;
          position: relative;
          z-index: 0;
        }
        .lf-wordmark img {
          width: 100%;
          height: auto;
          display: block;
          opacity: 0.95;
        }

        /* ── Final meta row ── */
        .lf-meta {
          position: absolute;
          z-index: 1;
          left: 64px;
          right: 64px;
          bottom: 16px;
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 1fr 1fr;
          align-items: center;
          font-size: 8px;
          line-height: 1;
          color: ${C.white88};
          text-transform: uppercase;
          text-shadow: 0 1px 2px rgba(0,0,0,0.7), 0 0 4px rgba(0,0,0,0.5);
        }
        .lf-meta-link {
          color: ${C.white88};
          text-decoration: none;
        }
        .lf-meta-copy { text-align: left; line-height: 1.4; }
        .lf-meta-made { text-align: right; line-height: 1.4; }

        /* ── MOBILE — Figma "Footer" (375x783): columnas apiladas, wordmark
           a ancho completo, meta row en flow (no overlay). */
        @media (max-width: 760px) {
          .landing-footer { width: auto; padding: 24px 16px 0; }
          .lf-content {
            grid-template-columns: 1fr;
            gap: 28px;
            padding: 16px;
          }
          /* reset del divider vertical del layout desktop */
          .lf-content > *:nth-child(2) {
            padding: 0;
            border-left: none;
            margin: 0;
          }
          .lf-slots { width: 100%; }
          .lf-tags { justify-self: start; flex-direction: row; gap: 8px; }
          .lf-wordmark { height: auto; }
          .lf-meta {
            position: static;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            gap: 16px;
            padding: 16px 0;
            font-size: 10px;
            text-shadow: none;
          }
          .lf-meta > span[aria-hidden] { display: none; }
        }
      `}</style>
    </footer>
  );
}

/* ──────────────────────────────────────────────────────────────────
   ROOT
   ────────────────────────────────────────────────────────────────── */
function MainInner() {
  const [soundOn, setSoundOn] = useState(true);
  const beep = useBeeper(soundOn);
  const lenis = useLenis();
  // Start every load at the top of the hero: disable the browser's scroll
  // restoration (which Lenis would otherwise read as the start position).
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true });
  }, [lenis]);

  return (
    <div id='site-canvas'>
      <PixelGridBg />
      <LeftRail beep={beep} />
      <RightRail
        beep={beep}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((v) => !v)}
      />

      <main
        id='m-shell'
        data-screen-label='Main Home'
        style={{ position: 'relative', zIndex: 2, paddingTop: 0 }}
      >
        <Hero beep={beep} />
        {/* TEMP: secciones ocultas mientras se ajusta el hero v2 pixel-perfect.
            Re-habilitar una por una al rediseñar cada sección. */}
        <Services />
        {/* <Process /> */}
        {/* <Guarantee /> */}
        {/* <Differentiators /> */}
        {/* <Cases beep={beep} /> */}
        {/* <FinalCTA beep={beep} /> */}
        <MainFooter />
        {/* espacio entre la barra naranja y la siguiente sección */}
        <div aria-hidden style={{ height: 40 }} />
        <SelectedWork />
        <TrustedBy />
        <FourVerbs />
        {/* CTA stays sticky while LandingFooter slides up over it */}
        <div className='m-cta-footer-stack'>
          <CTASection />
          <LandingFooter />
        </div>
      </main>

      {/* Scroll-entrance reveals for every [data-reveal] block */}
      <ScrollFX />

      <style>{`
        /* CTA + Footer stack — CTA sticks at top, Footer slides UP over it
           thanks to a higher z-index. The user scrolls past CTA and the
           footer covers it from bottom to top. */
        .m-cta-footer-stack { position: relative; }
        .m-cta-footer-stack .m-cta {
          position: sticky;
          top: 0;
          z-index: 1;
        }
        .m-cta-footer-stack .landing-footer {
          position: relative;
          z-index: 2;
        }

        /* native smooth only when Lenis isn't driving (it adds .lenis to html) */
        html:not(.lenis) { scroll-behavior: smooth; }
        /* clip (not hidden) prevents horizontal overflow from the giant
           wordmark WITHOUT establishing a scroll container — overflow hidden
           on an ancestor breaks the hero foot's position:sticky. */
        html, body { overflow-x: clip; }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
        }

        /* ── v2 comp scaling ──────────────────────────────────────────
           The Figma hero is a 1200px-wide canvas. We lay it out at exactly
           1200px and zoom-scale it to fill the viewport width, so every
           element (rails, type, wordmark) keeps the comp proportions on
           any screen. Disabled below the mobile breakpoint (see @media). */
        #site-canvas { width: 1200px; zoom: calc(100vw / 1200px); position: relative; }
        /* Global grain — texture on the content wrapper (full flow height).
           Transparent sections show it through; the hero's opaque bg covers it
           and uses its own texture copy. Same size + top anchor as the hero
           texture → identical grain, continuous across the seam. */
        #m-shell {
          background-image: url(/hero/texture.webp);
          background-size: 100% auto;
          background-repeat: repeat-y;
          background-position: top center;
        }
        /* hero fills exactly one viewport height despite the zoom:
           1200px * (vh / vw) * zoom  ==  100svh */
        .m-hero {
          /* at LEAST one viewport tall, but grows with the native-size BG
             Video so the hero exceeds the screen. The bottom row is sticky
             (see .m-hero-foot) → pinned at the screen bottom while you scroll
             down to reveal the full image, then released at the hero end. */
          min-height: 100vh;
          min-height: calc(1200px * 100svh / 100vw);
        }

        @keyframes m-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.85); }
        }

        .m-step:hover { background: rgba(233,230,212,0.025); }
        .m-step:hover .m-step-ghost { color: rgba(233,230,212,0.18); }

        /* nav buttons del carrusel SelectedWork */
        .m-sw-nav {
          transition: color 180ms ease-out, transform 180ms ease-out;
        }
        .m-sw-nav:hover { color: ${C.gold} !important; }
        .m-sw-nav-next:hover { transform: translateX(6px); }
        .m-sw-nav-prev:hover { transform: translateX(-6px); }

        .m-diff-card { background: transparent; }
        .m-diff-card:hover { background: ${C.gold}; }
        .m-diff-card:hover .m-diff-head {
          color: ${C.night64} !important;
          border-bottom-color: ${C.night32} !important;
        }
        .m-diff-card:hover .m-diff-dot { background: ${C.night} !important; }
        .m-diff-card:hover .m-diff-icon { color: ${C.night} !important; }
        .m-diff-card:hover .m-diff-title { color: ${C.night} !important; }
        .m-diff-card:hover .m-diff-rule {
          background: ${C.night} !important;
          width: 88px !important;
        }
        .m-diff-card:hover .m-diff-text { color: ${C.night} !important; }
        .m-diff-card:hover .m-diff-foot { color: ${C.night} !important; }

        .m-case-card { background: transparent; }
        .m-case-card:hover { background: ${C.gold}; }
        .m-case-card:hover .m-case-head {
          color: ${C.night64} !important;
          border-bottom-color: ${C.night32} !important;
        }
        .m-case-card:hover .m-case-dot { background: ${C.night} !important; }
        .m-case-card:hover .m-case-visual { border-bottom-color: ${C.night32} !important; }
        .m-case-card:hover .m-case-image { filter: saturate(1.05) contrast(1.02); }
        .m-case-card:hover .m-case-rubro { color: ${C.night64} !important; }
        .m-case-card:hover .m-case-title { color: ${C.night} !important; }
        .m-case-card:hover .m-case-rule {
          background: ${C.night} !important;
          width: 88px !important;
        }
        .m-case-card:hover .m-case-foot { color: ${C.night} !important; }

        .m-cases-scroller { scrollbar-width: none; -ms-overflow-style: none; }
        .m-cases-scroller::-webkit-scrollbar { display: none; }

        .m-cases-nav-btn:hover {
          background: ${C.gold};
          color: ${C.night};
          border-color: ${C.gold} !important;
          z-index: 1;
        }

        .m-nav-cta:hover { background: ${C.oldWhite}; border-color: ${C.oldWhite}; }

        /* ── MOBILE — Figma "Home - Mobile" (4409:4627, 375px comp) ──────
           Above 760px the 1200px comp zoom-scales to the viewport. Below,
           zoom turns off and the layout re-flows natively to the mobile
           comp (375px base, fluid up to 760). */
        @media (max-width: 760px) {
          #site-canvas { width: auto !important; zoom: 1 !important; }
          /* desktop side rails out — mobile uses the hero nav bar */
          .hc-rail { display: none !important; }

          /* ── HERO ── */
          .m-hero {
            padding: 12px 16px 0 !important;
            min-height: 100svh !important;
          }
          .m-hero-meta { font-size: 10px !important; gap: 12px !important; padding: 8px 0 !important; }
          .m-hero-meta-mid, .m-hero-meta-cmd { display: none !important; }
          /* wordmark wraps: WE + logo on row 1, BUILD on row 2 (Figma 134px
             on 375 → 35.7vw) */
          .m-hero-wordmark {
            font-size: clamp(96px, 35.7vw, 200px) !important;
            line-height: 0.8 !important;
            flex-wrap: wrap !important;
            justify-content: flex-start !important;
            gap: 0 0.08em !important;
            margin-top: 24px !important;
          }
          .m-hero-wordmark .m-hero-logobox { height: 0.7em !important; }
          .m-hero-wordmark > span:last-child { flex-basis: 100%; }
          /* claims bar out, tagline box in */
          .m-hero-midbar { display: none !important; }
          .m-hero-tagline-m { display: block !important; margin-top: 20px; }
          /* foot row drops into flow right under the tagline (the visual
             stays after it — order 3) */
          .m-hero-foot-overlay {
            position: static !important;
            height: auto !important;
            padding: 20px 0 0 !important;
          }
          /* full-bleed (cancela el padding 16 del hero) y CLIP del video
             adentro: el video 180vw NO puede desbordar el documento — iOS
             ignora overflow-x de body para el paneo táctil y dejaba panear
             la página más allá del loader/viewport. */
          .m-hero-visual {
            order: 3;
            padding: 0 !important;
            flex: 1;
            margin: 0 -16px;
            overflow: hidden;
          }
          /* Figma BG video: 772px on a 375 screen → ~200vw, centered by the
             flex container (flex:none evita que lo encoja) */
          .m-hero-visual-img {
            width: 180vw !important;
            max-width: none !important;
            flex: none;
            margin: 0;
          }
          .m-hero-foot { gap: 12px !important; }
          .m-hero-foot-info {
            order: 2;
            border: 1px solid var(--steel);
            height: 34px;
            padding: 0 12px !important;
            gap: 8px !important;
          }
          .m-hero-foot-sep, .m-hero-foot-space { display: none !important; }
          .m-hero-foot-ctas { order: 1; }
          .m-hero-foot-ctas .brutal-btn:nth-child(2) { display: none !important; }
          /* nav bar pinned at the hero bottom (after the order-3 visual) */
          .m-nav-m { display: flex !important; order: 4; }
        }
      `}</style>
    </div>
  );
}

export function Main() {
  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: true }}>
      <LangProvider defaultLang='ES' storageKey='lang-main'>
        {/* BootLoader is client-only (renders null on the server, so it adds
            nothing to the SSR HTML and cannot cause a hydration mismatch). It
            mounts the animated overlay on top of the static #boot-cover from
            page.tsx. Kept before MainInner so its mount effect fires ahead of
            MainInner's heavy effects (R3F canvas, video). */}
        <BootLoader />
        <MainInner />
        {/* Cookie banner — appears after b90:boot-done. OUTSIDE MainInner:
            #site-canvas is zoom-scaled and would hijack position:fixed. */}
        <CookieBanner />
      </LangProvider>
    </ReactLenis>
  );
}
