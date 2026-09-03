'use client';

import { useEffect, useRef, useState } from 'react';
import { onBootReady } from './bootReady';

/* ──────────────────────────────────────────────────────────────────
   TERMINAL OVERWRITE
   ──────────────────────────────────────────────────────────────────
   Rewrites a string in place the way a terminal redraws a line: at
   step i the first i cells already hold the NEW string and the rest
   still hold the OLD one. No fade, and no delete-then-retype gap —
   when both strings are the same length ("BUILD" → "SOLVE") nothing
   reflows at all, the letters are simply overwritten one by one.

   Three kinds of cell exist while a sweep is running:

     SOLVE#@ PARA SALIR.
     └───┘└┘└┘
       │   │  └ noise: the cells the caret is about to reach, hashing
       │   │    over the old text on their own faster clock
       │   └── caret: the cell just written, inverted into a block
       └────── head: already rewritten, plain text

   Nothing here can move the line. The caret is not an extra glyph —
   the letter itself is inverted (`background: currentColor`), and
   every noise cell is a box locked to the width of the character it
   is standing on, with the random glyph floated over it. So the copy
   keeps the exact width it would have with no animation at all.

   At rest the whole string is a single text node — same markup as
   plain text, so kerning on the giant wordmark is untouched. */

/* Vocabulary for the noise cells: terminal punctuation, digits and
   caps — all of them glyphs the display face actually ships, so a
   sweep never falls back to another font mid-word. Deliberately no
   thin marks (. - _ ! I L): centred inside a cell the width of the
   letter it stands on, a hairline glyph reads as a hole in the word
   rather than as static. */
const NOISE_CHARS =
  '<>/\\[]{}=+*^?#%&@$0123456789ABCDEFGHKMNOPQRSUVWXYZ';

const pickNoise = () =>
  NOISE_CHARS[Math.floor(Math.random() * NOISE_CHARS.length)];

/* How many unwritten cells hash ahead of the caret. */
const DEFAULT_NOISE_CELLS = 2;
/* The noise runs on its own clock, not the caret's — otherwise a slow
   sweep (the wordmark advances a cell every ~68ms) would show the same
   two glyphs sitting still for four frames at a time. */
const NOISE_MS = 42;

type Frame = {
  head: string;
  /** The block cell. Empty while the sweep is eating a longer old string. */
  caret: string;
  noise: { under: string; ch: string }[];
  tail: string;
};

const DEFAULT_STEP_MS = 26;

export function Overwrite({
  value,
  stepMs = DEFAULT_STEP_MS,
  delayMs = 0,
  noiseCells = DEFAULT_NOISE_CELLS,
}: {
  value: string;
  /** Time the caret spends on one cell. */
  stepMs?: number;
  /** Head start, so several lines can cascade instead of firing as one. */
  delayMs?: number;
  /** Cells of static running ahead of the caret. 0 = clean typewriter. */
  noiseCells?: number;
}) {
  /* null = idle, and idle renders `value` straight through: one text
     node, no wrapper, so at rest this is indistinguishable from plain
     text (kerning included). */
  const [anim, setAnim] = useState<Frame | null>(null);
  const shownRef = useRef(value);
  const targetRef = useRef(value);

  useEffect(() => {
    if (targetRef.current === value) return;
    // start from what is on screen right now, not from the last target —
    // a language toggle mid-cycle must not snap before rewriting
    const from = shownRef.current;
    targetRef.current = value;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shownRef.current = value;
      return;
    }

    const total = Math.max(from.length, value.length);
    let caretTimer = 0;
    let noiseTimer = 0;
    let i = 0;

    const start = window.setTimeout(() => {
      caretTimer = window.setInterval(() => {
        i += 1;
        if (i > total) {
          window.clearInterval(caretTimer);
          window.clearInterval(noiseTimer);
          shownRef.current = value;
          setAnim(null);
          return;
        }
        // logical text — head+caret hold the new string, the rest is
        // still whatever the old one had in those cells (the noise only
        // paints over it, it never changes what the line says)
        shownRef.current = value.slice(0, i) + from.slice(i);

        // the static only stands on cells the old string still occupies,
        // so a line that is growing types its tail out clean
        const noiseEnd = Math.min(i + noiseCells, from.length);
        const noise = [];
        for (let j = i; j < noiseEnd; j++) {
          noise.push({ under: from[j], ch: pickNoise() });
        }

        setAnim({
          head: value.slice(0, Math.max(0, i - 1)),
          caret: i - 1 < value.length ? value[i - 1] : '',
          noise,
          tail: from.slice(noiseEnd),
        });
      }, stepMs);

      if (noiseCells > 0) {
        noiseTimer = window.setInterval(() => {
          setAnim((prev) =>
            prev && prev.noise.length
              ? {
                  ...prev,
                  noise: prev.noise.map((c) => ({ ...c, ch: pickNoise() })),
                }
              : prev,
          );
        }, NOISE_MS);
      }
    }, delayMs);

    return () => {
      window.clearTimeout(start);
      window.clearInterval(caretTimer);
      window.clearInterval(noiseTimer);
    };
  }, [value, stepMs, delayMs, noiseCells]);

  if (!anim) return <>{value}</>;

  return (
    <>
      {anim.head}
      {anim.caret ? (
        <span className='ow-cell'>
          {/* the letter has to be knocked out by a CHILD: `background:
              currentColor` on the same element that sets `color:
              transparent` resolves against its own colour and paints
              nothing at all */}
          <span className='ow-cell-ch'>{anim.caret}</span>
        </span>
      ) : null}
      {anim.noise.map((c, k) => (
        <span key={k} aria-hidden className='ow-noise'>
          {/* the character being stood on — invisible, but it is what
              holds the cell at its real width */}
          <span className='ow-noise-under'>{c.under}</span>
          <span className='ow-noise-ch'>{c.ch}</span>
        </span>
      ))}
      {anim.tail}
    </>
  );
}

/* ──────────────────────────────────────────────────────────────────
   HERO CYCLE
   ──────────────────────────────────────────────────────────────────
   Drives the index of the hero's copy states. Only runs while the
   thing it is animating is actually being looked at: it waits for the
   boot loader to hand over (retained across routes, same signal ScrollFX
   powers the hero on with — otherwise the first swap would fight the
   reveal), stops when the block scrolls out of view, stops in a
   background tab, and never starts under prefers-reduced-motion. */

const HOLD_MS = 3000;
/* If the boot loader never reports back, the hero still comes alive —
   ScrollFX reveals it on the same kind of fallback at 9s. */
const BOOT_FALLBACK_MS = 10000;

export function useHeroCycle(
  count: number,
  ref: React.RefObject<HTMLElement | null>,
  holdMs: number = HOLD_MS,
) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (count < 2 || !node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let booted = false;
    let onScreen = true;
    let timer = 0;
    let bootFallback = 0;

    const schedule = () => {
      window.clearTimeout(timer);
      if (!booted || !onScreen || document.hidden) return;
      timer = window.setTimeout(() => {
        setIndex((prev) => (prev + 1) % count);
        schedule();
      }, holdMs);
    };

    const boot = () => {
      if (booted) return;
      booted = true;
      window.clearTimeout(bootFallback);
      schedule();
    };
    bootFallback = window.setTimeout(boot, BOOT_FALLBACK_MS);
    const stopWaitingForBoot = onBootReady(boot);

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        schedule();
      },
      { threshold: 0.2 },
    );
    io.observe(node);

    const onVisibility = () => schedule();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(bootFallback);
      stopWaitingForBoot();
      document.removeEventListener('visibilitychange', onVisibility);
      io.disconnect();
    };
  }, [count, ref, holdMs]);

  return index;
}
