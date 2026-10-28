'use client';

/* ──────────────────────────────────────────────────────────────────
   DITHER FIELD — fullscreen WebGL canvas, one fragment shader.

   Reverse-engineered from the mts.now hero (see docs/research/mts-now-hero.md).
   No scene, no model: a single oversized triangle covers the viewport and
   the fragment shader paints every pixel from polar coords + fbm, then
   quantises the result through a Bayer 8x8 matrix. The canvas renders at
   1/RENDER_SCALE resolution and CSS scales it back up with
   `image-rendering: pixelated` — that is where the pixel grid comes from.

   Palette comes from the design tokens, never hard-coded hex.
   ────────────────────────────────────────────────────────────────── */

import { useEffect, useRef } from 'react';
import { readMouse, subscribeMouse } from './ditherMouse';
import { fieldPalette } from './palette';
import { getTheme, onThemeChange, type Theme } from './theme';

/* the accent the field (and the CRT glass, which shows the same field) is
   painted in. Swap this one token to re-colour the background. */
export const BG_ACCENT = '--candy-apple';
/* the brightest palette step is the accent lifted toward white by this much,
   never white itself — pure old-white is reserved for type, so the field and
   the model must never reach it. 0 = accent, 1 = old-white. */
export const HOT_WHITE_MIX = 0.25;

const RENDER_SCALE = 2.5;
/* phones get a finer buffer: the same 2.5 would leave the monitor glass only
   ~100 px wide, too few to read the on-screen message. The model canvas reads
   this too, so the monitor and the background keep the same dot size. */
const NARROW_SCALE = 1.5;
/* phones also draw the background at half rate and with fewer noise octaves:
   it is the one full-screen pass, and a phone GPU has the least headroom. The
   monitor glass shows the same field, so it reads the same octave count. */
export const NARROW_FPS = 30;
/* the one definition of "phone width", shared by every responsive decision */
export const isNarrow = () => typeof window !== 'undefined' && window.innerWidth < 700;
export const getNoiseOctaves = () => (isNarrow() ? 3 : 5);
export const getRenderScale = () => (isNarrow() ? NARROW_SCALE : RENDER_SCALE);
/* scroll distance (in viewport heights) over which uScroll goes 0 → 1 */
const SCROLL_SPAN = 0.9;
/* how much of the screen height the return travels (see `returnTo`) */
const RETURN_SPAN = 0.8;
/* per-frame smoothing toward the target scroll value */
const SCROLL_LERP = 0.12;

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform float uScroll; // 0 at top -> 1 once the hero is scrolled past
uniform float uRaster; // how dark the alternate columns of the 2px raster go
uniform float uShape;  // 1 = full figure, 0 = haze only
uniform float uOct;    // fbm octaves: 5 on desktop, fewer on phones
uniform vec2  uTrail[6]; // pointer chain, 0..1 across the viewport, y up
uniform float uMouseStr; // push strength, 0 = off
uniform float uMouseClr; // how completely the field is cleared under it
uniform vec3  uC0;     // background
uniform vec3  uC1;     // faint
uniform vec3  uC2;     // mid
uniform vec3  uC3;     // hot

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    if (float(i) >= uOct) break;
    v += a * noise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  /* fewer octaves sum to less than five do: rescale so the haze keeps its
     brightness. At the full five this is exactly 1, so desktop is unchanged. */
  return uOct >= 5.0 ? v : v * (0.96875 / (1.0 - exp2(-uOct)));
}

/* Bayer 8x8 threshold, built recursively from the 2x2 base. */
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main() {
  vec2 pc = gl_FragCoord.xy;
  vec2 q = (pc - 0.5 * uRes) / uRes.y;

  /* pointer: the field is read from nearer the pointer chain (so it is
     shoved outward) and cleared completely under it. The chain lags the
     cursor, so the hole opens fast and closes slowly behind it. */
  vec2 disp = vec2(0.0);
  float clr = 0.0;
  /* uniform branches: every pixel takes the same path, so skipping work that
     cannot show costs nothing and saves it on the whole screen */
  if (uMouseStr > 0.0 || uMouseClr > 0.0) {
    for (int i = 0; i < 6; i++) {
      vec2 mi = (uTrail[i] * uRes - 0.5 * uRes) / uRes.y;
      vec2 di = q - mi;
      float fi = exp(-dot(di, di) * 128.0) * (1.0 - float(i) * 0.12);
      disp += di * fi;
      clr = max(clr, fi);
    }
    q -= disp * uMouseStr * 0.2;
  }

  float sc = smoothstep(0.0, 1.0, uScroll);
  float t = uTime * 0.14;

  /* scroll pushes the camera into the figure and twists it */
  q *= mix(1.18, 0.72, sc);
  q = rot(t * 0.22 + sc * 0.5) * q;

  float r = length(q);
  float ang = atan(q.y, q.x);

  /* spiral arms: the angle is twisted by the radius, so each lobe curls
     as it moves outward. Two counter-rotating families + a breathing ring. */
  float f = 0.0;
  if (uShape > 0.0) {
    float warp = fbm(q * 2.6 + t) * 2.4;
    f = max(f, pow(abs(cos(ang * 5.0 - r * 9.0 + warp * 0.6 + t * 0.8)), 4.0)  * exp(-r * 1.6));
    f = max(f, pow(abs(cos(ang * 2.0 + r * 5.0 - warp       - t * 0.5)), 10.0) * exp(-r * 2.4));
    float ring = smoothstep(0.035, 0.0, abs(r - 0.32 - 0.03 * sin(t * 3.0 + ang * 4.0)));
    f = max(f, ring * 0.8);
    f *= uShape;
    /* core bloom */
    f += exp(-r * 5.0) * 0.55 * uShape;
  }

  /* drifting haze; with no figure the haze carries the dither */
  f += fbm(q * 3.0 - t * 0.5) * (0.13 + 0.5 * (1.0 - uShape)) * exp(-r * 1.1);
  f *= 1.0 - clamp(clr * uMouseClr * 1.2, 0.0, 1.0);

  /* scroll dissolve: thin the field and eat it with fine noise */
  if (sc > 0.0) {
    f *= 1.0 - sc * 0.45;
    f -= sc * fbm(q * 26.0 + t) * 0.3;
  }
  f = clamp(f, 0.0, 1.0);

  /* ordered dither: quantise the field through the Bayer threshold */
  float levels = 5.0;
  float d = bayer8(pc) - 0.5;
  float fq = clamp(floor(f * levels + d) / (levels - 1.0), 0.0, 1.0);

  vec3 col = uC0;
  col = mix(col, uC1, smoothstep(0.02, 0.40, fq));
  col = mix(col, uC2, smoothstep(0.34, 0.78, fq));
  col = mix(col, uC3, smoothstep(0.82, 0.99, fq));

  /* faint 2px vertical raster */
  col *= mix(uRaster, 1.0, step(0.5, fract(pc.x * 0.5)));

  gl_FragColor = vec4(col, 1.0);
}
`;

/* Resolve a CSS token to 0..1 rgb. Going through a throwaway element makes
   the browser flatten any var() chain / color syntax to rgb() for us. */
export function tokenRgb(token: string): [number, number, number] {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const m = getComputedStyle(probe).color.match(/[\d.]+/g);
  probe.remove();
  const [r = 0, g = 0, b = 0] = (m ?? []).map(Number);
  return [r / 255, g / 255, b / 255];
}

export function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.error('DitherField shader:', gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export function DitherField({
  shape = 1,
  returnTo,
}: {
  shape?: number;
  /* id of the element where the haze comes back: the scroll dissolve is undone
     while that element's top travels from the bottom of the screen to its
     top fifth, so the field is whole again when the section is in place */
  returnTo?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const opts = { alpha: false, antialias: false };
    const gl = (canvas.getContext('webgl', opts) ??
      canvas.getContext('experimental-webgl', opts)) as WebGLRenderingContext | null;
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('DitherField link:', gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    /* one oversized triangle covering the whole viewport */
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u('uRes');
    const uTime = u('uTime');
    const uScroll = u('uScroll');
    const uTrail = u('uTrail');
    const uMouseClr = u('uMouseClr');
    const uOct = u('uOct');
    const uMouseStr = u('uMouseStr');
    const unsubscribeMouse = subscribeMouse();
    gl.uniform1f(u('uShape'), shape);

    const applyPalette = (theme: Theme) => {
      const [c0, c1, c2, c3] = fieldPalette(theme);
      gl.uniform3fv(u('uC0'), c0);
      gl.uniform3fv(u('uC1'), c1);
      gl.uniform3fv(u('uC2'), c2);
      gl.uniform3fv(u('uC3'), c3);
      /* on paper the same raster would read as stripes: keep it a whisper */
      gl.uniform1f(u('uRaster'), theme === 'light' ? 0.95 : 0.86);
    };
    applyPalette(getTheme());
    const unsubscribeTheme = onThemeChange(applyPalette);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const scale = getRenderScale();
      canvas.width = Math.max(1, Math.round(canvas.clientWidth / scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight / scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uOct, getNoiseOctaves());
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let scroll = 0;
    let lastDraw = 0;
    const start = performance.now();

    const frame = (now: number) => {
      /* half rate on phones: skip the frame (a 60 Hz display delivers one every
         16.7 ms; the 1 ms of slack keeps jitter from dropping a draw) */
      if (getRenderScale() !== RENDER_SCALE && now - lastDraw < 1000 / NARROW_FPS - 1) {
        raf = requestAnimationFrame(frame);
        return;
      }
      lastDraw = now;
      const vh = window.innerHeight;
      let target = Math.min(window.scrollY / (vh * SCROLL_SPAN), 1);
      const anchor = returnTo ? document.getElementById(returnTo) : null;
      if (anchor) {
        const back = (vh - anchor.getBoundingClientRect().top) / (vh * RETURN_SPAN);
        target *= 1 - Math.min(Math.max(back, 0), 1);
      }
      scroll += (target - scroll) * SCROLL_LERP;
      /* land exactly on the target so the shader's scroll branch can switch off */
      if (Math.abs(target - scroll) < 0.0005) scroll = target;
      gl.uniform1f(uTime, reduceMotion ? 0 : (now - start) / 1000);
      gl.uniform1f(uScroll, scroll);
      const m = readMouse(now);
      gl.uniform2fv(uTrail, m.trail);
      gl.uniform1f(uMouseClr, reduceMotion ? 0 : m.clear);
      gl.uniform1f(uMouseStr, reduceMotion ? 0 : m.strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    /* no point burning the GPU on a hidden tab */
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      unsubscribeMouse();
      unsubscribeTheme();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [shape, returnTo]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
        display: 'block',
        imageRendering: 'pixelated',
      }}
    />
  );
}
