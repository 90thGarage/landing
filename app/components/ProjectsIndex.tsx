'use client';

/* /proyectos — the full project index.
   Shell is the home's (PixelGridBg + LeftRail + the 1136px zoom canvas +
   the CTA/LandingFooter stack) so the page reads as the same site.
   Content is Figma "Section" 4450:10284 — a technical strip, a 64px
   statement, and 146px project rows with a cursor-following preview reel. */

import { ReactLenis, useLenis } from 'lenis/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PixelGridBg } from './Chrome';
import { CookieBanner } from './CookieBanner';
import { LeftRail } from './HeroChrome';
import { MobileNavBar } from './MobileNavBar';
import { useLang, useT } from './i18n';
import { projectTag } from './translations';
import { CTASection, LandingFooter } from './Main';
import { SessionStatusDot } from './PixelGlyph';
import { StatusClock } from './StatusClock';
import {
  PROJECTS,
  projectPath,
  type Project,
  type ProjectMedia,
} from './projects';
import { ScrollFX } from './ScrollFX';
import { useBeeper, type Beep } from './sound';

/* Comp design width — the same single source of truth Main feeds --comp-zoom.
   The canvas is FLUID, not fixed at this number: it always renders exactly the
   viewport width, and past this width the zoom is held back so wide screens
   gain room instead of scaling everything up. Size sections in % of the
   canvas, never in a hard-coded design width. */
const COMP_WIDTH = 1136;
/* #m-shell spans the whole visible canvas (same as Main), so the right gap is
   just the comp's 12px edge gutter — matching .landing-footer's padding. */

/* Figma "Image Container" 4450:9825 — 258 box, 8px inset, 242 image. */
const PREVIEW_SIZE = 258;
const PREVIEW_INSET = 8;
const PREVIEW_MEDIA = PREVIEW_SIZE - PREVIEW_INSET * 2;

/* Figma row 4450:9814 draws these at 146, but the frame is a window onto the
   rows and 146 + the gap does not cover it: THREE projects end up behind the
   glass at once, and three slivers read as noise rather than as one project
   handing over to the next. A row plus its gap covering the media area is
   exactly the condition for "never more than two", which is the reference's
   half-and-half. Mirrored in .pj-row's min-height; the frame's track is
   derived from it too (see .pj-preview-track). */
const ROW_GAP = 8;
const ROW_HEIGHT = PREVIEW_MEDIA - ROW_GAP;
/* Where the frame parks, as a fraction of the screen height — the knob for
   the whole composition. The list's top gap is derived from it (.pj-list) so
   that the FIRST ROW'S TOP EDGE lands on this same line: the frame then opens
   half silhouette, half first project, and fills from the bottom as you
   scroll, which is the reference's resting state. Move this and the gap above
   the rows follows; the track math below does not depend on it. */
const FRAME_ANCHOR = 0.5;
/* Everything .pj-page stacks above the list — page padding, technical strip,
   statement block. Only used to convert the anchor into the list's top gap. */
const HEAD_BLOCK = 169;
/* The comp's gap (Figma 4450:9813). Acts as the floor: on a screen too short
   for the anchor rule the layout falls back to the comp rather than to a
   collapsed or negative margin. */
const LIST_GAP_MIN = 175;
/* How long each still holds before the reel advances. Videos instead advance
   when they end, so a clip always plays through. */
const REEL_MS = 1100;

/* ── glyphs ────────────────────────────────────────────────────── */

/* Figma "arrow-outward" — pixel-staircase diagonal (same union as Main's). */
function ArrowOutward({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 14 14'
      shapeRendering='crispEdges'
      aria-hidden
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

/* Figma "Add Button" 4450:9811 — 8x8 plus in a 12 box. */
function PlusGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox='0 0 12 12' aria-hidden style={{ display: 'block' }}>
      <rect x='5.5' y='2' width='1' height='8' fill='currentColor' />
      <rect x='2' y='5.5' width='8' height='1' fill='currentColor' />
    </svg>
  );
}

/* ── header (Figma 4450:10282) ──────────────────────────────────── */

function ProjectsHeader() {
  const t = useT();
  return (
    <header className='pj-head' data-reveal>
      {/* technical strip — four 268px columns on a steel hairline box */}
      <div className='pj-strip'>
        <div className='pj-strip-cell'>
          <span className='pj-strip-strong'>{t.main.worksPage.breadcrumb}</span>
          <span className='pj-strip-cmd'>{t.main.worksPage.command}</span>
        </div>
        <div className='pj-strip-cell pj-strip-center'>
          <span>{t.hero.since}</span>
        </div>
        <div className='pj-strip-cell pj-strip-center'>
          <StatusClock location='studio' />
        </div>
        <div className='pj-strip-cell pj-strip-end'>
          <span className='pj-strip-live'>
            <SessionStatusDot size={8} />
          </span>
          <StatusClock location='visitor' />
        </div>
      </div>

      <div className='pj-head-main'>
        <h1 className='pj-head-title'>
          {t.main.worksPage.title1}
          <br />
          {t.main.worksPage.title2}
        </h1>
        <div className='pj-head-note'>
          <PlusGlyph />
          <p>{t.main.worksPage.note}</p>
        </div>
      </div>
    </header>
  );
}

/* ── the pinned frame (Figma "Image Container" 4450:9825) ────── */

/* One project's reel. EVERY project keeps a layer mounted inside the frame,
   all four stacked: the stills are already decoded when a row arrives, and
   what makes one visible is not opacity but the clip sync() writes — each
   layer is cut down to ITS OWN ROW. So the media is only ever painted where
   a row actually crosses the frame, two rows can share the frame mid-handoff
   (each showing its half), and everywhere else the frame is just its
   silhouette. Only the active layer advances; the rest hold frame one. */
function PreviewReel({
  media,
  active,
  layerRef,
  onIndex,
}: {
  media: ProjectMedia[];
  active: boolean;
  layerRef: (el: HTMLDivElement | null) => void;
  /* the frame draws the ticks (they sit above the grain, the media doesn't),
     so the active layer has to report where its reel is */
  onIndex: (i: number) => void;
}) {
  const [i, setI] = useState(0);
  const item = media[Math.min(i, media.length - 1)];
  const videoRef = useRef<HTMLVideoElement | null>(null);

  /* Stills advance on a timer; a clip advances when it ends (see onEnded),
     so the timer must not fight it. An inactive layer runs neither. */
  useEffect(() => {
    if (!active || media.length < 2 || item.type === 'video') return;
    const id = window.setTimeout(
      () => setI((n) => (n + 1) % media.length),
      REEL_MS,
    );
    return () => window.clearTimeout(id);
  }, [active, i, item.type, media.length]);

  /* Hidden layers must not keep decoding video frames behind the active one. */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active) void v.play().catch(() => {});
    else v.pause();
  }, [active, item.src]);

  useEffect(() => {
    if (active) onIndex(i);
  }, [active, i, onIndex]);

  const next = useCallback(
    () => setI((n) => (n + 1) % media.length),
    [media.length],
  );

  return (
    <div
      className='pj-preview-layer'
      ref={layerRef}
      data-on={active ? '' : undefined}
    >
      {item.type === 'video' ? (
        <video
          key={item.src}
          ref={videoRef}
          className='pj-preview-media'
          src={item.src}
          poster={item.poster}
          muted
          playsInline
          preload='metadata'
          onEnded={next}
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img key={item.src} className='pj-preview-media' src={item.src} alt='' />
      )}
    </div>
  );
}

/* ── project row (Figma 4450:9814) ───────────────────── */

function ProjectRow({
  project,
  active,
  rowRef,
  beep,
}: {
  project: Project;
  /* this row owns the frame right now — mirrors the frame's content back
     onto the list so it is obvious WHICH project you are looking at */
  active: boolean;
  rowRef: (el: HTMLElement | null) => void;
  beep: Beep;
}) {
  const t = useT();
  const description = t.main.worksPage.items[project.slug] ?? '';
  const { lang } = useLang();

  return (
    <a
      className='pj-row'
      ref={rowRef as never}
      data-active={active ? '' : undefined}
      href={projectPath(project)}
      aria-label={`${project.name} — ${t.main.worksPage.openCase}`}
      onMouseEnter={() => beep('hover')}
      onClick={() => beep('click')}
    >
      <div className='pj-row-info'>
        <h2 className='pj-row-name'>{project.name}</h2>
        <div className='pj-row-tags'>
          {project.tags.map((tag) => (
            <span key={tag} className='pj-row-tag'>
              {projectTag(tag, lang)}
            </span>
          ))}
        </div>
      </div>

      <div className='pj-row-actions'>
        <div className='pj-row-desc'>
          <span className='pj-row-desc-dot'>
            <SessionStatusDot size={12} />
          </span>
          <p>
            {description}
          </p>
        </div>
        <span className='pj-row-btn' aria-hidden>
          <ArrowOutward size={24} />
        </span>
      </div>
    </a>
  );
}

/* ── the list + the frame the scroll drives ──────────────── */

function ProjectsList({ beep }: { beep: Beep }) {
  /* the project the frame is showing — chosen by SCROLL, never by the
     pointer: hovering a row does not steal the frame from the one you are
     reading, and the reel keeps running while the mouse sits still. */
  const [active, setActive] = useState(0);
  const [reelIndex, setReelIndex] = useState(0);
  const rowsRef = useRef<(HTMLElement | null)[]>([]);
  const layersRef = useRef<(HTMLDivElement | null)[]>([]);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const texRef = useRef<HTMLSpanElement | null>(null);

  /* Both answers are pure functions of the scroll position, so one pass per
     frame covers them. Lenis drives the page, so hang off its tick rather
     than a scroll listener that would lag the smoothed position. */
  const sync = useCallback(() => {
    const el = previewRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mid = r.top + r.height / 2;

    /* The frame is pinned to the middle of the screen, so the project it
       shows is simply the row nearest that line. Nearest — not "the row
       crossing it" — so the 8px gaps between rows resolve to whichever side
       you are closer to instead of blanking the frame. */
    let best = 0;
    let bestD = Infinity;
    const scale = r.width / el.offsetWidth || 1;

    rowsRef.current.forEach((row, i) => {
      if (!row) return;
      const b = row.getBoundingClientRect();
      const d = Math.abs(b.top + b.height / 2 - mid);
      if (d < bestD) {
        bestD = d;
        best = i;
      }

      /* Cut this project's media down to its own row. The frame is a WINDOW
         cut into the list, not a card carrying a picture: the media exists
         only where its row is behind the glass, and past the row's edge the
         frame keeps its outline and shows the page through. Overshooting
         insets simply clip the layer away entirely, which is what a row
         nowhere near the frame should look like. */
      const layer = layersRef.current[i];
      if (!layer) return;
      const l = layer.getBoundingClientRect();
      const top = Math.max(0, b.top - l.top) / scale;
      const bottom = Math.max(0, l.bottom - b.bottom) / scale;
      layer.style.clipPath = `inset(${top}px 0 ${bottom}px 0)`;
    });
    setActive(best);

    /* The frame reads as a window cut into the page rather than a card
       resting on it: the shell's grain lays OVER the media and has to stay
       anchored to the page while the frame travels. The frame is sticky, so
       its offset inside the page changes as it pins and releases — cancel
       that offset here. Rects are post-zoom CSS px while the values we write
       are pre-zoom, hence `scale` above. */
    const tex = texRef.current;
    const shell = document.getElementById('m-shell');
    if (tex && shell) {
      const s = shell.getBoundingClientRect();
      tex.style.backgroundPosition = `${-(r.left - s.left) / scale}px ${
        -(r.top - s.top) / scale
      }px`;
    }
  }, []);

  useLenis(sync);

  /* Lenis only emits for the scrolling IT drives. Anything that moves the
     page natively — an anchor jump, the keyboard, the browser restoring a
     position — would otherwise leave the frame showing the wrong project, so
     back it with the native event too, plus a seed for the first frame and a
     resize pass for when the rows move under a frame that has not scrolled. */
  useEffect(() => {
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [sync]);

  const activeMedia = PROJECTS[active].media;

  return (
    <div className='pj-list' data-reveal>
      {/* The track spans the list and BOUNDS the sticky frame: the frame rides
          the list in, pins to the middle of the screen for the list's whole
          scroll range, then rides it out. */}
      <div className='pj-preview-track' aria-hidden>
        <div className='pj-preview' ref={previewRef}>
          {PROJECTS.map((p, i) => (
            <PreviewReel
              key={p.slug}
              media={p.media}
              active={i === active}
              layerRef={(el) => {
                layersRef.current[i] = el;
              }}
              onIndex={setReelIndex}
            />
          ))}
          {/* frame chrome — drawn once, never swaps with the media */}
          <span className='pj-preview-tex' ref={texRef} />
          {activeMedia.length > 1 && (
            <div className='pj-preview-ticks'>
              {activeMedia.map((m, n) => (
                <span key={m.src} data-on={n === reelIndex ? '' : undefined} />
              ))}
            </div>
          )}
        </div>
      </div>

      {PROJECTS.map((p, i) => (
        <ProjectRow
          key={p.slug}
          project={p}
          beep={beep}
          active={i === active}
          rowRef={(el) => {
            rowsRef.current[i] = el;
          }}
        />
      ))}
    </div>
  );
}

/* ── page ──────────────────────────────────────────────────────── */

function ProjectsIndexInner() {
  const beep = useBeeper(true);
  const lenis = useLenis();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true });

    /* b90:boot-done used to be emitted here because this route had no boot
       sequence of its own. <SiteEntry> in the layout now owns that signal for
       every route, so emitting it again would just be a second dispatch. */
  }, [lenis]);

  return (
    <div id='site-canvas'>
      <PixelGridBg />
      <LeftRail beep={beep} />

      <main id='m-shell' data-screen-label='Our work' style={{ position: 'relative', zIndex: 2 }}>
        <section className='pj-page' id='top'>
          <ProjectsHeader />
          <ProjectsList beep={beep} />
        </section>

        <div className='m-cta-footer-stack'>
          <CTASection />
          <LandingFooter />
        </div>
      </main>

      {/* same fixed bottom bar the rest of the site mounts */}
      <MobileNavBar beep={beep} />

      <ScrollFX />

      <style>{`
        /* ── shared home canvas (mirrors MainInner) ──────────────── */
        /* Same scale law as Main: up to ${COMP_WIDTH}px the
           comp fills the width exactly, past it the zoom is held back to half
           the rate so the layout gains ROOM instead of just getting bigger.
           The canvas must therefore always be viewport/zoom wide, and the
           shell 100% of it — a fixed 1200 here would overflow the canvas and
           blow the shared CTA/footer past the right edge. */
        :root {
          --comp-zoom: min(
            calc(100vw / ${COMP_WIDTH}px),
            calc(0.5 + 50vw / ${COMP_WIDTH}px)
          );
        }
        #site-canvas {
          width: calc(100vw / var(--comp-zoom));
          zoom: var(--comp-zoom);
          position: relative;
        }
        #m-shell {
          width: 100%;
          background-image: url(/hero/texture.webp);
          background-size: 100% auto;
          background-repeat: repeat-y;
          background-position: top center;
        }
        .m-cta-footer-stack { position: relative; margin-top: 160px; }
        .m-cta-footer-stack .m-cta { position: sticky; top: var(--dock-top); z-index: 1; }
        .m-cta-footer-stack .landing-footer { position: relative; z-index: 2; }
        html:not(.lenis) { scroll-behavior: smooth; }
        html, body { overflow-x: clip; }
        @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }

        /* ── page frame — 64 on the rail side, 12 at the right edge ── */
        /* The bottom pad is the room the frame's lower half needs to hang past
           the last row (see .pj-preview-track) without landing on the CTA.
           Padding, not a margin: a margin here would collapse into the CTA
           stack's own and buy nothing. */
        .pj-page {
          padding: 16px var(--page-right) ${PREVIEW_SIZE / 2}px var(--page-left);
        }

        /* ── technical strip (Figma 4450:10262) ──────────────────── */
        .pj-strip {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          height: 24px;
          border: 1px solid var(--steel);
          font-family: var(--font-mono);
          font-weight: 600;
          font-size: 8px;
          line-height: 6.4px;
          letter-spacing: -0.06em;
          text-transform: uppercase;
          color: rgba(233,230,212,0.48);
        }
        .pj-strip-cell {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 8px;
          overflow: hidden;
          white-space: nowrap;
        }
        .pj-strip-center { justify-content: center; }
        .pj-strip-end { justify-content: flex-end; }
        .pj-strip-strong { color: rgba(233,230,212,0.88); }
        .pj-strip-live {
          display: flex;
          flex: none;
          color: var(--candy-apple);
          animation: m-pulse 2s ease-in-out infinite;
        }
        @keyframes m-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.85); }
        }

        /* ── statement + note (Figma 4450:9807) ──────────────────── */
        .pj-head-main {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 48px;
          margin-top: 27px;
        }
        .pj-head-title {
          margin: 0;
          max-width: 720px;
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 64px;
          line-height: 0.8;
          letter-spacing: -0.06em;
          text-transform: uppercase;
          color: rgba(233,230,212,0.88);
        }
        .pj-head-note {
          width: 274px;
          flex: none;
          color: rgba(233,230,212,0.88);
        }
        .pj-head-note p {
          margin: 16px 0 0;
          font-family: var(--font-mono);
          font-weight: 400;
          font-size: 12px;
          line-height: 14.4px;
        }

        /* ── rows (Figma 4450:9813) ──────────────────────────────── */
        .pj-list {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: ${ROW_GAP}px;
          /* Put the first row's top edge on the frame's centre line — see
             FRAME_ANCHOR. This is also what buys the rows their distance from
             the statement above them. */
          margin-top: max(
            ${LIST_GAP_MIN}px,
            calc(${FRAME_ANCHOR * 100}svh / var(--comp-zoom, 1) - ${HEAD_BLOCK}px)
          );
        }
        .pj-row {
          position: relative;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          min-height: ${ROW_HEIGHT}px;
          padding: 64px 16px 15px;
          background: var(--tag-bg);
          text-decoration: none;
          color: inherit;
          transition: background 200ms ease-out;
        }
        .pj-row:hover,
        .pj-row[data-active] { background: #3a3833; }
        /* The row's fill would otherwise hide the shell's grain. Re-lay the
           same texture over the row — content included — so the band reads as
           part of the page surface instead of a panel sitting on top of it.
           Same tile as #m-shell (100% of its box = the canvas width), so the
           grain stays at the page's scale as the canvas grows. */
        .pj-row::after {
          content: '';
          position: absolute;
          inset: 0;
          pointer-events: none;
          background-image: url(/hero/texture.webp);
          background-size: calc(100vw / var(--comp-zoom, 1)) auto;
          background-repeat: repeat;
          /* align the tile with the page column so the horizontal phase
             matches the grain either side of the row */
          background-position: calc(-1 * var(--page-left)) 0;
        }
        .pj-row-info { width: 365px; flex: none; }
        .pj-row-name {
          margin: 0;
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 32px;
          line-height: 0.8;
          letter-spacing: -0.04em;
          text-transform: uppercase;
          color: rgba(233,230,212,0.88);
        }
        .pj-row-tags { display: flex; gap: 4px; margin-top: 24px; }
        .pj-row-tag {
          display: inline-flex;
          align-items: center;
          height: 16px;
          padding: 0 8px;
          background: #181818;
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 8px;
          line-height: 8px;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: rgba(233,230,212,0.88);
        }
        .pj-row-actions {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          width: 325px;
          flex: none;
        }
        .pj-row-desc { display: flex; gap: 12px; width: 182px; flex: none; }
        .pj-row-desc-dot { color: rgba(233,230,212,0.88); padding-top: 1px; }
        .pj-row-desc p {
          margin: 0;
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 12px;
          line-height: 14.4px;
          text-transform: uppercase;
          color: rgba(233,230,212,0.88);
        }
        .pj-row-soon {
          display: block;
          margin-top: 6px;
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 10px;
          line-height: 10px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(233,230,212,0.48);
        }
        .pj-row-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          flex: none;
          background: var(--synthetic-night);
          color: var(--old-white);
          transition: background 200ms ease-out, color 200ms ease-out;
        }
        /* hover: sólo invierte el botón — el comp no tiene acento de color */
        .pj-row:hover .pj-row-btn {
          background: var(--old-white);
          color: var(--synthetic-night);
        }
        /* rows without a live URL: no open affordance, dimmed arrow */
        div.pj-row .pj-row-btn { opacity: 0.32; }
        div.pj-row:hover .pj-row-btn {
          background: var(--synthetic-night);
          color: var(--old-white);
        }

        /* ── the pinned frame (Figma 4450:9825) ─────────────────── */
        /* Track = the list's own box, so it is what BOUNDS the sticky frame.
           Out of flow (the rows own the layout) and inert to the pointer —
           the frame is scroll-driven, it must never eat a hover or a click. */
        .pj-preview-track {
          position: absolute;
          left: 0;
          right: 0;
          /* Run the track a whole anchor's worth ABOVE the list. The frame is
             then already parked on its line at scroll 0 instead of riding the
             first row down to it — nobody should have to scroll to put the
             frame in position, it is where the section opens. */
          top: calc(-1 * ${FRAME_ANCHOR * 100}svh / var(--comp-zoom, 1));
          /* Run it half a frame PAST the list so the section closes the way it
             opened: the frame holds until the last row's BOTTOM edge reaches
             the line, and its lower half hangs off the end of the list showing
             nothing — the same half-and-half, played backwards. Stopping at
             the list let go while the last project still filled the frame,
             which ended the sequence on a cut instead of on the wipe. */
          bottom: calc(-1 * ${PREVIEW_SIZE / 2}px);
          display: flex;
          justify-content: center;
          align-items: flex-start;
          pointer-events: none;
          z-index: 3;
        }
        .pj-preview {
          position: sticky;
          /* pinned to the MIDDLE OF THE SCREEN. svh is viewport px and this
             subtree is zoom-scaled, so divide by the zoom to land in design
             px (same conversion Main uses for its screen-height frames). */
          top: calc(${FRAME_ANCHOR * 100}svh / var(--comp-zoom, 1) - ${
            PREVIEW_SIZE / 2
          }px);
          width: ${PREVIEW_SIZE}px;
          height: ${PREVIEW_SIZE}px;
          flex: none;
          padding: ${PREVIEW_INSET}px;
          /* the silhouette: outline, glass and grain stay whole for the full
             square even where no row is behind it and no media is drawn */
          border: 1px solid var(--steel);
          background: rgba(31,31,27,0.72);
          backdrop-filter: blur(2px);
        }
        /* Every project keeps a layer. What reveals one is not opacity but the
           clip sync() writes each frame — the layer is cut to its own row, so
           the media appears only where that row is behind the glass. Start
           fully clipped: sync() has not run for the first paint yet, and four
           uncut layers would flash stacked. */
        .pj-preview-layer {
          position: absolute;
          inset: ${PREVIEW_INSET}px;
          clip-path: inset(50% 0);
        }
        .pj-preview-media {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          animation: pj-media-in 260ms ease-out both;
        }
        @keyframes pj-media-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .pj-preview-tex {
          position: absolute;
          inset: 8px;
          pointer-events: none;
          /* same tile width as #m-shell's texture (100% of its box = the
             canvas width), so the grain reads at exactly the page's scale */
          background-image: url(/hero/texture.webp);
          background-size: calc(100vw / var(--comp-zoom, 1)) auto;
          background-repeat: repeat;
          z-index: 1;
        }
        .pj-preview-ticks {
          position: absolute;
          left: 8px;
          bottom: 8px;
          display: flex;
          gap: 4px;
          z-index: 2;
        }
        .pj-preview-ticks span {
          width: 12px;
          height: 2px;
          background: rgba(233,230,212,0.32);
          transition: background 200ms ease-out;
        }
        .pj-preview-ticks span[data-on] { background: var(--old-white); }

        /* ── mobile (< 761px): zoom off, native reflow ───────────── */
        @media (max-width: 760px) {
          #site-canvas { width: auto !important; zoom: 1 !important; }
          :root { --comp-zoom: 1; }
          #m-shell { width: auto !important; }
          .hc-rail { display: none !important; }

          .pj-page { padding: 24px 16px 0; }
          /* only the breadcrumb survives — the rest has no room (same call
             the home's hero meta row makes) */
          .pj-strip { grid-template-columns: 1fr; height: auto; padding: 6px 0; }
          .pj-strip-cell:not(:first-child) { display: none; }
          .pj-strip-cmd { display: none; }
          .pj-head-main { flex-direction: column; align-items: flex-start; gap: 32px; margin-top: 32px; }
          .pj-head-title { font-size: clamp(36px, 11vw, 64px); }
          .pj-head-note { width: 100%; }

          .pj-list { margin-top: 64px; }
          .pj-row {
            flex-direction: column;
            align-items: stretch;
            gap: 24px;
            min-height: 0;
            padding: 24px 16px;
          }
          .pj-row-info, .pj-row-actions { width: 100%; }
          .pj-row-actions { align-items: flex-end; }
          .pj-row-desc { width: auto; flex: 1; }
          .pj-row-desc p { line-height: 16px; }
          /* the frame would cover the stacked rows — the rows are the
             whole layout at this width */
          .pj-preview-track { display: none; }
          .m-cta-footer-stack { margin-top: 72px; }
        }
      `}</style>
    </div>
  );
}

export function ProjectsIndex() {
  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: true }}>
        <ProjectsIndexInner />
        {/* Outside the zoom-scaled canvas — same reason as Main. */}
        <CookieBanner />
    </ReactLenis>
  );
}
