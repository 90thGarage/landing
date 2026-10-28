'use client';

/* ──────────────────────────────────────────────────────────────────
   SITE ENTRY — replaces the per-load BIOS boot with two things:

     1. FIRST-VISIT LOADER. Logo + a real load percentage over a field of
        staples. Shown once per browser (localStorage), then never again.
        It hands over by letting the staples travel off screen.
     2. ROUTE TRANSITIONS. Any internal link drops the same curtain, the
        next route renders behind it, and the rods carry on out.

   Everything renders through a PORTAL onto <body>. Two reasons, both
   learned the hard way in BootLoader: portals are never hydrated, so an
   extension that injects DOM into <body> cannot kill the overlay; and
   #site-canvas is `zoom`-scaled, which in Chrome makes it the containing
   block for position:fixed descendants.

   `b90:boot-done` is still the handover signal — ScrollFX's hero cascade,
   the cookie banner and <Overwrite> all wait on it.
   ────────────────────────────────────────────────────────────────── */

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { markBootReady } from './bootReady';
import { useT } from './i18n';
import { waitForDestinationAssets } from './routeReadiness';
import {
  CURTAIN_PHASE_MS,
  MANUAL_STIPPLE_FIGURE,
  StapleCurtain,
  useViewport,
  type CurtainState,
} from './StapleCurtain';

const VISITED_KEY = 'b90:visited';
const COVER_ID = 'boot-cover';

/* The loader may not blink past — a warm cache resolves everything in a
   frame or two and the logo would never be read. */
const LOADER_MIN_MS = 1400;
/* ...and it may never hold the site hostage either. */
const LOADER_MAX_MS = 7000;
/* how long the curtain sits opaque before the next route is revealed */

const hideCover = () => {
  const cover = document.getElementById(COVER_ID);
  if (cover) cover.style.display = 'none';
};

/* ── real load progress ─────────────────────────────────────────── */

/* A small, explicit set of things that must be ready before the site is
   worth showing. Each settles at most once and never rejects, so one slow
   asset degrades the bar instead of hanging it. */
function trackedAssets(): Promise<unknown>[] {
  const img = (src: string) =>
    new Promise<void>((resolve) => {
      const el = new Image();
      el.onload = el.onerror = () => resolve();
      el.src = src;
    });

  return [
    document.fonts?.ready ?? Promise.resolve(),
    img('/hero/texture.webp'),
    img('/logos/logo-white.svg'),
    img('/Fondo-loader.svg'),
    new Promise<void>((resolve) => {
      if (document.readyState === 'complete') return resolve();
      window.addEventListener('load', () => resolve(), { once: true });
    }),
  ];
}

function useLoadProgress(active: boolean, onReady: () => void) {
  const [pct, setPct] = useState(0);
  /* the caller re-creates its handler every render; an effect keyed on it
     would restart the whole measurement */
  const readyRef = useRef(onReady);
  useEffect(() => {
    readyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    if (!active) return;
    let alive = true;
    const started = performance.now();
    const assets = trackedAssets();
    let done = 0;
    let settled = false;

    const finish = () => {
      if (settled || !alive) return;
      settled = true;
      /* hold the floor so the logo is actually read */
      const wait = Math.max(0, LOADER_MIN_MS - (performance.now() - started));
      window.setTimeout(() => {
        if (!alive) return;
        setPct(100);
        readyRef.current();
      }, wait);
    };

    assets.forEach((p) =>
      Promise.resolve(p).then(() => {
        if (!alive) return;
        done += 1;
        /* creep towards the asset ratio rather than snapping to it, so the
           number reads as loading rather than as four hard steps */
        setPct((n) => Math.max(n, Math.round((done / assets.length) * 92)));
        if (done === assets.length) finish();
      }),
    );

    /* a slow network must not pin the visitor behind the loader */
    const cap = window.setTimeout(finish, LOADER_MAX_MS);
    /* fill the gaps between asset events so the bar always moves */
    const creep = window.setInterval(() => {
      setPct((n) => (n >= 92 ? n : n + 1));
    }, 90);

    return () => {
      alive = false;
      window.clearTimeout(cap);
      window.clearInterval(creep);
    };
  }, [active]);

  return pct;
}

/* ── the loader face ────────────────────────────────────────────── */

export function LoaderFace({ pct }: { pct: number }) {
  const t = useT();
  return (
    <div className='se-face'>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src='/logos/logo-white.svg' alt='90th' className='se-logo' />
      <div className='se-meter' role='progressbar' aria-label={t.common.loading} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <span className='se-meter-fill' style={{ width: `${pct}%` }} />
      </div>
      <span className='se-pct'>{String(pct).padStart(3, '0')}%</span>

      <style>{`
        .se-face {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 24px;
          pointer-events: none;
        }
        .se-logo { width: 132px; height: auto; display: block; }
        .se-meter {
          width: 180px;
          height: 4px;
          background: rgba(233,230,212,0.16);
          overflow: hidden;
        }
        .se-meter-fill {
          display: block;
          height: 100%;
          background: var(--candy-apple);
          transition: width 220ms linear;
        }
        .se-pct {
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 11px;
          letter-spacing: 0.16em;
          color: var(--old-white);
        }
        /* Pixel plate from the brand artwork. Using it as a mask lets the
           plate inherit the curtain's live backdrop colour instead of the
           fixed fill embedded in the SVG. Its transparent side margins may
           overflow on mobile; the visible centre still fits the viewport. */
        .se-face::before {
          content: '';
          position: absolute;
          left: 50%;
          top: 50%;
          width: min(740px, 180vw);
          aspect-ratio: 740 / 196;
          transform: translate(-50%, -50%);
          background: var(--sc-backdrop);
          -webkit-mask: url('/Fondo-loader.svg') center / contain no-repeat;
          mask: url('/Fondo-loader.svg') center / contain no-repeat;
        }
        .se-logo, .se-meter, .se-pct { position: relative; }
        @media (max-width: 760px) {
          .se-logo { width: 96px; }
          .se-meter { width: 140px; }
        }
      `}</style>
    </div>
  );
}

/* ── entry + transitions ────────────────────────────────────────── */

/* Read once and cache: the snapshot has to stay stable for the session even
   after the loader writes the flag, or the curtain would flip mid-exit. */
let firstVisitSnapshot: boolean | null = null;
function readFirstVisit() {
  if (firstVisitSnapshot === null) {
    try {
      firstVisitSnapshot = !window.localStorage.getItem(VISITED_KEY);
    } catch {
      /* storage blocked — treat as a return visit, never trap the page */
      firstVisitSnapshot = false;
    }
  }
  return firstVisitSnapshot;
}
/* nothing here ever changes during a session */
const subscribeNever = () => () => {};
const onServer = () => false;

export function SiteEntry() {
  const router = useRouter();
  const pathname = usePathname();
  const { width, height } = useViewport();

  /* false through SSR and hydration, true afterwards — no effect, so no
     cascading render, and the server markup always matches */
  const hydrated = useSyncExternalStore(subscribeNever, () => true, onServer);
  /* the home has its own entrance (EntryLoader), so it never gets the curtain */
  const firstVisit = useSyncExternalStore(subscribeNever, readFirstVisit, onServer) && pathname !== '/';

  /* Mount off-screen. On a first visit the next animation frame starts the
     entrance, giving CSS a real starting value instead of a static, already
     covered curtain. The SSR boot cover remains underneath until hand-off. */
  const [phase, setPhase] = useState<CurtainState | null>(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const state: CurtainState = phase ?? 'out';

  const pendingPath = useRef<string | null>(null);
  const bootSent = useRef(false);
  const navigationId = useRef(0);
  const timers = useRef<number[]>([]);

  const after = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
    },
    [],
  );

  useEffect(() => {
    if (!hydrated || !firstVisit || phase !== null) return;
    const frame = requestAnimationFrame(() => setPhase('covering'));
    return () => cancelAnimationFrame(frame);
  }, [firstVisit, hydrated, phase]);

  /* Retain the handover for route components that mount later. The next
     frame also lets event-only consumers attach their initial listeners. */
  const sendBootDone = useCallback(() => {
    if (bootSent.current) return;
    bootSent.current = true;
    requestAnimationFrame(markBootReady);
  }, []);

  /* Returning visitor: there is no loader, so uncover and hand over at once.
     (The inline marker in layout.tsx already kept the cover from painting,
     this is the belt to that pair of braces.) */
  useEffect(() => {
    if (!hydrated || firstVisit) return;
    hideCover();
    sendBootDone();
  }, [hydrated, firstVisit, sendBootDone]);

  /* Loader hand-off — fired from the progress timer, never from an effect
     body, so the rods start leaving without a cascading render. */
  const handOff = useCallback(() => {
    try {
      window.localStorage.setItem(VISITED_KEY, '1');
    } catch {
      /* nothing to do — they just see it again next time */
    }
    hideCover();
    sendBootDone();
    setInitialLoadComplete(true);
    setPhase('leaving');
    after(CURTAIN_PHASE_MS, () => setPhase('out'));
  }, [after, sendBootDone]);

  const pct = useLoadProgress(hydrated && firstVisit, handOff);

  /* ── internal links drop the curtain ── */
  useEffect(() => {
    if (!hydrated) return;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || link.target === '_blank' || link.hasAttribute('download')) return;
      /* same-document anchors and external hosts navigate normally */
      if (!href.startsWith('/') || href.startsWith('//')) return;
      const url = new URL(href, window.location.origin);
      if (url.pathname === window.location.pathname) return;

      e.preventDefault();
      if (pendingPath.current) return;
      pendingPath.current = url.pathname + url.search + url.hash;
      navigationId.current += 1;
      setPhase('covering');
      after(CURTAIN_PHASE_MS, () => {
        setPhase('covered');
        if (pendingPath.current) router.push(pendingPath.current);
      });
    };

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [hydrated, router, after]);

  /* ── the new route committed: pathname changing IS the signal ── */
  useEffect(() => {
    if (!pendingPath.current) return;
    const destination = new URL(pendingPath.current, window.location.origin);
    // Cached route navigation can append the fragment twice in this Next
    // version. Keep the requested fragment before HomeShell positions Lenis.
    if (destination.pathname === pathname && window.location.hash !== destination.hash) {
      const current = new URL(window.location.href);
      current.hash = destination.hash;
      window.history.replaceState(null, '', current);
    }
    const currentNavigation = navigationId.current;
    pendingPath.current = null;
    void waitForDestinationAssets().then(() => {
      if (navigationId.current !== currentNavigation) return;
      setPhase('leaving');
      after(CURTAIN_PHASE_MS, () => setPhase('out'));
    });
  }, [pathname, after]);

  /* Fail-safe: a curtain that never lifts is the worst outcome here, so it
     can never stay down longer than two phases plus the hold. */
  useEffect(() => {
    if (state !== 'covering' && state !== 'covered') return;
    if (firstVisit && !initialLoadComplete) return; /* the loader owns this */
    const bail = window.setTimeout(() => {
      setPhase('leaving');
      window.setTimeout(() => setPhase('out'), CURTAIN_PHASE_MS);
    }, CURTAIN_PHASE_MS * 2 + 4500);
    return () => window.clearTimeout(bail);
  }, [state, firstVisit, initialLoadComplete]);

  if (!hydrated) return null;

  return createPortal(
    <StapleCurtain
      state={state}
      height={height}
      width={width}
      backdrop='var(--synthetic-night, #1F1F1B)'
      figure={MANUAL_STIPPLE_FIGURE}
      choreography='rise'
    >
      {firstVisit && !initialLoadComplete && state !== 'out' && <LoaderFace pct={pct} />}
    </StapleCurtain>,
    document.body,
  );
}
