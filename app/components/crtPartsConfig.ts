/* ──────────────────────────────────────────────────────────────────
   CRT PARTS — the pieces that fly in around the monitor to assemble an old
   PC as the page scrolls. This file is the only thing you edit to place them.

   Coordinates are in the "rig" space the monitor lives in: the monitor is
   centred at the origin and is ~1.84 tall (~2.0 wide); +x is right, +y up,
   +z toward the viewer, rotations in radians. The whole rig turns, scales
   and leaves with the scroll, so `assembled` is relative to the monitor and
   stays put as it turns to face the viewer.

   Each part is either a placeholder box (`box`) or a glTF (`url` + `fit`, the
   length in world units its longest side is normalised to). The case, keyboard
   and mouse below come from one merged "old computer" file, split into
   /public/models/pc/*.glb by scripts/split-old-computer.py — the script also
   prints the assembled position and `fit` for each piece, in this same space,
   so they land where they were in the original PC (under our own monitor).

   Tip: open the page with ?parts=assembled (or ?parts=floating) to freeze
   every part in that pose while you tune the numbers — edits hot-reload.
   ────────────────────────────────────────────────────────────────── */

export type Vec3 = [number, number, number];

export type Part = {
  id: string;
  /* placeholder box dimensions (w, h, d) */
  box?: Vec3;
  /* real model under /public, normalised so its longest side is `fit` */
  url?: string;
  fit?: number;
  /* resting place in the finished PC */
  assembled: { pos: Vec3; rot: Vec3 };
  /* where it drifts at the top of the page */
  floating: { pos: Vec3; rot: Vec3 };
  /* approach waypoint: the flight is two legs, floating -> via -> assembled.
     Put it level with the final spot (same y) and clear of the other parts in
     plan view, so the second leg is a flat slide. The piece never sits at the
     monitor's height while overlapping it, so nothing cuts through. */
  via: Vec3;
  /* axis of the slow idle tumble while it floats */
  spin: Vec3;
  /* tumble speed in rad/s (default 0.3); 0 keeps the floating pose still */
  spinSpeed?: number;
  /* scroll span, in viewport heights, over which it flies into place */
  range: [number, number];
  /* overrides on phone-width screens, where the finished PC has to fit a
     narrow viewport */
  narrow?: { assembled?: Vec3; via?: Vec3; floating?: Vec3 };
};

/* where the monitor starts, relative to its final centred spot (x, y, z in rig
   units): up, to the left and pushed back, clear of the case that floats in
   bottom-left. It eases to zero over the approach, so the monitor lowers onto
   the case as the case arrives under it. Scaled down on narrow screens.

   The rig starts turned ~0.7 rad, which swings anything on the left toward the
   camera; the negative z is what cancels that so the monitor sits a little
   farther away than the centre. */
export const MONITOR_REST_OFFSET: [number, number, number] = [-1.3, 1.0, -1.1];
/* the same on a phone-width screen: higher and farther left, used as-is (no
   width scaling) because a portrait viewport is where the monitor has to be
   kept clear of the parts floating below it */
export const MONITOR_REST_OFFSET_NARROW: [number, number, number] = [-0.9, 1.9, -0.4];

/* horizontal extent of the finished PC in rig units, from the leftmost to the
   rightmost thing that has to stay in frame (case and keyboard; the mouse is
   allowed to crowd the edge). The responsive fit sizes the whole PC to this,
   not just the monitor, so the case and keyboard are not cropped on a phone. */
export const PC_EXTENT_X: [number, number] = [-1.1, 1.3];

export const PARTS: Part[] = [
  {
    /* desktop case the monitor sits on */
    id: 'case',
    url: '/models/pc/case.glb',
    fit: 2.178,
    assembled: { pos: [0, -1.269, 0], rot: [0, 0, 0] },
    /* low in the bottom-left, set back from the camera, front facing the
       viewer. The rig is turned ~0.7 rad at the top of the page, so the case
       is turned -0.7 to cancel it on screen (plus a little tilt to show its
       top face), and it does not tumble: it holds that pose until the scroll
       brings it in. */
    floating: { pos: [-3.1, -1.3, -0.3], rot: [0.12, -0.7, 0] },
    via: [-3.0, -1.269, 0],
    spin: [0, 1, 0],
    spinSpeed: 0,
    range: [0.0, 0.6],
  },
  {
    id: 'keyboard',
    url: '/models/pc/keyboard.glb',
    fit: 2.39,
    assembled: { pos: [0.1, -1.543, 1.414], rot: [0, 0, 0] },
    floating: { pos: [3.1, 1.7, 0.4], rot: [1.0, -0.6, 0.5] },
    via: [0.1, -1.543, 3.6],
    /* phones: bottom-right, partly past the edge (positions are used as-is, not
       pulled in by the width factor that wide-screen floating spots get) */
    narrow: { floating: [1.16, -2.3, 0.33] },
    spin: [1, 0.4, 0.1],
    range: [0.15, 0.8],
  },
  {
    id: 'mouse',
    url: '/models/pc/mouse.glb',
    fit: 0.608,
    assembled: { pos: [1.8, -1.543, 1.416], rot: [0, 0, 0] },
    floating: { pos: [2.5, -1.7, 1.2], rot: [0.4, 1.2, 0.9] },
    via: [3.4, -1.543, 1.416],
    /* on a phone the keyboard's right edge is as far as the frame goes, so the
       mouse parks in front of its corner instead of beside it */
    narrow: {
      assembled: [0.7, -1.543, 2.4],
      via: [0.7, -1.543, 4.2],
      /* mid-right, above the keyboard, so the two do not pile up at the start */
      floating: [0.74, -0.8, 0.62],
    },
    spin: [0.2, 0.6, 1],
    range: [0.3, 0.95],
  },
];
