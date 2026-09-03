'use client';

/* ──────────────────────────────────────────────────────────────────
   STIPPLING CURTAIN

   Every spindle is its OWN element. Not a picture of the pattern with a
   clip on it — one <path> per spindle, each carrying its own transform and
   its own delay, so they travel independently.

   The shapes come from the brand manual (Elemento gráfico ▸ Adaptaciones,
   trama 1 of the six recommended), lifted whole out of the artwork. The
   manual calls this stippling — "punteado lineal". Decoded from the
   vectors, one spindle is a symmetric run of width-steps on a 25v column:

       widths   u, 2u, 4u                     u = 4.43
       segments 4v 1v 3v 1v 1v 1v 3v 1v 1v 1v 3v 1v 4v   v = 29.94

   Motion: each spindle flies in on its own, the wave sweeping left to
   right but with the arrival order scattered inside it, so the field
   assembles rather than sliding in as a slab. Neighbouring columns come
   from opposite edges, which is how the manual's own trama interlocks.
   Leaving, each retreats the way it came.

   It must NOT render inside #site-canvas: that container is `zoom`-scaled
   and in Chrome a zoomed ancestor becomes the containing block for
   position:fixed children. Callers portal it to <body>.
   ────────────────────────────────────────────────────────────────── */

import { useEffect, useState } from 'react';
import { SPINDLES, SPINDLE_H, SPINDLE_PITCH, SPINDLE_W } from './stippling';

export type CurtainState = 'out' | 'covering' | 'covered' | 'leaving';

/* one spindle's own flight */
export const CURTAIN_TRAVEL_MS = 620;
/* budget for the whole left-to-right sweep, SHARED between the columns: a
   fixed per-column delay would make a wide monitor wait twice as long as a
   laptop for the same gesture */
export const CURTAIN_SWEEP_MS = 420;
export const CURTAIN_PHASE_MS = CURTAIN_TRAVEL_MS + CURTAIN_SWEEP_MS;

/* How the field arrives and how it leaves. The shapes and their weave are
   untouched by this — only the choreography changes.
     rise   · everything rises from below until the screen is covered, then
              keeps travelling upwards as one continuous field
     sweep  · everything crosses from the left, and keeps going right */
export type Choreography = 'rise' | 'sweep';

export type StippleFigure = {
  /* base on-screen width of one spindle */
  spindleW: number;
  /* deterministic variation between column widths. 0 keeps the uniform
     grid; values towards 1 mix hairline and full-width spindles */
  widthVariation: number;
  /* deterministic variation in the gap before the next column. Unlike a
     local offset, these gaps accumulate and break the underlying grid. */
  spacingVariation: number;
  /* vertical variation inside a touching group. 0 aligns the group into
     one rigid block; 1 gives every member a strongly different height. */
  heightVariation: number;
  /* how much of a column's slot the arrival order may be shuffled by —
     0 is a clean left-to-right wipe, 1 lets a column land a whole slot
     early or late */
  scatter: number;
  opacity: number;
};

export const STIPPLE_FIGURE: StippleFigure = {
  spindleW: 18,
  widthVariation: 0,
  spacingVariation: 0,
  heightVariation: 1,
  scatter: 0.8,
  opacity: 1,
};

/* Approved geometry shared by the lab, first-visit loader and every route
   transition. Keeping one source of truth means any future page inherits
   the same curtain automatically through SiteEntry. */
export const MANUAL_STIPPLE_FIGURE: StippleFigure = {
  ...STIPPLE_FIGURE,
  widthVariation: 1,
  spacingVariation: 1,
  heightVariation: 0.75,
};

/* The manual builds recognisable motifs rather than evenly random columns:
   runs touch and become blocks, isolated columns leave larger holes, and
   widths jump between a few clearly different scales. */
const WIDTH_FAMILIES = [0.2, 0.5, 1, 1.6] as const;
const CLUSTER_GAPS = [0.55, 1.25, 2.4, 3.4] as const;

/* Deterministic, so the server and the client agree and a re-render never
   reshuffles the field mid-flight. */
function noise(i: number) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function useViewport() {
  const [size, setSize] = useState({ width: 1440, height: 900 });
  useEffect(() => {
    /* Never trust a zero: measuring before layout settles yields 0, which
       would collapse the whole field. */
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w > 0 && h > 0) setSize({ width: w, height: h });
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('load', measure);
    };
  }, []);
  return size;
}

export function StapleCurtain({
  state,
  width,
  height,
  color = 'var(--old-white)',
  backdrop = 'transparent',
  zIndex = 2147483000,
  travelMs = CURTAIN_TRAVEL_MS,
  sweepMs = CURTAIN_SWEEP_MS,
  choreography = 'rise',
  figure,
  children,
}: {
  state: CurtainState;
  width: number;
  height: number;
  color?: string;
  backdrop?: string;
  zIndex?: number;
  travelMs?: number;
  sweepMs?: number;
  choreography?: Choreography;
  figure?: Partial<StippleFigure>;
  children?: React.ReactNode;
}) {
  const f: StippleFigure = { ...STIPPLE_FIGURE, ...figure };
  const scale = f.spindleW / SPINDLE_W;
  const pitch = SPINDLE_PITCH * scale;
  const widthVariation = Math.min(1, Math.max(0, f.widthVariation));
  const spacingVariation = Math.min(1, Math.max(0, f.spacingVariation));
  const heightVariation = Math.min(1, Math.max(0, f.heightVariation));
  const baseGap = Math.max(1, pitch - f.spindleW);
  const spindleH = SPINDLE_H * scale;

  /* Compose the field as mostly isolated columns with occasional touching
     runs. `spacingVariation` blends their gaps towards exact contact, while
     `heightVariation` keeps the members vertically offset so those blocks
     appear only at irregular heights. At 0, every gap and phase resolves to
     the original uniform production pattern. */
  const columnGeometry: {
    x: number;
    width: number;
    scaleX: number;
    phase: number;
  }[] = [];
  let cursorX = 0;
  let cluster = 0;
  while (cursorX < width + pitch) {
    /* Roughly 72% single columns, 22% pairs and 6% trios. That leaves
       contact as an accent (about one quarter of the joins), not the base
       texture of the whole curtain. */
    const clusterRoll = noise(cluster * 61.7);
    const clusterSize = clusterRoll < 0.72 ? 1 : clusterRoll < 0.94 ? 2 : 3;
    const clusterPhase = noise(cluster * 29.7) * spindleH;
    const clusterGap =
      CLUSTER_GAPS[
        Math.floor(noise(cluster * 43.7) * CLUSTER_GAPS.length)
      ];

    for (let member = 0; member < clusterSize; member++) {
      if (cursorX >= width + pitch) break;
      const c = columnGeometry.length;
      const widthFamily =
        WIDTH_FAMILIES[
          Math.floor(noise(c * 71.9 + cluster * 13.1) * WIDTH_FAMILIES.length)
        ];
      const widthFactor = 1 - (1 - widthFamily) * widthVariation;
      const cellWidth = f.spindleW * widthFactor;
      const independentPhase = noise(c * 17.3) * spindleH;
      const phaseJitter =
        (noise(c * 97.1 + cluster * 11.3) - 0.5) *
        spindleH *
        0.7 *
        heightVariation;
      const groupedPhase =
        (clusterPhase + phaseJitter + spindleH) % spindleH;
      const phase =
        independentPhase +
        (groupedPhase - independentPhase) * spacingVariation;
      const isClusterEnd = member === clusterSize - 1;
      const targetGapFactor = isClusterEnd ? clusterGap : 0;
      const gapFactor =
        1 + (targetGapFactor - 1) * spacingVariation;

      columnGeometry.push({
        x: cursorX,
        width: cellWidth,
        scaleX: scale * widthFactor,
        phase,
      });
      cursorX += cellWidth + baseGap * gapFactor;
    }
    cluster += 1;
  }
  const columns = columnGeometry.length;
  /* a spindle is one column tall; repeat it down the screen if the viewport
     is taller than the artwork at this scale */
  const rows = Math.ceil(height / spindleH);

  const cells: {
    key: string;
    d: string;
    x: number;
    y: number;
    scaleX: number;
    width: number;
    /* delay coming in, and delay going out — the two orders are different,
       so each spindle carries both and the state picks one */
    din: number;
    dout: number;
  }[] = [];
  for (let c = 0; c < columns; c++) {
    /* Uniform mode keeps each column's independent phase. Cluster mode
       aligns only the touching members, which creates blocks without
       flattening the whole field into a single horizontal rhythm. */
    const column = columnGeometry[c];
    for (let r = -1; r < rows; r++) {
      const n = noise(c * 31 + r * 7);
      const y = r * spindleH + column.phase;
      const centreY = y + spindleH / 2;
      /* the shuffle that stops either order reading as a machine wipe */
      const jitter = (n - 0.5) * f.scatter;
      const acrossT = (c + jitter) / Math.max(1, columns - 1);
      /* how far up the screen this spindle rests, 0 at the bottom */
      const upT = 1 - Math.min(1, Math.max(0, centreY / height));

      cells.push({
        key: `${c}:${r}`,
        d: SPINDLES[(c * 3 + r + SPINDLES.length) % SPINDLES.length],
        x: column.x,
        y,
        scaleX: column.scaleX,
        width: column.width,
        din:
          choreography === 'rise'
            ? (upT + jitter / Math.max(1, columns - 1)) * sweepMs
            : acrossT * sweepMs,
        dout: acrossT * sweepMs,
      });
    }
  }

  /* The field intentionally includes an overdraw row above and below the
     viewport. Moving it by only `height` leaves one of those rows behind,
     so the final `out` state visibly snaps the remaining fragments away.
     Derive each off-screen position from the field's real bounds instead.
     A spindle-width of clearance also keeps antialiased edge pixels from
     flashing on the first or last frame. */
  const edgeClearance = Math.ceil(f.spindleW);
  const minCellY = Math.min(...cells.map((cell) => cell.y));
  const maxCellBottom = Math.max(
    ...cells.map((cell) => cell.y + spindleH),
  );
  const minCellX = Math.min(...cells.map((cell) => cell.x));
  const fieldRight = Math.max(...cells.map((cell) => cell.x + cell.width));
  const belowTravel = Math.ceil(height - minCellY + edgeClearance);
  const aboveTravel = Math.ceil(maxCellBottom + edgeClearance);
  const leftTravel = Math.ceil(fieldRight + edgeClearance);
  const rightTravel = Math.ceil(width - minCellX + edgeClearance);

  return (
    <div
      className='sc'
      data-state={state}
      data-choreography={choreography}
      style={
        {
          zIndex,
          '--sc-backdrop': backdrop,
          '--sc-opacity': f.opacity,
          '--sc-phase-ms': `${travelMs + sweepMs}ms`,
          '--sc-travel-ms': `${travelMs}ms`,
          '--sc-below': `${belowTravel}px`,
          '--sc-above': `-${aboveTravel}px`,
          '--sc-left': `-${leftTravel}px`,
          '--sc-right': `${rightTravel}px`,
        } as React.CSSProperties
      }
      aria-hidden={state === 'out'}
    >
      {/* One continuous field: splitting this into two clipped SVGs creates
          a visible horizontal seam while they move in opposite directions. */}
      <svg
        className='sc-field'
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio='none'
        aria-hidden
      >
        {cells.map((cell) => (
          <g
            key={cell.key}
            className='sc-spindle'
            style={
              {
                '--din': `${Math.max(0, cell.din).toFixed(0)}ms`,
                '--dout': `${Math.max(0, cell.dout).toFixed(0)}ms`,
              } as React.CSSProperties
            }
          >
            <path
              d={cell.d}
              fill={color}
              transform={`translate(${cell.x.toFixed(2)} ${cell.y.toFixed(2)}) scale(${cell.scaleX.toFixed(4)} ${scale.toFixed(4)})`}
            />
          </g>
        ))}
      </svg>
      {children}

      <style>{`
        .sc {
          position: fixed;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          /* The stippling is open work — the page reads between the
             spindles, so the backdrop is what actually hides it. It builds
             over the same span as the flight, arriving WITH the pattern
             rather than snapping in ahead of it. A first visit renders
             straight into 'covered', where there is no previous value to
             transition from, so the loader starts opaque. */
          background: transparent;
          transition: background var(--sc-phase-ms) linear;
          visibility: hidden;
        }
        .sc:not([data-state='out']) { visibility: visible; }
        .sc[data-state='covering'],
        .sc[data-state='covered'] { background: var(--sc-backdrop); pointer-events: auto; }

        .sc-field {
          position: absolute;
          inset: 0;
          opacity: var(--sc-opacity);
        }
        .sc-spindle {
          transition: transform var(--sc-travel-ms) cubic-bezier(0.72, 0, 0.24, 1);
          will-change: transform;
        }
        /* the two orders are different journeys, so the delay is chosen by
           the state rather than baked into the element */
        .sc[data-state='covering'] .sc-spindle,
        .sc[data-state='covered'] .sc-spindle { transition-delay: var(--din); }
        .sc[data-state='leaving'] .sc-spindle { transition-delay: var(--dout); }

        /* the screen starts empty: even the overdraw row waits below the
           bottom edge, giving the entrance enough runway */
        .sc[data-choreography='rise'] .sc-spindle {
          transform: translateY(var(--sc-below));
        }
        .sc[data-choreography='rise'][data-state='covering'] .sc-spindle,
        .sc[data-choreography='rise'][data-state='covered'] .sc-spindle {
          transform: translateY(0);
        }
        /* once covered, every spindle keeps its upward journey — no clipped
           halves and therefore no seam through the middle */
        .sc[data-choreography='rise'][data-state='leaving'] .sc-spindle {
          transform: translateY(var(--sc-above));
        }

        /* the screen starts empty: everything waits off the left edge */
        .sc[data-choreography='sweep'] .sc-spindle {
          transform: translateX(var(--sc-left));
        }
        .sc[data-choreography='sweep'][data-state='covering'] .sc-spindle,
        .sc[data-choreography='sweep'][data-state='covered'] .sc-spindle {
          transform: translateX(0);
        }
        /* and keeps going the same way instead of turning back */
        .sc[data-choreography='sweep'][data-state='leaving'] .sc-spindle {
          transform: translateX(var(--sc-right));
        }

        @media (prefers-reduced-motion: reduce) {
          .sc-spindle { transition-duration: 1ms; }
          .sc .sc-spindle { transition-delay: 0ms; }
          .sc { transition-duration: 1ms; }
        }
      `}</style>
    </div>
  );
}
