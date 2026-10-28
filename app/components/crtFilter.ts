/* An image as a CRT / VHS screen would show it: colours kept, edges softened,
   a little RGB misconvergence, bloom on the bright parts, scanlines, grain and
   a darkened rim. Returns a canvas of exactly w x h. */

import { tokenRgb } from './DitherField';

const SOFTEN = 0.62; /* the image is resampled to this fraction and back up */
const BLEED = 1.5; /* px the red and blue channels drift apart */
const GRAIN = 14; /* +/- on a 0..255 channel */
const BLOOM = 0.5; /* strength of the glow laid over the bright parts */
const SCANLINE = 0.3; /* darkness of the scanline rows */
const VIGNETTE = 0.6; /* darkness at the corners */
const DESAT = 0.18; /* share of colour pulled toward grey */

function scratch(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export function crtCanvas(img: HTMLImageElement, w: number, h: number, scanPeriod = 6) {
  const out = scratch(w, h);
  const ctx = out.getContext('2d', { willReadFrequently: true })!;
  const night = tokenRgb('--color-synthetic-night').map((v) => Math.round(v * 255 * 0.45));

  /* 1. the picture, cover-fitted on a dark ground, softened by a round trip
        through a smaller canvas */
  const base = scratch(w, h);
  const b = base.getContext('2d')!;
  b.fillStyle = `rgb(${night[0]},${night[1]},${night[2]})`;
  b.fillRect(0, 0, w, h);
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * s;
  const ih = img.naturalHeight * s;
  b.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
  const small = scratch(w * SOFTEN, h * SOFTEN);
  small.getContext('2d')!.drawImage(base, 0, 0, small.width, small.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(small, 0, 0, w, h);

  /* 2. per pixel: red/blue drift, a touch less colour, grain */
  const data = ctx.getImageData(0, 0, w, h);
  const copy = new Uint8ClampedArray(data.data);
  const d = data.data;
  const shift = Math.round(BLEED);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const r = copy[(y * w + Math.max(0, x - shift)) * 4];
      const g = copy[o + 1];
      const bl = copy[(y * w + Math.min(w - 1, x + shift)) * 4 + 2];
      const grey = 0.3 * r + 0.59 * g + 0.11 * bl;
      const n = (Math.random() - 0.5) * 2 * GRAIN;
      d[o] = r + (grey - r) * DESAT + n;
      d[o + 1] = g + (grey - g) * DESAT + n;
      d[o + 2] = bl + (grey - bl) * DESAT + n;
    }
  }
  ctx.putImageData(data, 0, 0);

  /* 3. bloom: a heavily blurred copy added back on top */
  const glow = scratch(w / 8, h / 8);
  glow.getContext('2d')!.drawImage(out, 0, 0, glow.width, glow.height);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = BLOOM;
  ctx.drawImage(glow, 0, 0, w, h);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';

  /* 4. scanlines */
  ctx.fillStyle = `rgba(0,0,0,${SCANLINE})`;
  for (let y = 0; y < h; y += scanPeriod) ctx.fillRect(0, y, w, Math.max(1, Math.round(scanPeriod / 2)));

  /* 5. darkened rim */
  const m = Math.max(w, h);
  const v = ctx.createRadialGradient(w / 2, h / 2, m * 0.25, w / 2, h / 2, m * 0.7);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, `rgba(0,0,0,${VIGNETTE})`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  return out;
}
