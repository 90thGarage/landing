/* ──────────────────────────────────────────────────────────────────
   Shared pointer state for the dither shaders.

   <DitherField> (background) and <DitherModel> (the CRT glass shows the same
   field) must see identical values or the clearing would tear at the
   monitor's edge, so the smoothing lives here, once, instead of in each
   component.

   The pointer is a short chain of points: the head eases toward the cursor
   and every other point eases toward the one before it. The shaders clear
   the field around all of them, so the hole opens at the cursor and closes
   slowly behind it, like a wake.

   `readMouse(now)` is idempotent per timestamp: whichever shader asks first
   in a frame advances the state, the other gets the same numbers.
   ────────────────────────────────────────────────────────────────── */

export const TRAIL_LENGTH = 6;

export type MouseState = {
  /* flat [x0, y0, x1, y1, …], 0..1 across the viewport, y up (gl_FragCoord);
     index 0 is the head, the rest trail behind it */
  trail: Float32Array;
  /* 0..1 push strength: grows with pointer speed, decays when idle */
  strength: number;
  /* 0..1 how completely the field is cleared under the pointer */
  clear: number;
};

const HEAD_LERP = 0.07;
const TRAIL_LERP = 0.1;
const ENERGY_DECAY = 0.96;
const PRESENCE_LERP = 0.05;
/* how much one unit of pointer travel (in viewport widths) charges energy */
const ENERGY_GAIN = 8;
/* push strength floor while the pointer is on the page but still */
const IDLE_STRENGTH = 0.5;

const target = { x: 0.5, y: 0.5 };
const state: MouseState = {
  trail: new Float32Array(TRAIL_LENGTH * 2).fill(0.5),
  strength: 0,
  clear: 0,
};
let energy = 0;
let presence = 0;
let presenceTarget = 0;
let lastNow = -1;
let subscribers = 0;

function onMove(e: PointerEvent) {
  const x = e.clientX / window.innerWidth;
  const y = 1 - e.clientY / window.innerHeight;
  if (presenceTarget === 0) {
    /* first contact: collapse the whole chain onto the cursor so the hole
       does not fly in from wherever the pointer last was */
    for (let i = 0; i < TRAIL_LENGTH; i++) {
      state.trail[i * 2] = x;
      state.trail[i * 2 + 1] = y;
    }
  } else {
    energy = Math.min(1, energy + Math.hypot(x - target.x, y - target.y) * ENERGY_GAIN);
  }
  target.x = x;
  target.y = y;
  presenceTarget = 1;
}

function onLeave() {
  presenceTarget = 0;
}

/* Call once per consumer; returns the unsubscribe. */
export function subscribeMouse(): () => void {
  if (subscribers++ === 0) {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onLeave, { passive: true });
    window.addEventListener('pointercancel', onLeave, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  }
  return () => {
    if (--subscribers === 0) {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onLeave);
      window.removeEventListener('pointercancel', onLeave);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      energy = presence = presenceTarget = 0;
      state.strength = state.clear = 0;
    }
  };
}

export function readMouse(now: number): MouseState {
  if (now === lastNow) return state;
  lastNow = now;
  const t = state.trail;
  t[0] += (target.x - t[0]) * HEAD_LERP;
  t[1] += (target.y - t[1]) * HEAD_LERP;
  for (let i = 1; i < TRAIL_LENGTH; i++) {
    t[i * 2] += (t[(i - 1) * 2] - t[i * 2]) * TRAIL_LERP;
    t[i * 2 + 1] += (t[(i - 1) * 2 + 1] - t[i * 2 + 1]) * TRAIL_LERP;
  }
  energy *= ENERGY_DECAY;
  presence += (presenceTarget - presence) * PRESENCE_LERP;
  /* land exactly on 0 once faded, so the shaders can skip the pointer work */
  if (presenceTarget === 0 && presence < 0.001) presence = 0;
  state.strength = presence * (IDLE_STRENGTH + (1 - IDLE_STRENGTH) * energy);
  state.clear = presence;
  return state;
}
