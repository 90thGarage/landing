'use client';

import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import 'lenis/dist/lenis.css';
import { useLenis } from 'lenis/react';
import { AnimatePresence, motion } from 'motion/react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Vector3 } from 'three';
import { BrutalButton } from './BrutalButton';
import { HomeShell } from './HomeShell';
import { SessionStatusDot } from './PixelGlyph';
import { StatusClock } from './StatusClock';
import { useLang, useT } from './i18n';
import { SERVICE_PAGES } from './serviceCopy';
import { projectTag } from './translations';
import { mailtoHref } from './mailto';
import { projectPath } from './projects';
import { Overwrite, useHeroCycle } from './Overwrite';
import { S } from './Scramble';
import { Beep } from './sound';

/* Calendar glyph — reconstructed 1:1 from Figma "calendar" rects (×3) */
function CalendarGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 48 48'
      shapeRendering='crispEdges'
      fill='currentColor'
      style={{ display: 'block', flex: 'none' }}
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

/* The same calendar with the date ticked — "the call is booked". Same frame
   rects so only the inside changes as one glyph rolls into the other. */
function CalendarBookedGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 48 48'
      shapeRendering='crispEdges'
      fill='currentColor'
      style={{ display: 'block', flex: 'none' }}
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
      {/* check — down-right to the vertex, then up-right */}
      <rect x='12' y='26' width='4' height='4' />
      <rect x='16' y='30' width='4' height='4' />
      <rect x='20' y='34' width='4' height='4' />
      <rect x='24' y='30' width='4' height='4' />
      <rect x='28' y='26' width='4' height='4' />
      <rect x='32' y='22' width='4' height='4' />
    </svg>
  );
}

/* Both stacked in a mask the height of one: hovering the button rolls the
   plain calendar up and the booked one into its place (see .cal-roll in
   globals.css). Every BrutalButton that takes this icon gets the behaviour. */
function CalendarIcon({ size = 14 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className='cal-roll'
      style={{ width: size, height: size }}
    >
      <span className='cal-roll-inner'>
        <CalendarGlyph size={size} />
        <CalendarBookedGlyph size={size} />
      </span>
    </span>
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

/* Figma "arrow-outward" (↗) — a 14x14 box holding the 10x10 stepped
   pixel glyph centred at native size (exact path from the Figma export,
   public/figma/Flecha1.svg). currentColor. */
function ArrowOutwardIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 14 14'
      shapeRendering='crispEdges'
      style={{ display: 'block' }}
    >
      <path
        transform='translate(2 2)'
        fill='currentColor'
        d='M1.04395 9.91602H0V8.87207H1.04395V9.91602ZM9.91699 9.39453H8.87305V1.56543H8.35059V1.04395H0.521484V0H9.91699V9.39453ZM2.08789 8.87207H1.04395V7.82812H2.08789V8.87207ZM3.13184 7.8291H2.08789V6.78516H3.13184V7.8291ZM4.1748 6.78516H3.13184V5.74121H4.1748V6.78516ZM5.21973 5.74121H4.17578V4.69727H5.21973V5.74121ZM6.2627 4.69727H5.21973V3.65332H6.2627V4.69727ZM8.35059 2.60938H7.30762V3.65332H6.26367V2.60938H7.30664V1.56543H8.35059V2.60938Z'
      />
    </svg>
  );
}

/* ── Departure-board arrow ────────────────────────────────────────
   On hover the glyph flies out along the direction it points and an
   identical one rises into its place, looping for as long as the pointer
   stays — the split-flap sign the user asked for.

   The exit is the interesting half. Killing the loop on mouseleave would
   snap the arrow home from wherever it happened to be. Instead the flight
   ALREADY IN PROGRESS is allowed to land: the incoming arrow settles
   exactly where the outgoing one rests, so the cycle's own ease-in-out
   decelerates it into place and standing the animation down afterwards is
   pixel-identical. Leaving during the opening rest beat stops at once —
   nothing has travelled yet, so there is nothing to land.

   It wires itself to the control it sits inside (closest a/button), so a
   call site only swaps the icon for this. */
const ARROW_CYCLE_MS = 1600;
/* fraction of the cycle the arrow sits still before taking off */
const ARROW_REST = 0.3;

function CyclingArrow({ size = 14 }: { size?: number }) {
  const boxRef = useRef<HTMLSpanElement | null>(null);
  const trackRef = useRef<HTMLSpanElement | null>(null);
  const animRef = useRef<Animation | null>(null);

  useEffect(() => {
    const trigger = boxRef.current?.closest('a, button');
    const track = trackRef.current;
    if (!trigger || !track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const enter = () => {
      const running = animRef.current;
      /* 'idle' means it was cancelled out from under us (or never started) —
         the handle is stale, so build a fresh flight instead of reviving it */
      if (running && running.playState !== 'idle') {
        /* re-entered while winding down — just keep it flying */
        running.onfinish = null;
        running.effect?.updateTiming({ iterations: Infinity });
        return;
      }
      animRef.current = track.animate(
        [
          { transform: 'translate(0px, 0px)' },
          {
            transform: 'translate(0px, 0px)',
            offset: ARROW_REST,
            easing: 'cubic-bezier(0.45, 0.02, 0.25, 1)',
          },
          { transform: `translate(${size}px, ${-size}px)` },
        ],
        { duration: ARROW_CYCLE_MS, iterations: Infinity },
      );
    };

    const leave = () => {
      const anim = animRef.current;
      if (!anim) return;
      const t = Number(anim.currentTime) || 0;
      const cycle = Math.floor(t / ARROW_CYCLE_MS);
      const stand = () => {
        anim.cancel();
        animRef.current = null;
      };
      if (cycle === 0 && t <= ARROW_REST * ARROW_CYCLE_MS) {
        stand();
        return;
      }
      anim.effect?.updateTiming({ iterations: cycle + 1 });
      anim.onfinish = stand;
    };

    trigger.addEventListener('mouseenter', enter);
    trigger.addEventListener('mouseleave', leave);
    trigger.addEventListener('focus', enter);
    trigger.addEventListener('blur', leave);
    return () => {
      trigger.removeEventListener('mouseenter', enter);
      trigger.removeEventListener('mouseleave', leave);
      trigger.removeEventListener('focus', enter);
      trigger.removeEventListener('blur', leave);
      animRef.current?.cancel();
      animRef.current = null;
    };
  }, [size]);

  return (
    <span
      ref={boxRef}
      aria-hidden
      style={{
        position: 'relative',
        display: 'block',
        width: size,
        height: size,
        flex: 'none',
        overflow: 'hidden',
      }}
    >
      <span
        ref={trackRef}
        style={{ position: 'absolute', inset: 0, willChange: 'transform' }}
      >
        <span style={{ position: 'absolute', top: 0, left: 0 }}>
          <ArrowOutwardIcon size={size} />
        </span>
        {/* the understudy, parked one travel down-left of rest */}
        <span style={{ position: 'absolute', top: size, left: -size }}>
          <ArrowOutwardIcon size={size} />
        </span>
      </span>
    </span>
  );
}

/* "Why us" card icons — reconstructed from Figma "Section" 4409:9188 icon
   layers (target/bolt/viewfinder/speech/clock/shield). Stroke/fill via
   currentColor so color is set at the call site. */
function IconTarget({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 32 32'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      <path d='M8 5.33333H5.33333V8H8V5.33333Z' />
      <path d='M10.6667 8H8V10.6667H10.6667V8Z' />
      <path d='M26.6667 24H24V26.6667H26.6667V24Z' />
      <path d='M24 21.3333H21.3333V24L24 24L24 21.3333Z' />
      <path d='M8 24H5.33333V26.6667H8V24Z' />
      <path d='M10.6667 21.3333H8V24L10.6667 24V21.3333Z' />
      <path d='M26.6667 5.33333H24V8H26.6667V5.33333Z' />
      <path d='M24 8H21.3333V10.6667H24L24 8Z' />
      <path
        fillRule='evenodd'
        clipRule='evenodd'
        d='M17.3333 0H14.6667V14.6667H0V17.3333H14.6667V32H17.3333V17.3333H32V14.6667H17.3333V0Z'
      />
    </svg>
  );
}

function IconBolt({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      <path d='M13 1 4 14h6l-1 9 10-14h-6l1-8z' />
    </svg>
  );
}

function IconViewfinder({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 32 32'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      <path
        fillRule='evenodd'
        clipRule='evenodd'
        d='M1.3335 1.33325H30.6668V30.6666H1.3335V1.33325ZM1.3335 3.99992H28.0002V27.9999H4.00016V3.99992H1.3335Z'
      />
      <path
        fillRule='evenodd'
        clipRule='evenodd'
        d='M8 8H24V24H8V8ZM8 10.6667H21.3333V21.3333H10.6667V10.6667H8Z'
      />
      <path d='M17.3332 14.6667H14.6665V17.3334H17.3332V14.6667Z' />
    </svg>
  );
}

function IconSpeechDots({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.6}
      style={{ display: 'block' }}
    >
      <rect x='2.5' y='3' width='19' height='14.5' />
      <path d='M6.5 17.5v4.3l5.2-4.3' fill='currentColor' stroke='none' />
      <rect x='7' y='9.2' width='2' height='2' fill='currentColor' stroke='none' />
      <rect x='11' y='9.2' width='2' height='2' fill='currentColor' stroke='none' />
      <rect x='15' y='9.2' width='2' height='2' fill='currentColor' stroke='none' />
    </svg>
  );
}

function IconClock({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.6}
      style={{ display: 'block' }}
    >
      <rect x='2.8' y='2.8' width='18.4' height='18.4' />
      <path d='M12 7v5.5h4.5' />
    </svg>
  );
}

function IconShield({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='currentColor'
      style={{ display: 'block' }}
    >
      <path d='M12 1 21 5.5v7.2L12 23 3 12.7V5.5z' />
    </svg>
  );
}

const WHY_US_ICONS: Record<
  WhyUsCard['icon'],
  (props: { size?: number }) => React.JSX.Element
> = {
  target: IconTarget,
  bolt: IconBolt,
  viewfinder: IconViewfinder,
  speech: IconSpeechDots,
  clock: IconClock,
  shield: IconShield,
};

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
  white16: 'rgba(233,230,212,0.16)',
  white12: 'rgba(233,230,212,0.12)',
  white08: 'rgba(233,230,212,0.08)',
};


export interface HeroSectionConfig {
  breadcrumb: string;
  titleLines: string[];
  offerLabel: string;
  offerParagraphs: string[];
  offerButtonLabel: string;
  offerButtonHref: string;
  /* Multiplies the headline size at every breakpoint. Longer copy needs
     a value < 1 so the hero still fits one viewport. Defaults to 1. */
  titleScale?: number;
}

interface ServiceHeroProps {
  beep: Beep;
  config: HeroSectionConfig;
}

/* ──────────────────────────────────────────────────────────────────
   02 — HERO
   ────────────────────────────────────────────────────────────────── */
function Hero({ beep }: { beep: Beep }) {
  const t = useT();
  /* Copy states the hero cycles through (WE BUILD ⇄ WE SOLVE + the three
     claims under it). The observer sits on .m-hero-inner — the block that
     actually animates — so the loop idles once it scrolls past. */
  const innerRef = useRef<HTMLDivElement | null>(null);
  const cycle = t.hero.cycle;
  const state = cycle[useHeroCycle(cycle.length, innerRef)];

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
        width: '100%',
        padding: '12px var(--page-right) 20px var(--page-left)',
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
        ref={innerRef}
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
            <S value={t.hero.since} />
          </span>
          <span className='m-hero-meta-mid'>
            <StatusClock location='studio' />
          </span>
          <span
            className='m-hero-meta-visitor'
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              minWidth: 0,
              gap: 8,
              whiteSpace: 'nowrap',
            }}
          >
            <span className='blink-dot' style={{ color: C.apple }}>
              <SessionStatusDot size={8} />
            </span>
            <StatusClock location='visitor' />
          </span>
        </div>

        {/* ── Giant wordmark — WE [logo] BUILD ── */}
        <h1
          className='m-hero-wordmark'
          lang='en'
          data-reveal-hero
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            /* The wordmark's whole job is to span the line edge to edge, so
               it is the one element that must track the canvas width instead
               of sitting at a fixed design size — otherwise a wider comp just
               opens huge holes between WE / logo / BUILD. 232px over the
               1136-64-12 design content box = 0.21887 of it; keep that ratio
               at any canvas width. Mobile overrides this with its own clamp. */
            fontSize:
              'calc((100vw / var(--comp-zoom, 1) - 76px) * 0.21887)',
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
          {t.hero.wordPrefix && <span>{t.hero.wordPrefix}</span>}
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
          {/* The ghosts (one per state, stacked in one grid cell) hold the
              box at the widest word so the 90th logo never shifts while the
              word is being overwritten; the live word is an overlay and
              never touches layout. */}
          <span className='m-hero-word'>
            {cycle.map((c) => (
              <span key={c.word} aria-hidden className='m-hero-word-ghost'>
                {c.word}
              </span>
            ))}
            <span className='m-hero-word-live'>
              <Overwrite value={state.word} stepMs={68} />
            </span>
          </span>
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
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            alignItems: 'center',
            gap: 24,
            padding: '16px 0',
            borderTop: rule,
            borderBottom: rule,
            color: C.oldWhite,
          }}
        >
          {/* Fixed thirds (not space-between) so the middle claim stays
              centred even though the copy changes length between states.
              Each line starts a beat after the one before it — the block
              caret sweeps down the hero instead of firing all at once. */}
          <span style={{ whiteSpace: 'nowrap' }}>
            <Overwrite value={state.left} delayMs={120} />
          </span>
          <span style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
            <Overwrite value={state.mid} delayMs={180} />
          </span>
          <span style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
            <Overwrite value={state.right} delayMs={240} />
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
          left: 'var(--page-left)',
          right: 'var(--page-right)',
          // one screen tall in DESIGN px — the canvas zoom is no longer
          // 100vw/canvas, so derive it from --comp-zoom (same value as the
          // old formula whenever the comp still fills the width)
          height: 'var(--page-screen-h)',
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
              href='/web'
              size='sm'
              icon={<CalendarIcon />}
              onMouseEnter={() => beep('hover')}
              onClick={() => beep('click')}
            >
              <S value={t.hero.cta1} />
            </BrutalButton>
            <BrutalButton
              href='/web#proceso'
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

    </section>
  );
}

function ServiceHeroTechnicalStrip() {
  return (
    <div className='m-service-hero-technical' aria-hidden>
      <div className='m-service-hero-technical-row'>
        <span>0.045315</span>
        <span>87849-5022</span>
        <span>90TH.TECH</span>
        <span>25,490</span>
        <span>90TH GARAGE</span>
      </div>
      <div className='m-service-hero-technical-cells'>
        <span>0.045315</span>
        <span>47340</span>
        <span>375</span>
        <span>978-0-7960-1823-6</span>
        <span>M</span>
        <span>00</span>
      </div>
    </div>
  );
}

function ServiceHero({ beep, config }: ServiceHeroProps) {
  const t = useT();
  return (
    <section
      id='top'
      className='m-service-hero'
      style={
        config.titleScale
          ? ({
              '--hero-title-scale': String(config.titleScale),
            } as React.CSSProperties)
          : undefined
      }
    >
      <div className='m-service-hero-inner'>
        <div className='m-service-hero-meta'>
          <div className='m-service-hero-breadcrumb'>
            <span>{config.breadcrumb}</span>
            <span className='m-service-hero-command'>
              {t.common.serviceCommand}
            </span>
          </div>
          <span className='m-service-hero-since'>
            {t.hero.since}
          </span>
          <span className='m-service-hero-location'>
            <StatusClock location='studio' />
          </span>
          <span className='m-service-hero-session'>
            <SessionStatusDot size={8} /> <StatusClock location='visitor' />
          </span>
        </div>

        <div className='m-service-hero-body'>
          <h1 className='m-service-hero-title' data-reveal-hero>
            {config.titleLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>

          <div className='m-service-hero-offer'>
            <div className='m-service-hero-offer-label'>
              <span>/01</span>
              <strong>{config.offerLabel}</strong>
            </div>
            <div className='m-service-hero-offer-copy'>
              <div>
                {config.offerParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <a
                href={config.offerButtonHref}
                onMouseEnter={() => beep('hover')}
                onClick={() => beep('click')}
              >
                {config.offerButtonLabel}
              </a>
            </div>
          </div>

          <ServiceHeroTechnicalStrip />
        </div>
      </div>

      <style>{`
        .m-service-hero {
          position: relative;
          display: flex;
          width: 100%;
          height: var(--page-screen-h);
          flex-direction: column;
          padding: 12px var(--page-right) 0 var(--page-left);
          overflow: hidden;
          background-color: ${C.night};
          background-image:
            linear-gradient(rgba(31,31,27,0.22), rgba(31,31,27,0.44)),
            url(/services/service-hero-bg.png);
          background-position: center top;
          background-repeat: no-repeat;
          /* was a fixed 1200x730 block — it left bare night at the bottom
             as soon as the box stopped being exactly that size */
          background-size: auto, cover;
          color: ${C.white88};
          box-sizing: border-box;
        }
        .m-service-hero-inner {
          position: relative;
          z-index: 2;
          display: grid;
          min-height: 0;
          flex: 1;
          grid-template-rows: 24px minmax(0, 1fr);
          gap: 48px;
        }
        .m-service-hero-meta {
          display: grid;
          height: 24px;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          align-items: center;
          border-top: 1px solid ${C.steel};
          border-bottom: 1px solid ${C.steel};
          color: ${C.white48};
          font-family: var(--font-mono);
          font-size: 8px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.06em;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .m-service-hero-breadcrumb {
          display: flex;
          min-width: 0;
          gap: 8px;
        }
        .m-service-hero-breadcrumb > span:first-child { color: ${C.white88}; }
        .m-service-hero-since,
        .m-service-hero-location { text-align: center; }
        .m-service-hero-session {
          display: flex;
          min-width: 0;
          align-items: center;
          justify-content: flex-end;
          gap: 4px;
        }
        .m-service-hero-session svg {
          flex-shrink: 0;
          color: ${C.apple};
          animation: m-pulse 1.4s steps(1, end) infinite;
        }
        .m-service-hero-body {
          display: flex;
          min-height: 0;
          flex-direction: column;
          justify-content: space-between;
        }
        .m-service-hero-title {
          display: flex;
          width: 100%;
          flex-direction: column;
          margin: 0;
          color: ${C.white88};
          font-family: var(--font-display);
          font-size: calc(128px * var(--hero-title-scale, 1));
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.02em;
          text-transform: uppercase;
        }
        .m-service-hero-title span { display: block; }
        .m-service-hero-offer {
          display: grid;
          width: 100%;
          grid-template-columns: 350px 350px minmax(0, 1fr);
          border-top: 1px solid ${C.steelDark};
          border-bottom: 1px solid ${C.steelDark};
        }
        .m-service-hero-offer-label {
          display: flex;
          height: 196px;
          align-items: flex-start;
          gap: 8px;
          padding-top: 16px;
          font-family: var(--font-mono);
          font-size: 10px;
          line-height: 1;
          text-transform: uppercase;
        }
        .m-service-hero-offer-label span { color: ${C.white48}; }
        .m-service-hero-offer-label strong {
          color: ${C.white88};
          font-weight: 500;
        }
        .m-service-hero-offer-copy {
          display: flex;
          min-height: 196px;
          flex-direction: column;
          align-items: flex-start;
          gap: 32px;
          padding: 16px;
          border-left: 1px solid ${C.steelDark};
          font-family: var(--font-mono);
        }
        .m-service-hero-offer-copy > div {
          width: 272px;
          font-size: 12px;
          line-height: 1.2;
        }
        .m-service-hero-offer-copy p { margin: 0 0 14px; }
        .m-service-hero-offer-copy p:last-child { margin-bottom: 0; }
        .m-service-hero-offer-copy a {
          display: inline-flex;
          height: 34px;
          align-items: center;
          justify-content: center;
          padding: 0 22px;
          background: ${C.gold};
          color: ${C.night};
          font-family: var(--font-mono);
          font-size: 14px;
          font-weight: 500;
          line-height: 1;
          text-decoration: none;
          text-transform: uppercase;
          transition: background 120ms steps(2);
        }
        .m-service-hero-offer-copy a:hover { background: ${C.apple}; }
        .m-service-hero-technical {
          width: 100%;
          height: 36px;
          flex: none;
          color: ${C.steelDark};
          font-family: var(--font-mono);
          font-size: 6px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.06em;
          text-transform: uppercase;
        }
        .m-service-hero-technical-row,
        .m-service-hero-technical-cells {
          display: grid;
          height: 18px;
          align-items: center;
          border-bottom: 1px solid ${C.steelDark};
        }
        .m-service-hero-technical-row {
          grid-template-columns: repeat(5, 1fr);
          justify-items: center;
          padding: 0 8px;
        }
        .m-service-hero-technical-row span:first-child { justify-self: start; }
        .m-service-hero-technical-row span:last-child { justify-self: end; }
        .m-service-hero-technical-cells {
          grid-template-columns: 2.1fr 0.55fr 0.55fr 1.45fr 0.3fr 3.25fr;
        }
        .m-service-hero-technical-cells span {
          display: flex;
          height: 100%;
          align-items: center;
          justify-content: center;
          border-right: 1px solid ${C.steelDark};
        }
        .m-service-hero-technical-cells span:last-child { border-right: 0; }

        @media (max-width: 760px) {
          .m-service-hero {
            width: auto;
            height: 100svh;
            padding: 24px 16px 0;
            background-position: center top;
            background-size: auto 100%;
          }
          .m-service-hero-inner {
            gap: 24px;
          }
          .m-service-hero-meta {
            grid-template-columns: 1fr auto;
            font-size: 8px;
          }
          .m-service-hero-command,
          .m-service-hero-since,
          .m-service-hero-location { display: none; }

          .m-service-hero-body {
            gap: 20px;
            justify-content: flex-start;
          }
          .m-service-hero-title {
            font-size: calc(clamp(48px, 13.9vw, 76px) * var(--hero-title-scale, 1));
            line-height: 0.9;
            letter-spacing: -0.05em;
          }
          .m-service-hero-offer {
            display: block;
            margin-top: auto;
          }
          .m-service-hero-offer-label {
            width: 100%;
            height: 44px;
            padding: 16px 0;
          }
          .m-service-hero-offer-copy {
            min-height: 0;
            gap: 20px;
            padding: 16px 0;
            border-top: 1px solid ${C.steelDark};
            border-left: 0;
          }
          .m-service-hero-offer-copy > div {
            width: min(100%, 343px);
            font-size: 12px;
          }
          .m-service-hero-offer-copy a {
            height: 34px;
            font-size: 12px;
          }
        }
        @media (max-width: 760px) and (max-height: 700px) {
          .m-service-hero { padding-top: 16px; }
          .m-service-hero-inner { gap: 12px; }
          .m-service-hero-body { gap: 10px; }
          .m-service-hero-title {
            font-size: calc(44px * var(--hero-title-scale, 1));
          }
          .m-service-hero-offer-label { height: 32px; padding: 11px 0; }
          .m-service-hero-offer-copy { gap: 10px; padding: 10px 0; }
          .m-service-hero-offer-copy > div { font-size: 10px; }
          .m-service-hero-offer-copy p { margin-bottom: 6px; }
          .m-service-hero-offer-copy a { height: 30px; font-size: 10px; }
        }
      `}</style>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   04 — THE OFFER
   ────────────────────────────────────────────────────────────────── */
/* Figma "Container" (4409:3351) — services section "TWO TRACKS, ONE TEAM".
   Rebuilt 1:1 on the 1200px comp (absolute coords = Figma x, y−1267). The
   dithered visuals live in /public/services. Everything downstream (the
   stacking pins, the section height, the rail) is derived from CARD_TOP, so
   adding or removing a track only means editing this list and that array. */
const SERVICES = [
  {
    num: '/01',
    href: '/web',
    tagNum: '.01',
    stroke: C.steel,
    visual: { type: 'img' as const, src: '/services/web.png', w: 362, h: 362 },
  },
  {
    num: '/02',
    href: '/producto',
    tagNum: '.02',
    stroke: C.steelDark,
    visual: {
      type: 'img' as const,
      src: '/services/product.png',
      w: 426,
      h: 426,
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
    // Rendered width / layout width = the #site-canvas zoom, measured rather
    // than assumed: the comp is fluid, so the section is no longer 1200
    // design px wide and `rect.width / 1200` was reading ~19% too high.
    const zoom = rect.width / (section.offsetWidth || 1) || 1;
    // below 760 the comp re-flows natively (no zoom) → pin transforms off
    const mobile = window.innerWidth < 760;

    // constants (comp px)
    const HEADER_Y = 24; // header band Y in the section
    const CARD_TOP = [272, 697]; // each card Y in the section

    // ── stacking ──
    // Everything freezes the moment the HEADER lands at the top of the
    // viewport — not when each card individually reaches it. From that point
    // the header sits at 0 and card 1 sits right below it, fully visible,
    // while the last card keeps scrolling naturally until it lands exactly on
    // card 1 and covers it. Then the whole stack releases together.
    const sectionTopComp = rect.top / zoom;
    const scrolled = -sectionTopComp;
    // how far past the top of the section the header pin begins
    const pin = Math.max(0, scrolled - HEADER_Y);
    const RELEASE = CARD_TOP[CARD_TOP.length - 1];
    // travel shared by the header and every pinned card — when it is used up
    // the last card has arrived and everything scrolls away as one block
    const STACK_TRAVEL = RELEASE - CARD_TOP[0];

    const header = headerRef.current;
    if (header) {
      const ty = mobile ? 0 : Math.min(STACK_TRAVEL, pin);
      header.style.transform = `translate3d(0,${ty}px,0)`;
    }
    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      // Sharing `pin` with the header is what parks the card at its own
      // offset below it (CARD_TOP[i] − HEADER_Y on screen) instead of at 0.
      // The last card's cap is 0 → it never pins: it scrolls naturally and
      // lands on the one before it exactly as that one releases.
      const cap = RELEASE - CARD_TOP[i];
      const ty = mobile ? 0 : Math.max(0, Math.min(cap, pin));
      card.style.transform = `translate3d(0,${ty}px,0)`;
    });

    // ── book-a-call: rides the BOTTOM of the viewport, but never below the
    //    bottom of the card stack. Whichever of the two lines is higher wins,
    //    so it sits on the viewport floor while the cards are pinned and, the
    //    moment the stack starts climbing past it, it goes up with the cards
    //    instead of sliding out of the section over the footer. ──
    const cta = ctaRef.current;
    if (cta) {
      const GAP = 24; // air under the block — same inset the cards use
      const H = 63; // block height
      const startY = 611; // its base top in the section
      const lastCard = cardRefs.current[cardRefs.current.length - 1];
      // measured, so it follows the card height instead of duplicating it
      const stackBottom =
        CARD_TOP[CARD_TOP.length - 1] + (lastCard?.offsetHeight ?? 426);
      const viewportLine = window.innerHeight / zoom - GAP - H;
      const stackLine = stackBottom - GAP - H - scrolled;
      const screenY = Math.min(viewportLine, stackLine);
      const cty = mobile ? 0 : Math.max(0, screenY - startY + scrolled);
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
        {t.landing.services.bookNote}
      </div>
      <BrutalButton href='#contacto' size='sm' icon={<CalendarIcon />}>
        {t.landing.services.bookCta}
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
        width: '100%',
        // Último card (top 697) termina en 1123. Dejamos los mismos ~72px
        // de aire antes del Footer.
        height: 1195,
        color: C.oldWhite,
      }}
    >
      {/* ── Header band — eyebrow + "THREE TRACKS, ONE TEAM." (sticky top) ── */}
      <div
        ref={headerRef}
        className='m-svc-header'
        style={{
          position: 'absolute',
          left: 'var(--page-left)',
          right: 'var(--page-right)',
          top: 24,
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
          left: 'var(--page-left)',
          right: 'calc(var(--page-right) + 30px)',
          top: 272,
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
              width: '100%',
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
                <a
                  href={s.href}
                  className='m-svc-cta'
                  style={{
                    marginTop: 32,
                    height: 30,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '0 12px 0 16px',
                    background: C.gold,
                    textDecoration: 'none',
                    ...mono(10, C.night),
                  }}
                >
                  <span>{t.landing.services.cta}</span>
                  <CyclingArrow size={14} />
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
          // sat at the old comp's right edge (1106 + 30 = 1136). Anchored to
          // the right gutter now, so it stays glued to the card stack — whose
          // right inset is exactly this rail plus that gutter.
          right: 'var(--page-right)',
          top: 272,
          width: 30,
          // first card top (272) → last card bottom (697 + 426)
          height: 851,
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

export interface ServiceOverviewItem {
  number: string;
  text: string;
}

export interface ServiceOverviewConfig {
  titleLines: string[];
  description: string;
  items: ServiceOverviewItem[];
}

interface ServiceOverviewProps {
  config: ServiceOverviewConfig;
}

function ServiceOverview({ config }: ServiceOverviewProps) {
  return (
    <section id='services' className='m-service-overview'>
      <div className='m-service-overview-inner'>
        <div className='m-service-overview-copy' data-reveal>
          <h2>
            {config.titleLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <p>{config.description}</p>
        </div>

        <div className='m-service-overview-grid'>
          {config.items.map((item) => (
            <article key={item.number} className='m-service-overview-card'>
              <span>{item.number}</span>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </div>

      <style>{`
        .m-service-overview {
          width: 100%;
          min-height: 528px;
          padding: 0 var(--page-right) 0 var(--page-left);
          background: transparent;
          color: ${C.white88};
          box-sizing: border-box;
        }
        .m-service-overview-inner {
          display: grid;
          min-height: 528px;
          grid-template-columns: 392px minmax(0, 1fr);
          gap: 24px;
          padding: 24px 0 80px;
          border-top: 1px solid ${C.steelDark};
          border-bottom: 1px solid ${C.steelDark};
          box-sizing: border-box;
        }
        .m-service-overview-copy {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .m-service-overview-copy h2 {
          display: flex;
          flex-direction: column;
          margin: 0;
          font-family: var(--font-display);
          font-size: 48px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.06em;
          text-transform: uppercase;
        }
        .m-service-overview-copy h2 span { display: block; }
        .m-service-overview-copy > p {
          width: 392px;
          margin: 0;
          font-family: var(--font-mono);
          font-size: 16px;
          font-weight: 400;
          line-height: 1.2;
        }
        .m-service-overview-grid {
          display: grid;
          height: 424px;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          grid-template-rows: repeat(2, 208px);
          gap: 8px;
        }
        .m-service-overview-card {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 16px;
          padding: 16px;
          border: 1px solid ${C.steelDark};
          background: ${C.night64};
          backdrop-filter: blur(16px);
        }
        .m-service-overview-card > span {
          color: ${C.white48};
          font-family: var(--font-display);
          font-size: 48px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.06em;
        }
        .m-service-overview-card > p {
          max-width: 199px;
          margin: 0;
          color: ${C.white88};
          font-family: var(--font-mono);
          font-size: 14px;
          font-weight: 700;
          line-height: 1.3;
        }

        @media (max-width: 760px) {
          .m-service-overview {
            width: auto;
            min-height: 0;
            padding: 0 16px;
          }
          .m-service-overview-inner {
            min-height: 0;
            grid-template-columns: 1fr;
            gap: 64px;
            padding: 80px 0;
          }
          .m-service-overview-copy { gap: 24px; }
          .m-service-overview-copy h2 {
            font-size: clamp(40px, 12.8vw, 64px);
          }
          .m-service-overview-copy > p {
            width: 100%;
            font-size: 16px;
          }
          .m-service-overview-grid {
            width: 100%;
            height: auto;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            grid-template-rows: repeat(3, 120px);
            gap: 8px;
          }
          .m-service-overview-card {
            gap: 12px;
            padding: 16px;
          }
          .m-service-overview-card > span { font-size: 48px; }
          .m-service-overview-card > p {
            font-size: 12px;
            line-height: 1.2;
          }
        }
      `}</style>
    </section>
  );
}

export interface ServiceWorkflowStep {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  deliverableLabel: string;
  deliverable: string;
}

export interface ServiceWorkflowFooterConfig {
  leftLabel: string;
  rightLabel: string;
  decorativeAsset: string;
}

export interface ServiceWorkflowConfig {
  steps: ServiceWorkflowStep[];
  footer?: ServiceWorkflowFooterConfig;
}

interface ServiceWorkflowProps {
  config: ServiceWorkflowConfig;
}

function ServiceWorkflow({ config }: ServiceWorkflowProps) {
  const t = useT();
  return (
    <section
      id='proceso'
      className='m-service-workflow'
      aria-label={t.common.workflow}
    >
      <div className='m-service-workflow-inner'>
        {config.steps.map((step) => (
          <article
            key={step.number}
            className='m-service-workflow-row'
            data-reveal
          >
            <span className='m-service-workflow-number' aria-hidden>
              {step.number}
            </span>

            <div className='m-service-workflow-copy'>
              <span className='m-service-workflow-eyebrow'>{step.eyebrow}</span>
              <div className='m-service-workflow-body'>
                <h2>{step.title}</h2>
                <p>{step.description}</p>
              </div>
            </div>

            <div className='m-service-workflow-deliverable'>
              <span>{step.deliverableLabel}</span>
              <strong>{step.deliverable}</strong>
            </div>
          </article>
        ))}
      </div>

      {config.footer && (
        <div className='m-service-workflow-footer'>
          <div className='m-service-workflow-footer-labels'>
            <span>{config.footer.leftLabel}</span>
            <span>{config.footer.rightLabel}</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={config.footer.decorativeAsset}
            alt=''
            width='1072'
            height='24'
          />
        </div>
      )}

      <style>{`
        .m-service-workflow {
          width: 100%;
          padding: 0 var(--page-right) 0 var(--page-left);
          box-sizing: border-box;
          color: ${C.white88};
        }
        .m-service-workflow-inner {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .m-service-workflow-row {
          display: grid;
          min-height: 222px;
          grid-template-columns: 224px minmax(0, 1fr) 250px;
          column-gap: 48px;
          align-items: start;
          padding: 47px 0 31px;
          border-bottom: 1px solid ${C.steelDark};
          box-sizing: border-box;
        }
        .m-service-workflow-row:nth-child(-n + 2) {
          min-height: 255px;
        }
        .m-service-workflow-number {
          display: block;
          margin-top: 0;
          color: ${C.white16};
          font-family: var(--font-display);
          font-size: 152px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.02em;
        }
        .m-service-workflow-copy {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 21px;
        }
        .m-service-workflow-eyebrow {
          color: ${C.gold};
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 500;
          line-height: 1;
          text-transform: uppercase;
        }
        .m-service-workflow-body {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 12px;
        }
        .m-service-workflow-body h2 {
          margin: 0;
          color: ${C.white88};
          font-family: var(--font-display);
          font-size: 40px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.06em;
          text-transform: uppercase;
        }
        .m-service-workflow-body p {
          max-width: 554px;
          margin: 0;
          color: ${C.white88};
          font-family: var(--font-mono);
          font-size: 14px;
          font-weight: 400;
          line-height: 1.2;
        }
        .m-service-workflow-deliverable {
          display: flex;
          min-width: 0;
          height: 52px;
          flex-direction: column;
          gap: 11px;
          padding: 8px;
          background: ${C.white08};
          box-sizing: border-box;
          font-family: var(--font-mono);
          text-transform: uppercase;
        }
        .m-service-workflow-deliverable span {
          overflow: hidden;
          color: ${C.white48};
          font-size: 10px;
          font-weight: 500;
          line-height: 1;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .m-service-workflow-deliverable strong {
          overflow: hidden;
          color: ${C.white88};
          font-size: 12px;
          font-weight: 400;
          line-height: 1.2;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .m-service-workflow-footer {
          width: 100%;
          height: 48.563px;
        }
        .m-service-workflow-footer-labels {
          display: grid;
          width: 100%;
          height: 24.563px;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          padding: 0 24px;
          border: 1px solid ${C.steelDark};
          box-sizing: border-box;
          color: ${C.white48};
          font-family: var(--font-mono);
          font-size: 8px;
          font-weight: 500;
          line-height: 1;
          text-transform: uppercase;
        }
        .m-service-workflow-footer-labels span:last-child {
          text-align: right;
        }
        .m-service-workflow-footer > img {
          display: block;
          width: 100%;
          height: 24px;
        }

        @media (max-width: 760px) {
          .m-service-workflow {
            width: auto;
            padding: 0 16px;
          }
          .m-service-workflow-inner { gap: 16px; }
          .m-service-workflow-row,
          .m-service-workflow-row:nth-child(-n + 2) {
            min-height: 0;
            grid-template-columns: 72px minmax(0, 1fr);
            column-gap: 16px;
            row-gap: 20px;
            padding: 24px 0;
          }
          .m-service-workflow-number {
            font-size: 64px;
          }
          .m-service-workflow-copy { gap: 16px; }
          .m-service-workflow-body { gap: 10px; }
          .m-service-workflow-body h2 {
            font-size: clamp(30px, 9.6vw, 40px);
          }
          .m-service-workflow-body p {
            font-size: 12px;
            line-height: 1.35;
          }
          .m-service-workflow-deliverable {
            grid-column: 2;
            width: 100%;
          }
          .m-service-workflow-footer {
            width: 100%;
          }
          .m-service-workflow-footer-labels {
            padding: 0 12px;
            font-size: 6px;
          }
        }
      `}</style>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   WHY US / TRUSTED BY — Figma "Section" 4409:9188 (desktop) /
   4431:3479 (mobile). Header band (index tag + headline + description,
   flanked by ruler-tick columns) over a 3x2 grid of "Feature card"
   instances (Figma 4423:12450), 12px gutters.
   Mobile drops the left tag column and turns the grid into a
   horizontal scroll-snap carousel — same copy, since the mobile Figma
   frame still carries stale placeholder text.
   ────────────────────────────────────────────────────────────────── */
export interface WhyUsTitleLine {
  text: string;
  highlighted?: boolean;
}

export interface WhyUsLabel {
  index: string;
  label: string;
}

export interface WhyUsCard {
  number: string; // "01".."06" — rendered as "//01"
  icon: 'target' | 'bolt' | 'viewfinder' | 'speech' | 'clock' | 'shield';
  title: string;
  description: string;
}

export interface WhyUsConfig {
  tag: WhyUsLabel;
  heading: WhyUsLabel;
  titleLines: WhyUsTitleLine[];
  description: string;
  cards: WhyUsCard[];
}

interface WhyUsProps {
  config: WhyUsConfig;
}

/* Ruler-tick column — Figma "Grid" > "Empty Container": an 8px column
   split into `segments` equal hairline-bordered bands. */
function WhyUsRuler({ segments }: { segments: number }) {
  return (
    <div className='m-why-us-ruler' aria-hidden>
      {Array.from({ length: segments }).map((_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

/* Corner marker — Figma "Checkbox": a 5px steel-dark square carrying a
   tiny cream checkmark (8 sub-pixel rects). */
const WHY_US_CHECK: ReadonlyArray<readonly [number, number]> = [
  [2, 6],
  [3, 7],
  [4, 8],
  [5, 7],
  [6, 6],
  [7, 5],
  [8, 4],
  [9, 3],
];

function WhyUsCheckbox({ className }: { className: string }) {
  return (
    <svg
      className={className}
      width={5}
      height={5}
      viewBox='0 0 12 12'
      shapeRendering='crispEdges'
      aria-hidden
      style={{ display: 'block', color: C.oldWhite }}
    >
      <rect width='12' height='12' fill={C.steelDark} />
      {/* checkmark kept in the markup but hidden — only the square reads */}
      {WHY_US_CHECK.map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width='1'
          height='1'
          fill='currentColor'
          opacity='0'
        />
      ))}
    </svg>
  );
}

/* Figma "circle-filled" — a 10x10 box holding the 5x5 stepped pixel
   octagon ("Union", public/figma/Union.svg) centred at native size, so
   the glyph is NOT scaled up to fill the box. */
function WhyUsDot() {
  return (
    <svg
      width={10}
      height={10}
      viewBox='0 0 10 10'
      shapeRendering='crispEdges'
      aria-hidden
      style={{ display: 'block', color: C.white48 }}
    >
      <path
        transform='translate(2.5 2.5)'
        d='M3.88889 0H1.11111V0.555556H0.555556V1.11111H0V3.88889H0.555556V4.44444H1.11111V5H3.88889V4.44444H4.44444V3.88889H5V1.11111H4.44444V0.555556H3.88889V0Z'
        fill='currentColor'
      />
    </svg>
  );
}

function WhyUs({ config }: WhyUsProps) {
  const t = useT();
  return (
    <section className='m-why-us'>
      <div className='m-why-us-header'>
        <div className='m-why-us-rulers'>
          <WhyUsRuler segments={3} />
          <WhyUsRuler segments={6} />
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-tr' />
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-br' />
        </div>

        <div className='m-why-us-tag'>
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-tl' />
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-tr' />
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-bl' />
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-br' />
          <span>
            <i>{config.tag.index}</i>
            <b>{config.tag.label}</b>
          </span>
        </div>

        <WhyUsRuler segments={3} />

        <div className='m-why-us-heading'>
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-tl' />
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-tr' />
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-bl' />
          <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-br' />
          <span className='m-why-us-heading-tag'>
            <i>{config.heading.index}</i>
            <b>{config.heading.label}</b>
          </span>
          <h2>
            {config.titleLines.map((line) => (
              <span
                key={line.text}
                data-highlighted={line.highlighted ? '' : undefined}
              >
                {line.text}
              </span>
            ))}
          </h2>
          <p>{config.description}</p>
        </div>
      </div>

      <div className='m-why-us-grid'>
        {config.cards.map((card) => {
          const Icon = WHY_US_ICONS[card.icon];
          return (
            <article key={card.number} className='m-why-us-card'>
              <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-tl' />
              <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-tr' />
              <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-bl' />
              <WhyUsCheckbox className='m-why-us-cnr m-why-us-cnr-br' />

              <div className='m-why-us-card-row'>
                <Icon size={32} />
              </div>

              <div className='m-why-us-card-body'>
                <div className='m-why-us-card-copy'>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
                <div className='m-why-us-card-footer'>
                  <span className='m-why-us-card-index'>{`//${card.number}`}</span>
                  <span className='m-why-us-card-tag'>
                    {t.main.diffs.itemLabel}
                    <WhyUsDot />
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <style>{`
        .m-why-us {
          width: 100%;
          padding: 80px var(--page-right) 80px var(--page-left);
          box-sizing: border-box;
          color: ${C.white88};
        }
        /* Figma header columns 16 / 487 / 8 / 613 within a 1124 content
           box. The live canvas is 1060 wide (right rail removed), so the
           613px heading is pinned — its 565px text column is what keeps
           "TU NEGOCIO CAMBIÓ." on one line — and the slack is taken off
           the tag column, which only carries a small chip. */
        .m-why-us-header {
          display: grid;
          grid-template-columns: 16px minmax(0, 1fr) 8px 613px;
          min-height: 265px;
          margin-bottom: 32px;
          border: 1px solid ${C.steelDark};
          box-sizing: border-box;
        }
        .m-why-us-rulers { position: relative; display: flex; }
        .m-why-us-ruler {
          display: flex;
          width: 8px;
          flex-direction: column;
        }
        .m-why-us-ruler > span {
          flex: 1;
          margin-bottom: -1px;
          border: 1px solid ${C.steelDark};
        }
        .m-why-us-tag {
          position: relative;
          display: flex;
          align-items: flex-start;
          padding: 24px;
        }
        .m-why-us-tag > span {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 8px 12px;
          background: ${C.night64};
          font-family: var(--font-mono);
          font-size: 8px;
          line-height: 1;
          text-transform: uppercase;
        }
        .m-why-us-tag i {
          color: ${C.white48};
          font-style: normal;
          font-weight: 600;
          letter-spacing: -0.06em;
        }
        .m-why-us-tag b {
          color: ${C.white88};
          font-weight: 500;
        }
        .m-why-us-heading-tag i {
          color: ${C.white48};
          font-style: normal;
          font-weight: 500;
        }
        .m-why-us-heading-tag b {
          color: ${C.white88};
          font-weight: 500;
        }
        .m-why-us-heading {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 24px;
          padding: 24px;
          border: 1px solid ${C.steelDark};
          box-sizing: border-box;
        }
        .m-why-us-heading-tag {
          display: flex;
          gap: 8px;
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 500;
          line-height: 1;
          text-transform: uppercase;
        }
        .m-why-us-heading h2 {
          display: flex;
          flex-direction: column;
          margin: 0;
          font-family: var(--font-display);
          font-size: 64px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.06em;
          text-transform: uppercase;
        }
        .m-why-us-heading h2 span {
          display: block;
          color: ${C.white32};
        }
        .m-why-us-heading h2 span[data-highlighted] { color: ${C.white88}; }
        .m-why-us-heading > p {
          max-width: 450px;
          margin: 0 auto;
          color: ${C.white88};
          font-family: var(--font-mono);
          font-size: 16px;
          font-weight: 700;
          line-height: 1.2;
        }

        .m-why-us-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }
        .m-why-us-card {
          position: relative;
          display: flex;
          min-width: 0;
          min-height: 300px;
          flex-direction: column;
          justify-content: space-between;
          padding: 12px;
          border: 1px solid ${C.steelDark};
          background: ${C.night64};
          box-sizing: border-box;
        }
        /* Figma seats the 5px markers flush inside each block's corners
           (offset -0.3px on the edge), not straddling them. */
        .m-why-us-cnr { position: absolute; z-index: 1; }
        .m-why-us-cnr-tl { top: 0; left: 0; }
        .m-why-us-cnr-tr { top: 0; right: 0; }
        .m-why-us-cnr-bl { bottom: 0; left: 0; }
        .m-why-us-cnr-br { bottom: 0; right: 0; }
        .m-why-us-card-row {
          height: 32px;
          color: ${C.apple};
        }
        .m-why-us-card-body {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .m-why-us-card-copy {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .m-why-us-card-copy h3 {
          margin: 0;
          color: ${C.white88};
          font-family: var(--font-display);
          font-size: 24px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.04em;
          text-transform: uppercase;
        }
        .m-why-us-card-copy p {
          margin: 0;
          color: ${C.white88};
          font-family: var(--font-mono);
          font-size: 14px;
          font-weight: 400;
          line-height: 1.2;
        }
        .m-why-us-card-footer {
          display: flex;
          height: 18px;
          align-items: center;
          gap: 12px;
        }
        .m-why-us-card-index {
          display: inline-flex;
          height: 18px;
          align-items: center;
          padding: 0 4px;
          background: ${C.night64};
          color: ${C.white88};
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 500;
          line-height: 1;
        }
        .m-why-us-card-tag {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: ${C.white48};
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 500;
          line-height: 1;
          text-transform: uppercase;
        }

        @media (max-width: 760px) {
          .m-why-us {
            width: auto;
            padding: 64px 16px;
          }
          /* Mobile drops the tag column: 16 / 319 / 8 within 343. */
          .m-why-us-header {
            grid-template-columns: 16px minmax(0, 1fr) 8px;
            min-height: 222px;
          }
          .m-why-us-tag { display: none; }
          /* With the tag column gone the remaining children are
             [rulers][ruler][heading]; push the lone ruler last so the
             row reads 16 / heading / 8 as in the mobile frame. */
          .m-why-us-header > .m-why-us-ruler { order: 3; }
          .m-why-us-heading {
            gap: 20px;
            padding: 16px;
          }
          .m-why-us-heading h2 {
            font-size: clamp(32px, 10.6vw, 40px);
          }
          .m-why-us-heading > p {
            max-width: none;
            margin: 0;
            font-size: 14px;
          }
          .m-why-us-grid {
            display: flex;
            flex-direction: row;
            margin: 0 -16px;
            padding: 0 16px;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          .m-why-us-grid::-webkit-scrollbar { display: none; }
          .m-why-us-card {
            width: 272px;
            flex: none;
            scroll-snap-align: start;
          }
        }
      `}</style>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   REAL WORK / REAL RESULTS — Figma "Porjects section" 4420:10892.
   Bordered header band (4418:10800) + barcode DataStrip (4420:10818)
   over a horizontal carousel of 467x368 project cards.
   ────────────────────────────────────────────────────────────────── */
export interface ProjectCard {
  name: string;
  image: string;
  href: string;
  tags: string[];
}

export interface ProjectsConfig {
  tag: WhyUsLabel;
  /* "Real Results" — rendered inline, dim part first. */
  titleParts: WhyUsTitleLine[];
  description: string;
  buttonLabel: string;
  buttonHref: string;
  cards: ProjectCard[];
}

interface ProjectsProps {
  config: ProjectsConfig;
  beep: Beep;
}

/* Figma "_Button base" — flat gold 98x30 chip, label + arrow-outward. */
function SeeMoreButton({
  href,
  label,
  beep,
}: {
  href: string;
  label: string;
  beep: Beep;
}) {
  return (
    <a
      className='m-pj-btn'
      href={href}
      onMouseEnter={() => beep('hover')}
      onClick={() => beep('click')}
    >
      {label}
      <CyclingArrow size={14} />
    </a>
  );
}

export function Projects({ config, beep }: ProjectsProps) {
  const { lang } = useLang();
  return (
    <section id='trabajo' className='m-pj'>
      <div className='m-pj-header'>
        <WhyUsCheckbox className='m-pj-cnr m-pj-cnr-tl' />
        <WhyUsCheckbox className='m-pj-cnr m-pj-cnr-tr' />
        <WhyUsCheckbox className='m-pj-cnr m-pj-cnr-bl' />
        <WhyUsCheckbox className='m-pj-cnr m-pj-cnr-br' />

        <div className='m-pj-headline'>
          <span className='m-pj-tag'>
            <i>{config.tag.index}</i>
            <b>{config.tag.label}</b>
          </span>
          <h2>
            {config.titleParts.map((part) => (
              <span
                key={part.text}
                data-highlighted={part.highlighted ? '' : undefined}
              >
                {part.text}
              </span>
            ))}
          </h2>
        </div>

        <div className='m-pj-aside'>
          <p>{config.description}</p>
          <SeeMoreButton
            href={config.buttonHref}
            label={config.buttonLabel}
            beep={beep}
          />
        </div>
      </div>

      <DataStrip />

      <div className='m-pj-slider'>
        <div className='m-pj-track'>
          {config.cards.map((card) => (
            <article
              key={card.name}
              className='m-pj-card'
              style={{ backgroundImage: `url(${card.image})` }}
            >
              <h3>{card.name}</h3>
              <div className='m-pj-card-foot'>
                <SeeMoreButton
                  href={card.href}
                  label={config.buttonLabel}
                  beep={beep}
                />
                <div className='m-pj-card-tags'>
                  {card.tags.map((tag) => (
                    <span key={tag}>{projectTag(tag, lang)}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <style>{`
        .m-pj {
          width: 100%;
          padding: 80px var(--page-right) 80px var(--page-left);
          box-sizing: border-box;
          color: ${C.white88};
        }
        /* Header band — Figma 1124x147, 24px inset, left 617 / right 258. */
        .m-pj-header {
          position: relative;
          display: flex;
          min-height: 147px;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding: 24px;
          border: 1px solid ${C.steelDark};
          box-sizing: border-box;
        }
        .m-pj-cnr { position: absolute; z-index: 1; }
        .m-pj-cnr-tl { top: 0; left: 0; }
        .m-pj-cnr-tr { top: 0; right: 0; }
        .m-pj-cnr-bl { bottom: 0; left: 0; }
        .m-pj-cnr-br { right: 0; bottom: 0; }
        .m-pj-headline {
          display: flex;
          align-self: stretch;
          flex-direction: column;
          gap: 12px;
        }
        .m-pj-tag {
          display: flex;
          gap: 8px;
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 500;
          line-height: 1;
          text-transform: uppercase;
        }
        .m-pj-tag i { color: ${C.white48}; font-style: normal; }
        .m-pj-tag b { color: ${C.white88}; font-weight: 500; }
        .m-pj-headline h2 {
          margin: 0;
          font-family: var(--font-display);
          font-size: 96px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.06em;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .m-pj-headline h2 span { color: ${C.white32}; }
        .m-pj-headline h2 span[data-highlighted] { color: ${C.white88}; }
        .m-pj-aside {
          display: flex;
          width: 258px;
          flex: none;
          flex-direction: column;
          gap: 24px;
        }
        .m-pj-aside p {
          margin: 0;
          color: ${C.white88};
          font-family: var(--font-mono);
          font-size: 16px;
          font-weight: 700;
          line-height: 1.2;
        }
        /* Figma "_Button base": 98x30 gold, 16px lead / 12px trail, 8px gap */
        .m-pj-btn {
          display: inline-flex;
          height: 30px;
          align-items: center;
          justify-content: center;
          align-self: flex-start;
          gap: 8px;
          padding: 0 12px 0 16px;
          background: ${C.gold};
          color: ${C.night};
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 500;
          line-height: 1;
          text-decoration: none;
          text-transform: uppercase;
          white-space: nowrap;
        }
        /* DataStrip sits flush under the header — collapse the shared line */
        .m-pj .m-footer-grid { margin-top: -1px; }

        /* Figma clips the 1433px card row at the SECTION frame, not at the
           content column, so the carousel bleeds past the right gutter to
           the canvas edge instead of stopping 12px short. */
        .m-pj-slider {
          margin-top: 32px;
          margin-right: calc(-1 * var(--page-right));
          padding: 8px 0 8px 8px;
          box-sizing: border-box;
        }
        .m-pj-track {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .m-pj-track::-webkit-scrollbar { display: none; }
        .m-pj-card {
          position: relative;
          display: flex;
          width: 467px;
          height: 368px;
          flex: none;
          flex-direction: column;
          justify-content: space-between;
          padding: 16px;
          background-position: center;
          background-size: cover;
          box-sizing: border-box;
          scroll-snap-align: start;
        }
        .m-pj-card h3 {
          margin: 0;
          color: ${C.white88};
          font-family: var(--font-display);
          font-size: 40px;
          font-weight: 600;
          line-height: 0.8;
          letter-spacing: -0.06em;
          text-transform: uppercase;
        }
        .m-pj-card-foot {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
        }
        .m-pj-card-tags { display: flex; gap: 4px; }
        .m-pj-card-tags span {
          display: inline-flex;
          height: 28px;
          align-items: center;
          padding: 0 16px;
          background: ${C.tagBg};
          color: ${C.white88};
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 500;
          line-height: 1;
          text-transform: uppercase;
        }

        @media (max-width: 760px) {
          .m-pj {
            width: auto;
            padding: 64px 16px;
          }
          .m-pj-header {
            min-height: 0;
            flex-direction: column;
            align-items: stretch;
            gap: 20px;
            padding: 16px;
          }
          .m-pj-headline h2 {
            max-width: 100%;
            font-size: clamp(48px, 15vw, 56px);
            white-space: normal;
          }
          .m-pj-headline h2 span { display: block; }
          .m-pj-aside { width: auto; gap: 16px; }
          .m-pj-aside p { font-size: 14px; }
          .m-pj .m-footer-row1 {
            grid-template-columns: 1fr 1fr 1fr !important;
          }
          .m-pj .m-footer-row1 > div:nth-child(2),
          .m-pj .m-footer-row1 > div:nth-child(4) {
            display: none !important;
          }
          .m-pj .m-footer-row2 {
            grid-template-columns: 1.5fr 0.6fr 0.6fr 0.4fr 0.4fr 1.5fr !important;
          }
          .m-pj .m-footer-row2 > div:nth-child(2),
          .m-pj .m-footer-row2 > div:nth-child(4) {
            display: none !important;
          }
          .m-pj .m-footer-grid > div > div {
            padding: 0 6px !important;
            font-size: 6px !important;
          }
          .m-pj-slider {
            margin: 32px -16px 0;
            padding: 0 16px;
          }
          .m-pj-track { gap: 12px; }
          /* Mobile card — Figma "Frame 48099124" 292x372 */
          .m-pj-card {
            width: 292px;
            height: 372px;
          }
          .m-pj-card h3 { font-size: 32px; }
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

export function DiffIcon({ name, size = 28 }: { name: DiffIconName; size?: number }) {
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
  slug: string;
  name: string;
  image: string;
  tags: string[];
};
const SELECTED_WORK_ITEMS: SelectedWorkItem[] = [
  {
    key: 'infomanager',
    slug: 'infomanager',
    name: 'Infomanager',
    image: '/projects/infomanager.jpg',
    tags: ['b2b', 'saas'],
  },
  {
    key: 'romar',
    slug: 'grupo-romar',
    name: 'Grupo Romar',
    image: '/projects/romar.jpg',
    tags: ['b2b', 'holding'],
  },
  {
    key: 'ghamilton',
    slug: 'garcia-hamilton',
    name: 'García Hamilton',
    image: '/projects/garcia-hamilton.jpg',
    tags: ['b2b', 'real-estate'],
  },
];

function SelectedWork() {
  const t = useT();
  const { lang } = useLang();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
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

  // ── The "ver caso" marquee is the CURSOR over the card, not a badge parked
  //    in a corner. The card hides the native pointer and this rides it, so
  //    the label reads as what clicking would do. It steps aside only over the
  //    carousel controls, where the real pointer comes back. ──
  useEffect(() => {
    const card = cardRef.current;
    const pill = pillRef.current;
    if (!card || !pill) return;

    let raf = 0;
    let x = 0;
    let y = 0;
    let pending = false;

    const flush = () => {
      pending = false;
      pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const onMove = (e: MouseEvent) => {
      const r = card.getBoundingClientRect();
      // clientX/Y are rendered px; the pill lives in the card's own (design
      // px) space inside the zoomed canvas — divide the zoom back out
      const zoom = r.width / (card.offsetWidth || 1) || 1;
      x = (e.clientX - r.left) / zoom - pill.offsetWidth / 2;
      y = (e.clientY - r.top) / zoom - pill.offsetHeight / 2;
      // Only the real controls hand the pointer back — the arrows and the
      // thumbnails, which carry their own `cursor: pointer`. Testing the whole
      // bottom nav band instead killed the custom cursor across a 164px-tall,
      // full-width strip where there is nothing to click.
      const overControls = (e.target as Element | null)?.closest?.('button, a:not(.m-sw-case-link)');
      pill.style.opacity = overControls ? '0' : '1';
      if (!pending) {
        pending = true;
        raf = requestAnimationFrame(flush);
      }
    };
    const hide = () => {
      pill.style.opacity = '0';
    };

    card.addEventListener('mousemove', onMove, { passive: true });
    card.addEventListener('mouseleave', hide);
    return () => {
      cancelAnimationFrame(raf);
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', hide);
    };
  }, []);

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
        width: '100%',
        // bg transparente → la textura global de #m-shell se ve a través
        background: 'transparent',
        color: C.oldWhite,
        padding: '48px var(--page-right) 64px var(--page-left)',
      }}
    >
      {/* ── Row header: '22 · heading · '26 ── */}
      <div
        className='m-sw-row'
        style={{
          position: 'relative',
          width: '100%',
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
            {/* Native link lets SiteEntry run the curtain before routing. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href='/proyectos'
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
        ref={cardRef}
        className='m-sw-card'
        style={{
          position: 'relative',
          width: '100%',
          height: 580,
          // the pill below takes over as the pointer in here
          cursor: 'none',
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
                    {projectTag(tag, lang)}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <a
          href={projectPath(current)}
          aria-label={`${t.main.selectedWork.viewCase}: ${current.name}`}
          className='m-sw-case-link'
          style={{ position: 'absolute', inset: 0, zIndex: 10 }}
        />

        {/* Yellow pill: marquee continuo "view case view case…" — fuera del
            slide layer, posición absoluta dentro del card, no se anima entre
            proyectos. El track tiene el texto duplicado para loop seamless
            con keyframe `marquee` (translateX 0 → -50%). */}
        <div
          ref={pillRef}
          aria-hidden
          className='m-sw-pill'
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 162,
            height: 32,
            background: C.gold,
            color: C.night,
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden',
            // driven entirely by the mousemove handler; invisible until the
            // pointer is actually over the card
            opacity: 0,
            pointerEvents: 'none',
            willChange: 'transform',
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
        </div>

        {/* Bottom gradient navigation — encima del slide */}
        <div
          className='m-sw-navbar'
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
            pointerEvents: 'none',
          }}
        >
          <button
            type='button'
            aria-label={t.main.cases.prevAria}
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
                  aria-label={`${t.common.showProject}: ${it.name}`}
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
            aria-label={t.main.cases.nextAria}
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
          width: '100%',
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
          href={projectPath(current)}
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
            className='m-sw-seemore-plus'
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
        .m-sw-navbar button { pointer-events: auto; }
        .m-sw-case-link:focus-visible {
          outline: 3px solid var(--vintage-gold);
          outline-offset: -3px;
        }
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
  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);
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
        /* NOT fluid like the other sections: everything inside is pinned to a
           logical 1072x663 space (the SVG viewBox and the R3F camera map onto
           it), so the block keeps the design comp width and centres itself.
           Currently unmounted — re-enabling it on a wide screen will show it
           narrower than the sections around it until that space is reworked. */
        width: 1200,
        marginInline: 'auto',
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
/* Barcode-style data strip — Figma "Frame 48099013" (1124x36): a row of
   five even cells over a recursively subdivided row. Shared by MainFooter
   and the projects section, which both sit it flush under their block. */
function DataStrip() {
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
  );
}

export function MainFooter({
  leftPadding,
  rightPadding,
}: {
  leftPadding?: number;
  rightPadding?: number;
} = {}) {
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
        padding: `0 ${rightPadding === undefined ? 'var(--page-right)' : `${rightPadding}px`} 0 ${leftPadding === undefined ? 'var(--page-left)' : `${leftPadding}px`}`,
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
      <DataStrip />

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
    // sin zoom en mobile: 1 unidad = 1px real. En desktop se MIDE (ancho
    // renderizado / ancho de layout) — el comp es fluido, ya no mide 1200.
    const zoom = mobile ? 1 : rect.width / (section.offsetWidth || 1) || 1;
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
      aria-label={t.process.title1}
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
export interface CTASectionLine {
  text: string;
  highlighted?: boolean;
}

export interface CTASectionConfig {
  tag?: string;
  headlineLines?: CTASectionLine[];
  buttonLabel?: string;
  buttonHref?: string;
}

interface CTASectionProps {
  config?: CTASectionConfig;
}

interface MainProps {
  servicePage?: keyof typeof SERVICE_PAGES;
  cta?: CTASectionConfig;
  hero?: HeroSectionConfig;
  services?: ServiceOverviewConfig;
  whyUs?: WhyUsConfig;
  workflow?: ServiceWorkflowConfig;
  /* When present, replaces the home "SELECTED WORK" grid with the
     "REAL WORK / REAL RESULTS" projects carousel. */
  projects?: ProjectsConfig;
}

export function CTASection({ config }: CTASectionProps = {}) {
  const t = useT();
  const hasCustomHeadline = Boolean(config?.headlineLines?.length);
  // Make the frame exactly screen-height *visually*, regardless of the
  // #site-canvas zoom. Convert real viewport height → design space px
  // (1200-wide canvas) and expose it as a CSS var.
  useEffect(() => {
    const update = () => {
      // Measure the canvas zoom (rendered width / layout width) instead of
      // assuming it is 100vw/1200 — the comp no longer scales 1:1 with the
      // viewport on wide screens.
      const canvas = document.getElementById('site-canvas');
      const zoom = canvas
        ? canvas.getBoundingClientRect().width / Math.max(1, canvas.clientWidth)
        : 1;
      const designH = window.innerHeight / (zoom || 1);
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
    <section
      id='contacto'
      className={`m-cta${hasCustomHeadline ? ' m-cta-custom' : ''}`}
      aria-label={t.common.contact}
    >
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
        {!config?.tag && (
          <div className='m-cta-eyebrow' data-reveal>
            <span className='m-cta-eyebrow-num'>/06</span>
            <span>
              <S value={t.landing.cta.eyebrow} />
            </span>
          </div>
        )}

        {/* main content */}
        <div className='m-cta-content'>
          {config?.tag && (
            <span className='m-cta-tag' data-reveal>
              {config.tag}
            </span>
          )}
          <h2 className='m-cta-headline' data-reveal>
            {hasCustomHeadline
              ? config?.headlineLines?.map((line) => (
                  <span
                    key={line.text}
                    className={`m-cta-line${line.highlighted ? ' m-cta-line-highlighted' : ''}`}
                  >
                    {line.text}
                  </span>
                ))
              : t.landing.cta.headlineLines.map((line, li) => (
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
              href={
                config?.buttonHref ??
                mailtoHref('hello@90th.tech', t.landing.cta.mailSubject)
              }
              size='sm'
              icon={<CalendarIcon />}
            >
              {config?.buttonLabel ?? <S value={t.landing.cta.button} />}
            </BrutalButton>
          </div>
        </div>
      </div>

      <style>{`
        .m-cta {
          padding: 0 var(--page-right) 0 var(--page-left);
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
          width: 100%;
          min-height: calc(var(--cta-screen-h, 652px) - var(--dock-top) - var(--dock-bottom));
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
        .m-cta-tag {
          margin-bottom: 24px;
          color: ${C.white88};
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 500;
          line-height: 1;
          text-transform: uppercase;
        }
        .m-cta-line {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
          text-align: center;
          white-space: nowrap;
        }
        .m-cta-line-highlighted { color: ${C.gold}; }
        .m-cta-custom .m-cta-content {
          min-height: calc(var(--cta-screen-h, 652px) - var(--dock-top) - var(--dock-bottom));
          padding-top: 0;
          justify-content: center;
        }
        .m-cta-custom .m-cta-headline {
          width: 613px;
          font-size: 64px;
          line-height: 0.8;
          letter-spacing: -0.06em;
        }
        .m-cta-custom .m-cta-btn-wrap { margin-top: 32px; }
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
          .m-cta-custom .m-cta-content { min-height: 100svh; }
          .m-cta-eyebrow { top: 16px; left: 16px; }
          .m-cta-cnr.tl { top: 16px;    left: 16px;  }
          .m-cta-cnr.tr { top: 16px;    right: 16px; }
          .m-cta-cnr.bl { bottom: 16px; left: 16px;  }
          .m-cta-cnr.br { bottom: 16px; right: 16px; }
          .m-cta-headline { font-size: clamp(44px, 18.5vw, 72px); }
          .m-cta-custom .m-cta-headline {
            width: calc(100% - 48px);
            font-size: clamp(32px, 9.6vw, 48px);
          }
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
function FooterArrowOut() {
  return (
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
}

export function LandingFooter() {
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
              LinkedIn <FooterArrowOut />
            </a>
            <a
              className='lf-link'
              href='https://www.instagram.com/90thgarage/'
              target='_blank'
              rel='noopener noreferrer'
            >
              Instagram <FooterArrowOut />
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
          width: 100%;
          padding: 48px var(--page-right) 0 var(--page-left);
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
          grid-template-columns: max-content 113px minmax(218px, 1fr) max-content;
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
          width: max-content;
          height: 46px;
          padding: 8px;
          box-sizing: border-box;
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
          position: static;
          width: max-content;
          height: 100%;
          box-sizing: border-box;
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
          width: max-content;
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
          width: auto;
          min-width: max-content;
          box-sizing: border-box;
        }
        .lf-tag-cream { background: #f4f2e9; }
        .lf-tag-yellow { background: ${C.gold}; }

        /* ── Big 90th wordmark — cropped near its foot so the meta row sits
              ON the logo. The img is width:100%, so the mark's height is
              driven by the canvas width; the crop window therefore has to be
              a RATIO of that height and never a fixed px. It used to be a
              flat 400px, which agreed with the mark only at the 1200 comp
              width — once the canvas went fluid the same 400px ate more and
              more of the glyphs (86% of the mark shown at the comp, 81% at
              1440, 71% at 2000) until the wordmark was cut through the middle
              with the sign-off row sitting on the wound.
              131/54 is the SVG's own viewBox ratio; 0.864 is the share of the
              mark the comp shows. ── */
        .lf-wordmark {
          margin-top: 0;
          margin-bottom: 0;
          width: 100%;
          aspect-ratio: calc(131 / 54 / 0.864);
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
          left: var(--page-left);
          right: calc(var(--page-right) + 52px);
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
          .lf-slots-inner { width: 100%; }
          .lf-tags {
            max-width: 100%;
            justify-self: start;
            flex-direction: row;
            flex-wrap: wrap;
            gap: 8px;
          }
          /* mobile stacks and shows the mark whole — no crop, so no ratio */
          .lf-wordmark { aspect-ratio: auto; height: auto; }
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
        @media (max-width: 420px) {
          .lf-slots { height: 64px; }
          .lf-slots-inner {
            flex-wrap: wrap;
            align-content: center;
            column-gap: 8px;
            row-gap: 2px;
            padding: 4px 10px;
          }
          .lf-slots-text,
          .lf-slots-date { font-size: 12px; }
          .lf-slots-sep { display: none; }
          .lf-slots-date {
            flex-basis: 100%;
            box-sizing: border-box;
            padding-left: 16px;
            line-height: 1;
          }
        }
      `}</style>
    </footer>
  );
}

/* ──────────────────────────────────────────────────────────────────
   ROOT
   ────────────────────────────────────────────────────────────────── */
function MainInner({
  servicePage,
  beep,
  ...defaults
}: MainProps & { beep: Beep }) {
  const { lang } = useLang();
  const { cta, hero, services, whyUs, workflow, projects } = servicePage
    ? SERVICE_PAGES[servicePage][lang]
    : defaults;

  return (
    <>
        {hero ? (
          <ServiceHero beep={beep} config={hero} />
        ) : (
          <Hero beep={beep} />
        )}
        {/* TEMP: secciones ocultas mientras se ajusta el hero v2 pixel-perfect.
            Re-habilitar una por una al rediseñar cada sección. */}
        {services ? <ServiceOverview config={services} /> : <Services />}
        {/* <Process /> */}
        {/* <Guarantee /> */}
        {/* <Differentiators /> */}
        {/* <FinalCTA beep={beep} /> */}
        <MainFooter />
        {workflow ? (
          <ServiceWorkflow config={workflow} />
        ) : (
          /* Home keeps its existing separator-to-work spacing. */
          <div aria-hidden style={{ height: 40 }} />
        )}
        {whyUs && <WhyUs config={whyUs} />}
        {projects ? (
          <Projects config={projects} beep={beep} />
        ) : (
          <SelectedWork />
        )}
        {/* <TrustedBy /> */}
        {/* <FourVerbs /> */}
        <HomeFooter cta={cta} />

      <style>{`
        /* hero fills exactly one viewport height despite the zoom. */
        .m-hero {
          /* at LEAST one viewport tall, but grows with the native-size BG
             Video so the hero exceeds the screen. The bottom row is sticky
             (see .m-hero-foot) → pinned at the screen bottom while you scroll
             down to reveal the full image, then released at the hero end. */
          min-height: 100vh;
          min-height: var(--page-screen-h);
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

        /* "Ver más" — the + takes a slow half turn on hover and unwinds the
           same way on the way out (one transition, so leaving simply plays it
           backwards from wherever it got to). inline-block because a plain
           inline box cannot be transformed. */
        .m-sw-seemore-plus {
          display: inline-block;
          transform: rotate(0deg);
          transition: transform 520ms cubic-bezier(0.65, 0, 0.35, 1);
          will-change: transform;
        }
        .m-sw-seemore:hover .m-sw-seemore-plus,
        .m-sw-seemore:focus-visible .m-sw-seemore-plus {
          transform: rotate(180deg);
        }
        @media (prefers-reduced-motion: reduce) {
          .m-sw-seemore-plus { transition: none; }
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

        /* ── Hero word cycle — WE BUILD ⇄ WE SOLVE ──────────────────────
           The ghosts size the box to the widest state and stay invisible;
           the live word rides on top absolutely, so rewriting it can never
           push the 90th logo or the right edge around. */
        .m-hero-word {
          position: relative;
          display: inline-grid;
          justify-items: end;
          flex: none;
        }
        .m-hero-word-ghost { grid-area: 1 / 1; visibility: hidden; }
        .m-hero-word-live {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          text-align: right;
          /* mid-sweep the word is no longer one unbreakable text node but a
             run of inline boxes (block caret, noise cells), and a run CAN
             break — the box is exactly as wide as the widest word, so any
             loss of kerning at those seams was dropping a letter onto a
             second line. */
          white-space: nowrap;
        }

        /* ── MOBILE — Figma "Home - Mobile" (4409:4627, 375px comp) ──────
           Above 760px the desktop comp zoom-scales to the viewport. Below,
           zoom turns off and the layout re-flows natively to the mobile
           comp (375px base, fluid up to 760). */
        @media (max-width: 760px) {
          /* ── HERO ── */
          .m-hero {
            width: auto !important;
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
          /* word sits on its own row, flush left */
          .m-hero-word { justify-items: start; }
          .m-hero-word-live { text-align: left; }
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
        }
      `}</style>
    </>
  );
}

interface HomeFooterProps {
  cta?: CTASectionConfig;
  includeCta?: boolean;
  stickyContent?: ReactNode;
}

export function HomeFooter({
  cta,
  includeCta = true,
  stickyContent,
}: HomeFooterProps) {
  return (
    <div className='m-cta-footer-stack'>
      {stickyContent ? (
        <div className='m-footer-sticky-section'>{stickyContent}</div>
      ) : (
        includeCta && <CTASection config={cta} />
      )}
      <LandingFooter />
    </div>
  );
}

export function Main({
  servicePage,
  cta,
  hero,
  services,
  whyUs,
  workflow,
  projects,
}: MainProps = {}) {
  return (
    <HomeShell screenLabel='Main Home'>
      {({ beep }) => (
        <MainInner
          servicePage={servicePage}
          cta={cta}
          hero={hero}
          services={services}
          whyUs={whyUs}
          workflow={workflow}
          projects={projects}
          beep={beep}
        />
      )}
    </HomeShell>
  );
}
