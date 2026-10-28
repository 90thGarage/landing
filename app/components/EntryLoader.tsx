'use client';

/* ──────────────────────────────────────────────────────────────────
   ENTRY LOADER — the home's entrance. There is no loading screen and no counter:
   the models show up as line work while their files arrive, and when everything
   is in (and the entrance has had a minimum time to be seen) the dither fills
   them in from the bottom up. When it is over the title types itself and the
   navbar buttons glitch in (see Typewriter and Navbar.css).

   The models read `entry.reveal` every frame (see entryStore); this component
   only drives it, and renders nothing. The navbar buttons are held back by the
   `entry-loading` class on <html>, which the inline script in layout.tsx sets
   before the first paint.
   ────────────────────────────────────────────────────────────────── */

import { useEffect } from 'react';
import { PARTS } from './crtPartsConfig';
import { entry, expectAssets, getEntryPhase, loadedRatio, setEntry } from './entryStore';

const VISITED_KEYS = ['b90:entry', 'b90:visited'];
/* first visit: long enough to read the lines; return visits: just a beat */
const MIN_MS = { first: 1800, again: 700 };
const REVEAL_MS = { first: 1500, again: 900 };
/* a stalled file must not hold the page hostage */
const GIVE_UP_MS = 10_000;

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

export function EntryLoader() {
  useEffect(() => {
    const html = document.documentElement;
    if (getEntryPhase() === 'done') {
      html.classList.remove('entry-loading');
      return;
    }
    expectAssets(1 + PARTS.filter((p) => p.url).length);

    const finish = () => {
      entry.reveal = 1;
      html.classList.remove('entry-loading');
      html.style.overflow = previousOverflow;
      try {
        window.localStorage.setItem(VISITED_KEYS[0], '1');
      } catch {
        /* nothing to remember, it just plays in full next time */
      }
      setEntry({ phase: 'done' });
    };

    const previousOverflow = html.style.overflow;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }

    let again = false;
    try {
      again = VISITED_KEYS.some((k) => window.localStorage.getItem(k));
    } catch {
      again = true;
    }
    const minMs = again ? MIN_MS.again : MIN_MS.first;
    const revealMs = again ? REVEAL_MS.again : REVEAL_MS.first;

    html.style.overflow = 'hidden';
    const start = performance.now();
    let shown = 0;
    let revealStart: number | null = null;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const arrived = elapsed > GIVE_UP_MS ? 1 : loadedRatio();
      /* the entrance can neither outrun the files nor the minimum time */
      const target = Math.min(arrived, Math.min(elapsed / minMs, 1));
      shown += (target - shown) * 0.14;
      if (target - shown < 0.004) shown = target;

      if (revealStart === null && shown >= 1) revealStart = now;
      if (revealStart !== null) {
        const k = Math.min((now - revealStart) / revealMs, 1);
        entry.reveal = ease(k);
        if (k >= 1) {
          finish();
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return null;
}
