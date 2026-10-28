/* ──────────────────────────────────────────────────────────────────
   CRT MESSAGE — an on-screen-display panel drawn into a 2D canvas that the
   glass shader samples as a texture.

   Why a texture and not HTML: the panel sits on the same pixel grid as the
   dither, so it reads as a real monitor's OSD instead of a web overlay.

   Why a hand-made bitmap font and not a web font: the glass is only ~200
   drawing-buffer pixels wide, so a vector face has no detail to spare — 1px
   strokes vanish and wide letters blur together. Here every glyph is a 5x7
   grid drawn with whole pixels, and the shader reads the canvas 1:1 against
   the screen pixels (no resampling), so each letter lands exactly as drawn.
   The whole panel is scaled by the largest whole number that fits (1x, 2x, 3x).

   The canvas is a mask atlas, one channel per role, so the shader can colour
   each from the palette independently:
     R — the filled box behind the message
     G — the message text, drawn dark on top of the box
     B — the label and the "keep scrolling" hint, drawn light on the dark glass

   Layout mirrors a classic OSD: label on top, a filled box with the message,
   the hint below. The font only defines the characters this copy uses; any
   other character draws as a solid block so a missing glyph is obvious.
   ────────────────────────────────────────────────────────────────── */

import { CanvasTexture, NearestFilter } from 'three';

export const LABEL = 'WARNING';
export const MESSAGE = "If you're looking for AI slop, you're in the wrong place.";
export const HINT = 'KEEP SCROLLING';
export const TYPE_MS = 32;
export const HINT_DELAY_MS = 10_000;
export const TYPE_TOTAL = LABEL.length + MESSAGE.length;

export type SignStage = 'hidden' | 'reading';

export type MessageFrame = {
  /* canvas size in drawing-buffer pixels = the glass as it lands on screen */
  w: number;
  h: number;
  /* characters typed so far across LABEL then MESSAGE */
  typed: number;
  hint: boolean;
  blink: boolean;
  bounce: number;
};

/* 5 wide, 9 tall: caps and ascenders use rows 0-6, lowercase rows 2-6,
   descenders rows 7-8. Rows below the listed ones are blank. */
const GLYPH_W = 5;
const GLYPH_H = 9;
const ADVANCE = GLYPH_W + 1;
const LINE = GLYPH_H + 2;

const FONT: Record<string, string[]> = {
  ' ': [],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  a: ['', '', '.###.', '....#', '.####', '#...#', '.####'],
  c: ['', '', '.###.', '#...#', '#....', '#...#', '.###.'],
  e: ['', '', '.###.', '#...#', '#####', '#....', '.###.'],
  f: ['..##.', '.#..#', '.#...', '###..', '.#...', '.#...', '.#...'],
  g: ['', '', '.####', '#...#', '#...#', '#...#', '.####', '....#', '.###.'],
  h: ['#....', '#....', '#.##.', '##..#', '#...#', '#...#', '#...#'],
  i: ['..#..', '', '.##..', '..#..', '..#..', '..#..', '.###.'],
  k: ['#....', '#....', '#..#.', '#.#..', '##...', '#.#..', '#..#.'],
  l: ['.##..', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  n: ['', '', '#.##.', '##..#', '#...#', '#...#', '#...#'],
  o: ['', '', '.###.', '#...#', '#...#', '#...#', '.###.'],
  p: ['', '', '####.', '#...#', '#...#', '#...#', '####.', '#....', '#....'],
  r: ['', '', '#.##.', '##..#', '#....', '#....', '#....'],
  s: ['', '', '.####', '#....', '.###.', '....#', '####.'],
  t: ['.#...', '.#...', '####.', '.#...', '.#...', '.#..#', '..##.'],
  u: ['', '', '#...#', '#...#', '#...#', '#..##', '.##.#'],
  w: ['', '', '#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'],
  y: ['', '', '#...#', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  "'": ['..#..', '..#..', '.#...'],
  ',': ['', '', '', '', '', '', '..#..', '.#...'],
  '.': ['', '', '', '', '', '..#..', '..#..'],
};
const SOLID = Array(7).fill('#####');

/* 15x9 warning triangle with an exclamation mark */
const WARNING_CELLS: Array<readonly [number, number]> = (() => {
  const out: Array<readonly [number, number]> = [];
  for (let y = 0; y < 8; y++) {
    out.push([7 - y, y]);
    if (y > 0) out.push([7 + y, y]);
  }
  for (let x = 0; x < 15; x++) out.push([x, 8]);
  for (let y = 3; y <= 5; y++) out.push([7, y]);
  out.push([7, 7]);
  return out;
})();

/* 10x7 arrow pointing down */
const ARROW_CELLS: Array<readonly [number, number]> = [
  ...[0, 1, 2, 3].flatMap((y) => [[4, y], [5, y]] as const),
  ...[2, 3, 4, 5, 6, 7].map((x) => [x, 4] as const),
  ...[3, 4, 5, 6].map((x) => [x, 5] as const),
  [4, 6],
  [5, 6],
];

const MASK_BOX = '#ff0000';
const MASK_BOX_TEXT = '#ffff00'; /* red from the box + green = text */
const MASK_LIGHT = '#0000ff';

const textWidth = (s: string, k: number) => (s.length ? s.length * ADVANCE * k - k : 0);

/* greedy word wrap by character count, since the font is fixed-width */
function wrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function createCrtMessage() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const texture = new CanvasTexture(canvas);
  /* read 1:1 against the screen pixels: no filtering, no mipmaps */
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;

  let lastKey = '';

  const cells = (
    list: ReadonlyArray<readonly [number, number]>,
    x: number,
    y: number,
    k: number,
  ) => {
    for (const [cx, cy] of list) ctx.fillRect(x + cx * k, y + cy * k, k, k);
  };

  /* draws `str` with its top-left at (x, y); returns the x just past the last glyph */
  const text = (str: string, x: number, y: number, k: number) => {
    for (let i = 0; i < str.length; i++) {
      const rows = FONT[str[i]] ?? SOLID;
      for (let r = 0; r < rows.length; r++) {
        for (let c = 0; c < GLYPH_W; c++) {
          if (rows[r][c] === '#') ctx.fillRect(x + (i * ADVANCE + c) * k, y + r * k, k, k);
        }
      }
    }
    return x + textWidth(str, k);
  };

  /* the largest whole-number scale at which the whole panel fits the glass */
  const layout = (w: number, h: number) => {
    const longest = Math.max(...MESSAGE.split(' ').map((s) => s.length));
    for (let k = 3; k >= 1; k--) {
      const padX = Math.max(2 * k, Math.round(w * 0.06));
      const boxPad = 3 * k;
      const maxChars = Math.floor((w - padX * 2 - boxPad * 2 + k) / (ADVANCE * k));
      const lines = wrap(MESSAGE, maxChars);
      const gap = 4 * k;
      const boxH = lines.length * LINE * k - 2 * k + boxPad * 2;
      const total = GLYPH_H * k + gap + boxH + gap + GLYPH_H * k;
      if (maxChars >= longest && total <= h - 2 * k) return { k, padX, boxPad, lines, gap, boxH, total };
    }
    /* too small for even 1x: still draw something, at 1x */
    const padX = 2;
    const lines = wrap(MESSAGE, Math.max(1, Math.floor((w - 4 - 6 + 1) / ADVANCE)));
    const boxH = lines.length * LINE - 2 + 6;
    return { k: 1, padX, boxPad: 3, lines, gap: 4, boxH, total: GLYPH_H + 4 + boxH + 4 + GLYPH_H };
  };

  function draw(f: MessageFrame) {
    const w = Math.max(16, Math.round(f.w));
    const h = Math.max(16, Math.round(f.h));
    const key = `${w}x${h}|${f.typed}|${f.hint}|${f.blink}|${f.bounce}`;
    if (key === lastKey) return;
    lastKey = key;

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      /* three allocates immutable storage, so a new size needs a new texture */
      texture.dispose();
    }

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);

    const { k, padX, boxPad, lines, gap, boxH, total } = layout(w, h);
    const top = Math.max(0, Math.round((h - total) / 2));
    const typedLabel = Math.min(f.typed, LABEL.length);
    let budget = Math.max(0, f.typed - LABEL.length);
    const cursorW = 4 * k;
    const cursorH = 7 * k;

    /* label: icon + word, light on the dark glass, centred over the box. The
       width comes from the full word so it does not shift as it types. */
    ctx.fillStyle = MASK_LIGHT;
    if (f.typed > 0) {
      const iconW = 15 * k;
      const iconGap = 3 * k;
      const fullW = iconW + iconGap + textWidth(LABEL, k);
      const lx = Math.round((w - fullW) / 2);
      cells(WARNING_CELLS, lx, top, k);
      const tx = lx + iconW + iconGap;
      const end = text(LABEL.slice(0, typedLabel), tx, top + k, k);
      if (f.typed < LABEL.length && f.blink) ctx.fillRect(end + k, top + k, cursorW, cursorH);
    }

    /* box + message: dark text on a filled panel */
    const boxY = top + GLYPH_H * k + gap;
    if (f.typed > LABEL.length) {
      ctx.fillStyle = MASK_BOX;
      ctx.fillRect(padX, boxY, w - padX * 2, boxH);
      ctx.fillStyle = MASK_BOX_TEXT;
      let lastX = padX + boxPad;
      let lastY = boxY + boxPad;
      for (let i = 0; i < lines.length && budget > 0; i++) {
        const ly = boxY + boxPad + i * LINE * k;
        lastX = text(lines[i].slice(0, budget), padX + boxPad, ly, k);
        lastY = ly;
        budget -= lines[i].length + 1;
      }
      if (f.typed < TYPE_TOTAL && f.blink) ctx.fillRect(lastX + k, lastY, cursorW, cursorH);
    }

    /* hint: light again, blinking, with a bouncing arrow */
    if (f.hint && f.blink) {
      const hy = boxY + boxH + gap;
      ctx.fillStyle = MASK_LIGHT;
      const end = text(HINT, padX, hy, k);
      cells(ARROW_CELLS, end + 3 * k, hy + f.bounce * k, k);
    }

    texture.needsUpdate = true;
  }

  return {
    texture,
    draw,
    dispose: () => texture.dispose(),
  };
}
