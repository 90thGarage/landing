'use client';

import gsap from 'gsap';
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBeeper } from './sound';

/* ──────────────────────────────────────────────────────────────────
   BOOT LOADER — "90th machine boot" (plays on every load)

   Narrative, pure-show (fixed timing, no real asset gating):
     0. black + boot beep
     1. BIOS / POST text reveals line by line  (tick beeps)
     2. progress bar fills 0 → 100              (LOADING ASSETS)
     3. the .90th wordmark blooms in with an RGB-glitch  (ok beep)
     4. CRT power-on: the boot screen collapses to a bright line,
        flashes, and the REAL site (#m-shell) flickers on like an old TV.

   Rendering strategy (every piece is deliberate — history of bugs here):
   - The overlay renders through a PORTAL onto document.body, created
     client-side only. Portals are never hydrated, so the overlay cannot
     participate in (or be killed by) hydration mismatches. This matters:
     crypto-wallet extensions inject DOM into <body> before React loads,
     which breaks hydration of normally-positioned children — an earlier
     in-tree version of this overlay silently never mounted on soft
     reloads (Cmd+R) with a wallet extension active.
   - The no-flash job belongs to the static #boot-cover div in page.tsx
     (a server component — plain SSR markup, immune to hydration), with a
     pure-CSS fail-safe in globals.css that hides it even if JS dies.
   - It must NOT live inside #site-canvas: that container uses
     `zoom: calc(100vw/1200px)` and in Chrome a `zoom` ancestor becomes
     the containing block for position:fixed descendants.
   ────────────────────────────────────────────────────────────────── */

const C = {
  night: '#1F1F1B',
  white: '#E9E6D4',
  gold: '#FFFB26',
  apple: '#FF5837',
  blue: '#7DC3FF',
  steel: '#807E74',
};

// POST lines — order matters; the last one resolves right before the bar.
const BIOS_LINES = [
  { t: '90TH SYSTEMS  v2.0', accent: 'gold' as const },
  { t: 'COPYRIGHT (C) 2026 90TH GARAGE', dim: true },
  { t: '────────────────────────────', dim: true },
  { t: 'CPU ........... 90TH/AR  OK', accent: 'blue' as const },
  { t: 'MEMORY TEST ............ OK', accent: 'blue' as const },
  { t: 'INTERFACE ............. INIT' },
];

const BAR_CELLS = 24;

// Static SSR cover that this overlay mounts on top of. Hidden once the boot
// reveals the page (or by its own CSS fail-safe if JS never runs).
const COVER_ID = 'boot-cover';
const hideCover = () => {
  const cover = document.getElementById(COVER_ID);
  if (cover) cover.style.display = 'none';
};

export function BootLoader() {
  // show starts false → the component contributes NOTHING to SSR or the
  // initial client render. The portal only appears after the mount effect
  // flips it — fully decoupled from hydration (see header comment).
  const [show, setShow] = useState(false);
  const [pct, setPct] = useState(0);
  const beep = useBeeper(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barWrapRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  // Client-only trigger. Runs after hydration (no SSR coupling).
  // bfcache restores (back/forward, frequent on mobile) do NOT replay the
  // boot: the browser paints the restored page BEFORE any JS runs, so a
  // replay reads as "hero flashes, then the loader appears" — worse than no
  // boot at all. A restore is not a load; just make sure the cover is gone.
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hideCover();
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShow(true);

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) hideCover();
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  // Drive the whole sequence once we're showing.
  useLayoutEffect(() => {
    if (!show) return;

    // Lock the page while the machine boots.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    const shell = document.getElementById('m-shell');
    const cleanups: Array<() => void> = [];

    // Beeps must NEVER break the sequence. On a soft reload (Cmd+R) the
    // AudioContext can be suspended/blocked; if a beep threw inside a gsap
    // callback it would stall the whole timeline and the overlay would get
    // stuck (the "gray screen" bug). Audio is decorative — swallow errors.
    const safeBeep = (k: Parameters<typeof beep>[0]) => {
      try {
        beep(k);
      } catch {
        /* ignore — audio is optional flavor */
      }
    };

    // SINGLE GUARANTEED EXIT. The overlay must never trap the user regardless
    // of what happens to the gsap ticker (bfcache restore on Cmd+R, throwing
    // callback, tab throttling). Both the timeline and the fail-safe call it.
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      // The cover normally drops mid-timeline (CRT reveal), but if we got
      // here through the fail-safe the timeline may never have run (throttled
      // rAF in background tabs, frozen ticker) — the single guaranteed exit
      // must drop it too or the page stays behind the static cover.
      hideCover();
      // Tell the page the machine is on — ScrollFX power-ons the hero text
      // cascade off this event. Dispatched from the single exit point so it
      // fires on the normal path AND the fail-safe path.
      window.dispatchEvent(new Event('b90:boot-done'));
      setShow(false);
    };

    // Timing constants — shared by the timeline and the fail-safe below.
    const barStart = 0.18 + BIOS_LINES.length * 0.13 + 0.05;
    const logoAt = barStart + 1.0;
    const crtAt = logoAt + 0.95;
    const endAt = crtAt + 0.55;

    const ctx = gsap.context(() => {
      const lines = lineRefs.current.filter(Boolean) as HTMLDivElement[];
      gsap.set(lines, { autoAlpha: 0, x: -8 });
      gsap.set(barWrapRef.current, { autoAlpha: 0 });
      gsap.set([logoRef.current, readyRef.current], {
        autoAlpha: 0,
        scale: 0.6,
      });
      gsap.set(flashRef.current, { autoAlpha: 0 });

      const tl = gsap.timeline();

      // ── boot beep
      tl.call(() => safeBeep('click'), undefined, 0);

      // ── 1. POST lines, one by one
      lines.forEach((ln, i) => {
        const at = 0.18 + i * 0.13;
        tl.to(
          ln,
          { autoAlpha: 1, x: 0, duration: 0.18, ease: 'power2.out' },
          at,
        ).call(() => safeBeep('tick'), undefined, at);
      });

      // ── 2. progress bar 0 → 100
      tl.to(barWrapRef.current, { autoAlpha: 1, duration: 0.12 }, barStart);
      const counter = { v: 0 };
      tl.to(
        counter,
        {
          v: 100,
          duration: 0.85,
          ease: 'power1.inOut',
          onUpdate: () => setPct(Math.round(counter.v)),
        },
        barStart + 0.05,
      );

      // ── 3. wordmark blooms + RGB glitch
      tl.to(
        logoRef.current,
        { autoAlpha: 1, scale: 1, duration: 0.28, ease: 'back.out(2)' },
        logoAt,
      )
        .call(() => safeBeep('ok'), undefined, logoAt)
        .add(() => {
          logoRef.current?.classList.add('boot-glitch');
        }, logoAt + 0.02)
        .add(() => {
          logoRef.current?.classList.remove('boot-glitch');
        }, logoAt + 0.5)
        .to(
          readyRef.current,
          { autoAlpha: 1, scale: 1, duration: 0.2, ease: 'power2.out' },
          logoAt + 0.4,
        );

      // ── 4a. collapse the boot screen into a bright horizontal line
      tl.to(
        innerRef.current,
        {
          scaleY: 0.004,
          filter: 'brightness(3.5)',
          duration: 0.16,
          ease: 'power2.in',
        },
        crtAt,
      )
        .call(() => safeBeep('tick'), undefined, crtAt + 0.1)
        // ── 4b. white flash
        .to(
          flashRef.current,
          { autoAlpha: 1, duration: 0.06, ease: 'power1.in' },
          crtAt + 0.16,
        )
        .to(
          flashRef.current,
          { autoAlpha: 0, duration: 0.12, ease: 'power1.out' },
          crtAt + 0.22,
        )
        // ── 4c. power up the real site like a CRT + fade the overlay
        .add(() => {
          // Drop the static SSR cover now so the CRT flicker on the real
          // page is visible as the overlay fades away above it.
          hideCover();
          if (shell) {
            shell.classList.add('crt-on');
            const onEnd = () => shell.classList.remove('crt-on');
            shell.addEventListener('animationend', onEnd, { once: true });
            cleanups.push(() =>
              shell.removeEventListener('animationend', onEnd),
            );
          }
        }, crtAt + 0.2)
        .to(
          rootRef.current,
          { autoAlpha: 0, duration: 0.32, ease: 'power2.out' },
          crtAt + 0.22,
        )
        .add(finish, endAt);
    }, rootRef);

    // FAIL-SAFE: if the timeline never reaches `finish` (ticker frozen by a
    // bfcache restore, a throwing callback, etc.) force the overlay away after
    // the full run + buffer. This is what makes the "stuck gray" impossible.
    const failSafe = window.setTimeout(finish, endAt * 1000 + 1500);

    // bfcache restore (back/forward): the page can come back frozen with the
    // overlay still mounted. Tear it down rather than show a dead screen.
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) finish();
    };
    window.addEventListener('pageshow', onPageShow);

    return () => {
      window.clearTimeout(failSafe);
      window.removeEventListener('pageshow', onPageShow);
      ctx.revert();
      cleanups.forEach((fn) => fn());
      document.body.style.overflow = prevOverflow;
      document.getElementById('m-shell')?.classList.remove('crt-on');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  if (!show) return null;

  // Compact metrics below the mobile breakpoint: the full bar (24 cells +
  // label + "100%") and the 28-char ── divider overflow the 84vw block on a
  // 375px screen. `show` is client-only → window is safe here.
  const compact = window.innerWidth < 760;
  const barCells = compact ? 14 : BAR_CELLS;
  const biosFontSize = compact ? 11 : 13;

  // Portal to <body>: never hydrated, appended as the LAST body child, so
  // wallet-extension nodes injected at the top of <body> can't collide with
  // it (see header comment).
  return createPortal(
    <div
      ref={rootRef}
      aria-hidden
      className='boot-root'
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2147483000,
        background: C.night,
        color: C.white,
        fontFamily: 'var(--font-mono, monospace)',
        overflow: 'hidden',
        cursor: 'none',
      }}
    >
      {/* scanlines + vignette chrome */}
      <div className='boot-scanlines' />
      <div className='boot-vignette' />

      <div
        ref={innerRef}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 28,
          transformOrigin: 'center center',
          willChange: 'transform, filter',
        }}
      >
        {/* BIOS / POST block */}
        <div
          style={{
            width: 'min(560px, 84vw)',
            fontSize: biosFontSize,
            lineHeight: 1.7,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
            // belt-and-braces: box-drawing glyphs (──) can come from a wider
            // fallback font — never let a line spill past the block
            overflow: 'hidden',
            whiteSpace: 'nowrap',
          }}
        >
          {BIOS_LINES.map((l, i) => (
            <div
              key={i}
              ref={(el) => {
                lineRefs.current[i] = el;
              }}
              style={{
                color:
                  l.accent === 'gold'
                    ? C.gold
                    : l.accent === 'blue'
                      ? C.blue
                      : l.dim
                        ? C.steel
                        : C.white,
                fontWeight: l.accent === 'gold' ? 700 : 400,
                opacity: 0,
              }}
            >
              {l.t}
            </div>
          ))}

          {/* progress bar */}
          <div
            ref={barWrapRef}
            style={{ marginTop: 14, color: C.white, opacity: 0 }}
          >
            <span style={{ color: C.steel }}>LOADING ASSETS </span>
            <span style={{ color: C.gold }}>
              {'█'.repeat(Math.round((pct / 100) * barCells))}
            </span>
            <span style={{ color: C.steel }}>
              {'░'.repeat(barCells - Math.round((pct / 100) * barCells))}
            </span>
            <span style={{ marginLeft: 10, color: C.white }}>
              {String(pct).padStart(3, ' ')}%
            </span>
          </div>
        </div>

        {/* wordmark bloom */}
        <div
          ref={logoRef}
          style={{
            marginTop: 8,
            transformOrigin: 'center center',
            willChange: 'transform, filter',
            opacity: 0,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src='/hero/logo-90th.svg'
            alt='90th'
            style={{
              display: 'block',
              width: 'min(340px, 60vw)',
              height: 'auto',
            }}
          />
        </div>

        <div
          ref={readyRef}
          style={{
            fontSize: 12,
            letterSpacing: 4,
            color: C.gold,
            textTransform: 'uppercase',
            opacity: 0,
          }}
        >
          ▸ SYSTEM READY
        </div>
      </div>

      {/* white power-on flash */}
      <div
        ref={flashRef}
        style={{
          position: 'absolute',
          inset: 0,
          background: '#fff',
          mixBlendMode: 'screen',
          pointerEvents: 'none',
          opacity: 0,
        }}
      />

      <style>{`
        .boot-scanlines {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: repeating-linear-gradient(
            to bottom,
            rgba(0, 0, 0, 0) 0px,
            rgba(0, 0, 0, 0) 2px,
            rgba(0, 0, 0, 0.22) 3px,
            rgba(0, 0, 0, 0.22) 4px
          );
          mix-blend-mode: multiply;
          z-index: 3;
        }
        .boot-vignette {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(
            ellipse at center,
            rgba(0, 0, 0, 0) 55%,
            rgba(0, 0, 0, 0.55) 100%
          );
          z-index: 2;
        }
        .boot-glitch {
          animation: bootGlitch 0.45s steps(1, end);
        }
        @keyframes bootGlitch {
          0%   { filter: none; transform: translate(0, 0); }
          15%  { filter: drop-shadow(-3px 0 ${C.apple}) drop-shadow(3px 0 ${C.blue}); transform: translate(2px, -1px); }
          30%  { filter: drop-shadow(4px 0 ${C.apple}) drop-shadow(-4px 0 ${C.blue}); transform: translate(-3px, 1px); }
          45%  { filter: drop-shadow(-2px 0 ${C.apple}) drop-shadow(2px 0 ${C.blue}); transform: translate(1px, 0); }
          60%  { filter: drop-shadow(2px 0 ${C.apple}) drop-shadow(-2px 0 ${C.blue}); transform: translate(-1px, -1px); }
          100% { filter: none; transform: translate(0, 0); }
        }

        /* The real site powering up like a CRT — brightness bloom + flicker.
           NO geometry change: the content must NOT move/rise. An old TV
           snaps the image on and flickers while it warms up; it doesn't
           slide the picture into place. */
        #m-shell.crt-on {
          animation: mShellCrtOn 0.42s steps(1, end);
          will-change: filter, opacity;
        }
        @keyframes mShellCrtOn {
          0%   { filter: brightness(6) contrast(1.6); opacity: 0.9; }
          12%  { filter: brightness(0.15);            opacity: 0.4; }
          24%  { filter: brightness(3.2) contrast(1.3); opacity: 1; }
          36%  { filter: brightness(0.5);             opacity: 0.7; }
          50%  { filter: brightness(2) contrast(1.15); opacity: 1; }
          100% { filter: none;                        opacity: 1; }
        }
      `}</style>
    </div>,
    document.body,
  );
}
