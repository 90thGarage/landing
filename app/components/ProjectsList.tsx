'use client';

/* The project list with its scroll-driven preview frame. Shared by /proyectos
   and the home's Work section, so the two can never drift apart.
   Needs only the language provider; Lenis and the page's --comp-zoom are used
   when present and fall back to the native scroll and a zoom of 1 when not. */

import { useLenis } from 'lenis/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from './i18n';
import { dictionaries, projectTag, type Lang } from './translations';
import { ArrowOutward } from './ArrowOutward';
import { DitherTv } from './DitherTv';
import { SessionStatusDot } from './PixelGlyph';
import {
  PROJECTS,
  type Project,
  type ProjectMedia,
} from './projects';
import type { Beep } from './sound';

/* Figma "Image Container" 4450:9825 — 258 box, 8px inset, 242 image. */
export const PREVIEW_SIZE = 258;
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
export const FRAME_ANCHOR = 0.5;
/* How long each still holds before the reel advances. Videos instead advance
   when they end, so a clip always plays through. */
const REEL_MS = 1100;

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
  lang,
}: {
  project: Project;
  lang: Lang;
  /* this row owns the frame right now — mirrors the frame's content back
     onto the list so it is obvious WHICH project you are looking at */
  active: boolean;
  rowRef: (el: HTMLElement | null) => void;
  beep: Beep;
}) {
  const t = dictionaries[lang];
  const description = t.main.worksPage.items[project.slug] ?? '';

  /* a row goes to the project's own site, in a new tab. One without a public
     URL yet is a plain block: no link, and its arrow is dimmed (see CSS). */
  const content = (
    <>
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
    </>
  );
  if (!project.href) {
    return (
      <div className='pj-row' ref={rowRef as never} data-active={active ? '' : undefined}>
        {content}
      </div>
    );
  }
  return (
    <a
      className='pj-row'
      ref={rowRef as never}
      data-active={active ? '' : undefined}
      href={project.href}
      target='_blank'
      rel='noopener noreferrer'
      aria-label={`${project.name} — ${t.main.worksPage.openCase}`}
      onMouseEnter={() => beep('hover')}
      onClick={() => beep('click')}
    >
      {content}
    </a>
  );
}

/* ── the list + the frame the scroll drives ──────────────── */

/* the still each project shows on the TV */
const TV_SRCS = PROJECTS.map((p) => {
  const still = p.media.find((m) => m.type === 'image');
  return still ? still.src : '';
});

export function ProjectsList({
  beep,
  texture = true,
  lang: forcedLang,
}: {
  beep: Beep;
  /* pin the copy to one language; by default it follows the site's selector */
  lang?: Lang;
  /* the grain PNG laid over rows and frame; off where a live background
     (the home's dither field) already provides the texture. Off also swaps the
     preview frame for the dithered TV with the project on its screen. */
  texture?: boolean;
}) {
  /* the project the frame is showing — chosen by SCROLL, never by the
     pointer: hovering a row does not steal the frame from the one you are
     reading, and the reel keeps running while the mouse sits still. */
  const siteLang = useLang().lang;
  const lang = forcedLang ?? siteLang;
  const [active, setActive] = useState(0);
  const [reelIndex, setReelIndex] = useState(0);
  const rowsRef = useRef<(HTMLElement | null)[]>([]);
  const layersRef = useRef<(HTMLDivElement | null)[]>([]);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const texRef = useRef<HTMLSpanElement | null>(null);
  /* each row's top and bottom edge in px from the frame's centre, for the TV */
  const edgesRef = useRef<number[][]>([]);
  /* how far the TV has powered on, 0..1 */
  const powerRef = useRef(0);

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
    const vh = window.innerHeight;

    let best = 0;
    let bestD = Infinity;
    const scale = r.width / el.offsetWidth || 1;

    rowsRef.current.forEach((row, i) => {
      if (!row) return;
      const b = row.getBoundingClientRect();
      edgesRef.current[i] = [b.top - mid, b.bottom - mid];
      /* The TV powers on once the frame is pinned. The frame rides the list in
         with the first row a constant distance below its centre (the anchor
         minus half the frame); from the moment it pins, the row closes that
         distance as you scroll. Power is how much of it is gone: 0 at the pin,
         1 when the first row reaches the centre and its picture starts to show. */
      if (i === 0) {
        const pinGap = FRAME_ANCHOR * vh - (PREVIEW_SIZE / 2) * scale;
        powerRef.current = Math.min(Math.max(1 - (b.top - mid) / pinGap, 0), 1);
      }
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
    <div className='pj-list' data-reveal data-texture={texture ? undefined : 'off'}>
      {/* The track spans the list and BOUNDS the sticky frame: the frame rides
          the list in, pins to the middle of the screen for the list's whole
          scroll range, then rides it out. */}
      <div className='pj-preview-track' aria-hidden>
        <div className='pj-preview' ref={previewRef}>
          {texture ? (
            <>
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
            </>
          ) : (
            <DitherTv
              className='pj-tv'
              srcs={TV_SRCS}
              edges={edgesRef}
              power={powerRef}
              screenClickable={Boolean(PROJECTS[active].href)}
              onScreenClick={() => {
                const href = PROJECTS[active].href;
                if (href) window.open(href, '_blank', 'noopener,noreferrer');
              }}
            />
          )}
        </div>
      </div>

      <style>{LIST_CSS}</style>

      {PROJECTS.map((p, i) => (
        <ProjectRow
          key={p.slug}
          project={p}
          beep={beep}
          lang={lang}
          active={i === active}
          rowRef={(el) => {
            rowsRef.current[i] = el;
          }}
        />
      ))}
    </div>
  );
}

const LIST_CSS = `
        /* the frame is position: sticky, which overflow-x: hidden on html/body (the
           global default) would break by making body the scroller; clip does not */
        html, body { overflow-x: clip; }

        /* ── rows (Figma 4450:9813) ──────────────────────────────── */
        .pj-list {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: ${ROW_GAP}px;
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
        .pj-row[data-active] { background: color-mix(in srgb, var(--old-white) 18%, var(--tag-bg)); }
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
          background-position: calc(-1 * var(--page-left, 0px)) 0;
        }
        /* over a live background the rows are a 40% veil, not a solid panel */
        .pj-list[data-texture='off'] .pj-row {
          background: color-mix(in srgb, var(--tag-bg) 40%, transparent);
        }
        .pj-list[data-texture='off'] .pj-row:hover,
        .pj-list[data-texture='off'] .pj-row[data-active] {
          background: color-mix(in srgb, var(--tag-bg) 56%, transparent);
        }
        /* TV mode: the frame is only the anchor the scroll pins; the television
           is bigger than it and floats centred on it */
        .pj-list[data-texture='off'] .pj-preview {
          background: transparent;
          backdrop-filter: none;
          border: 0;
        }
        /* the pointer is over the TV's screen (DitherTv sets this on <html>) */
        html.tv-hover, html.tv-hover * { cursor: pointer !important; }
        .pj-tv {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 520px;
          height: 480px;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }
        .pj-list[data-texture='off'] .pj-row::after,
        .pj-list[data-texture='off'] .pj-preview-tex { display: none; }
        .pj-row-info { width: 365px; flex: none; }
        .pj-row-name {
          margin: 0;
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 32px;
          line-height: 0.8;
          letter-spacing: -0.04em;
          text-transform: uppercase;
          color: color-mix(in srgb, var(--old-white) 88%, transparent);
        }
        .pj-row-tags { display: flex; gap: 4px; margin-top: 24px; }
        .pj-row-tag {
          display: inline-flex;
          align-items: center;
          height: 16px;
          padding: 0 8px;
          background: color-mix(in srgb, var(--old-white) 14%, transparent);
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 8px;
          line-height: 8px;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: color-mix(in srgb, var(--old-white) 88%, transparent);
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
        .pj-row-desc-dot { color: color-mix(in srgb, var(--old-white) 88%, transparent); padding-top: 1px; }
        .pj-row-desc p {
          margin: 0;
          font-family: var(--font-mono);
          font-weight: 500;
          font-size: 12px;
          line-height: 14.4px;
          text-transform: uppercase;
          color: color-mix(in srgb, var(--old-white) 88%, transparent);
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
          color: color-mix(in srgb, var(--old-white) 48%, transparent);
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
          border: 1px solid color-mix(in srgb, var(--old-white) 35%, transparent);
          transition: background 200ms ease-out, color 200ms ease-out, border-color 200ms ease-out;
        }
        /* hover: sólo invierte el botón — el comp no tiene acento de color */
        .pj-row:hover .pj-row-btn {
          background: var(--old-white);
          color: var(--synthetic-night);
          border-color: var(--old-white);
        }
        /* rows without a live URL: no open affordance, dimmed arrow */
        div.pj-row .pj-row-btn { opacity: 0.32; }
        div.pj-row:hover .pj-row-btn {
          background: var(--synthetic-night);
          color: var(--old-white);
          border-color: color-mix(in srgb, var(--old-white) 35%, transparent);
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
          background: color-mix(in srgb, var(--synthetic-night) 72%, transparent);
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
          background: color-mix(in srgb, var(--old-white) 32%, transparent);
          transition: background 200ms ease-out;
        }
        .pj-preview-ticks span[data-on] { background: var(--old-white); }

        @media (max-width: 760px) {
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
        }
`;
