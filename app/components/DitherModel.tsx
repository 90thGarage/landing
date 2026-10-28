'use client';

/* ──────────────────────────────────────────────────────────────────
   DITHER MODEL — a glTF model whose material is replaced by a custom
   shader: simple lambert + rim light, quantised through a Bayer 8x8
   matrix and mapped onto the design-token palette. Same look as
   <DitherField>, but the "field" is real lit geometry.

   The canvas renders at 1/RENDER_SCALE resolution (r3f `dpr`) and CSS
   scales it back up with `image-rendering: pixelated`, so gl_FragCoord
   is already in "big pixel" units and the Bayer grid lines up.

   Scroll drives the model (rotation / position / scale) and a dissolve
   uniform, smoothed with the same lerp as the background field.
   ────────────────────────────────────────────────────────────────── */

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  Box3,
  Color,
  Group,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector3,
  Vector4,
  type Object3D,
} from 'three';
import {
  getNoiseOctaves,
  getRenderScale,
  isNarrow,
} from './DitherField';
import { CrtParts } from './CrtParts';
import { MONITOR_REST_OFFSET, MONITOR_REST_OFFSET_NARROW, PC_EXTENT_X } from './crtPartsConfig';
import { CrtSign } from './CrtSign';
import {
  HINT_DELAY_MS,
  TYPE_MS,
  TYPE_TOTAL,
  createCrtMessage,
  type SignStage,
} from './crtMessage';
import { TRAIL_LENGTH, readMouse, subscribeMouse } from './ditherMouse';
import { addEdgeLines, updateEntryLines } from './entryLines';
import { modelPalette } from './palette';
import { getTheme, onThemeChange, type Theme } from './theme';
import { assetLoaded, entry } from './entryStore';

const MODEL_URL = '/models/crt.glb';
/* scroll phases, in viewport heights:
   0 → APPROACH_END   the monitor turns to face the screen and moves closer
   → HOLD_END         it holds, the sign is readable on the glass
   → LEAVE_END        it rises out of frame and the next section arrives */
const APPROACH_END = 1.0;
const HOLD_END = 1.25;
const LEAVE_END = 2.3;
/* resting pose: turned this many radians away from facing the camera */
const REST_YAW = 0.7;
const CLOSE_SCALE = 1.2;
/* the finished PC is lifted this much (rig units) so the case, keyboard and
   mouse below the monitor stay in frame; it ramps in with the approach */
const FINAL_LIFT = 0.6;
/* the screen powers on over this span of the approach (scroll, in viewport
   heights); the sign starts typing the moment it is fully lit */
const POWER_START = 0.4;
const POWER_END = 0.95;
/* the monitor is shrunk, never grown, until it fits this share of the
   viewport at its closest — what keeps it whole on portrait phones */
const FIT_W = 0.88;
const FIT_H = 0.85;
/* the whole PC, at every stage, is drawn at this share of the size it would
   otherwise fill the screen with */
const OVERALL_SCALE = 0.8;
const SCROLL_LERP = 0.12;
/* once the monitor has left (LEAVE_END) and the page is scrolled this far past,
   the model canvas stops rendering — nothing of it is on screen. It restarts as
   soon as the page scrolls back above RESUME_AT. The gap between the two keeps
   it from flapping at the boundary. */
const PAUSE_AT = LEAVE_END + 0.2;
const RESUME_AT = LEAVE_END + 0.15;
/* world height the model is normalised to */
const MODEL_HEIGHT = 1.84;

const VERT = `
varying vec3 vN;
varying vec3 vV;
varying vec3 vW;
varying vec3 vLocal;
void main() {
  vLocal = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAG = `
precision highp float;

uniform float uTime;
uniform float uScroll;
uniform float uScreen; // 1 on the CRT glass: shows the same field as the page background
uniform vec2  uRes;    // drawing-buffer size, for background-matching screen coords
uniform vec2  uTrail[6]; // pointer chain, 0..1 across the viewport, y up
uniform float uMouseStr; // push strength, 0 = off
uniform float uMouseClr; // how completely the field is cleared under it
uniform float uPower;    // CRT power-on, 0 = off, 1 = fully lit
uniform float uOct;      // fbm octaves, same as the background so the glass matches it
uniform sampler2D uMsg;   // on-screen message atlas: R box, G box text, B light text
uniform float uMsgOn;     // message visibility, 0..1
uniform vec4  uMsgRect;   // the glass on screen, in drawing-buffer pixels: x, y (bottom-left), w, h
uniform vec3  uGlassMin;  // glass bounding box, in the mesh's local space
uniform vec3  uGlassSize;
uniform vec3  uAxisV;     // one-hot: which local axis runs up the screen
uniform vec3  uAxisH;     // one-hot: which one runs across it
uniform float uReveal;   // entrance: 0 = nothing filled in, 1 = the finished model
uniform float uPix;      // size of one dither dot in drawing-buffer pixels (1 = the buffer is already low-res)
uniform vec3  uC0;
uniform vec3  uC1;
uniform vec3  uC2;
uniform vec3  uC3;

varying vec3 vN;
varying vec3 vV;
varying vec3 vW;
varying vec3 vLocal;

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

float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  /* entrance: the model fills in pixel by pixel, from the bottom of the screen up;
     what is not filled yet is left empty for the line work to show through */
  if (uReveal < 1.0) {
    vec2 rp = floor(gl_FragCoord.xy / uPix);
    float th = hash(rp) * 0.55 + (1.0 - clamp(gl_FragCoord.y / uRes.y, 0.0, 1.0)) * 0.45;
    if (th >= uReveal) discard;
  }

  vec3 n = normalize(vN);
  vec3 v = normalize(vV);
  float sc = smoothstep(0.0, 1.0, uScroll);
  float t = uTime * 0.5;

  /* a key light that slowly orbits the model */
  vec3 L = normalize(vec3(sin(t) * 0.9, 0.7, cos(t) * 0.9 + 0.5));
  float lam = max(dot(n, L), 0.0);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);

  float lum = 0.14 + 0.72 * lam + 0.55 * rim;

  /* flat faces get one constant light value, which quantises to a single
     flat colour — a world-space gradient + noise gives the Bayer something
     to break up on every face */
  lum += 0.28 * smoothstep(-1.8, 1.8, vW.y);
  lum += (noise(vW.xy * 2.2 + vW.z * 1.3 + t) - 0.5) * 0.28;

  /* the glass shows the very same haze <DitherField> paints behind the page:
     same screen-space coordinates, same fbm, same time scale. The monitor
     reads as a window onto the background, so the dither is identical. */
  if (uScreen > 0.5) {
    vec2 q = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
    /* same pointer chain as <DitherField>, in the same coordinates */
    vec2 disp = vec2(0.0);
    float clr = 0.0;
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
    float r = length(q);
    float bt = uTime * 0.14;
    float fieldLum = fbm(q * 3.0 - bt * 0.5) * 0.63 * exp(-r * 1.1) * (1.0 - clamp(clr * uMouseClr * 1.2, 0.0, 1.0));

    /* CRT power-on in glass-local coordinates: a bright line draws across the
       middle, then opens up and down until the screen is full, with a flicker
       that settles. Everything still goes through the Bayer pipeline below. */
    vec3 rel = vLocal - uGlassMin;
    float gu = dot(rel, uAxisH) / dot(uGlassSize, uAxisH) - 0.5;
    float gv = dot(rel, uAxisV) / dot(uGlassSize, uAxisV) - 0.5;
    float live = step(0.001, uPower);
    float lineW = smoothstep(0.0, 0.3, uPower);
    float open = smoothstep(0.3, 0.85, uPower);
    float on = smoothstep(0.85, 1.0, uPower);
    float halfV = 0.006 + 0.5 * open;
    float inH = step(abs(gu), 0.5 * lineW + 0.001);
    float mask = inH * step(abs(gv), halfV) * live;
    float flick = mix(0.55 + 0.45 * hash(vec2(floor(uTime * 24.0), 3.0)), 1.0, on);
    float beam = mask * (1.0 - open);
    float front = inH * live * smoothstep(0.05, 0.0, abs(abs(gv) - halfV)) * (1.0 - on);
    float offLum = 0.1 * (0.5 + noise(gl_FragCoord.xy * 0.03 + t)) * (1.0 - open);

    /* the tube's own look, same as the TV further down the page: scanlines, a
       little live snow, darker corners, and a flash while the picture opens.
       Applied to the haze only; the message below is drawn over all of it. */
    float tube = fieldLum;
    tube *= 0.8 + 0.2 * step(0.5, fract(gl_FragCoord.y * 0.5));
    tube *= 1.0 - 0.45 * clamp(dot(vec2(gu, gv), vec2(gu, gv)) * 1.6, 0.0, 1.0);
    tube += (hash(gl_FragCoord.xy + floor(uTime * 30.0)) - 0.5) * 0.07 * on;
    tube = max(tube, 0.0);

    lum = max(max(mask * tube * flick, beam), front * 0.8);
    lum += (1.0 - on) * mask * 0.3;
    lum = max(lum, offLum * (1.0 - mask));

    /* on-screen message: the atlas has one texel per screen pixel, so it is read
       by pixel offset from the glass's on-screen corner, not by glass uv — no
       resampling, every letter lands exactly as drawn. Light text sits on the
       dark glass; the box is a filled panel (with faint drifting bands, like the
       interference in a photographed CRT) and its text is dark. Text channels are
       0 or 1, so letters stay solid and only the box fill is dithered. */
    vec2 mp = floor(gl_FragCoord.xy - uMsgRect.xy);
    vec3 msg = vec3(0.0);
    if (mp.x >= 0.0 && mp.y >= 0.0 && mp.x < uMsgRect.z && mp.y < uMsgRect.w) {
      msg = texture2D(uMsg, (mp + 0.5) / uMsgRect.zw).rgb * uMsgOn;
    }
    float bands = 0.5 + 0.5 * sin((gl_FragCoord.x * 0.9 + gl_FragCoord.y * 0.5) * 0.16 + uTime * 0.8);
    float boxLum = mix(0.74 + 0.1 * bands, 0.0, msg.g);
    lum = mix(lum, boxLum, msg.r);
    lum = max(lum, msg.b);
  }

  /* scroll dissolve: thin the light and eat it with fine screen noise */
  lum *= 1.0 - sc * 0.3;
  lum -= sc * noise(gl_FragCoord.xy * 0.35 + uTime) * 0.55;
  lum = clamp(lum, 0.0, 1.0);

  float levels = 5.0;
  float d = bayer8(floor(gl_FragCoord.xy / uPix)) - 0.5;
  float fq = clamp(floor(lum * levels + d) / (levels - 1.0), 0.0, 1.0);

  vec3 col = uC0;
  col = mix(col, uC1, smoothstep(0.02, 0.40, fq));
  col = mix(col, uC2, smoothstep(0.34, 0.78, fq));
  col = mix(col, uC3, smoothstep(0.82, 0.99, fq));

  /* the same faint 2px vertical raster the background carries */
  if (uScreen > 0.5) {
    col *= mix(0.86, 1.0, step(0.5, fract(gl_FragCoord.x * 0.5)));
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

/* The palette uniforms for a theme (see palette.ts). */
export function applyModelPalette(material: ShaderMaterial, theme: Theme) {
  const [c0, c1, c2, c3] = modelPalette(theme);
  const set = (u: { value: Color }, rgb: [number, number, number]) => u.value.setRGB(rgb[0], rgb[1], rgb[2]);
  set(material.uniforms.uC0, c0);
  set(material.uniforms.uC1, c1);
  set(material.uniforms.uC2, c2);
  set(material.uniforms.uC3, c3);
}

/* One dither material. `screen` 1 is the CRT glass, 0 the body. */
export function createDitherMaterial(screen: number) {
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uScreen: { value: screen },
      uRes: { value: new Vector2(1, 1) },
      uTrail: { value: Array.from({ length: TRAIL_LENGTH }, () => new Vector2(0.5, 0.5)) },
      uMouseStr: { value: 0 },
      uMouseClr: { value: 0 },
      uPower: { value: 0 },
      uMsg: { value: null as Texture | null },
      uMsgOn: { value: 0 },
      uOct: { value: 5 },
      uMsgRect: { value: new Vector4(0, 0, 1, 1) },
      uGlassMin: { value: new Vector3() },
      uGlassSize: { value: new Vector3(1, 1, 1) },
      uAxisV: { value: new Vector3(0, 1, 0) },
      uAxisH: { value: new Vector3(1, 0, 0) },
      uPix: { value: 1 },
      uReveal: { value: 1 },
      uC0: { value: new Color() },
      uC1: { value: new Color() },
      uC2: { value: new Color() },
      uC3: { value: new Color() },
    },
  });
  applyModelPalette(material, getTheme());
  return material;
}

function useDitherMaterials() {
  const materials = useMemo(
    () => ({ body: createDitherMaterial(0), screen: createDitherMaterial(1) }),
    [],
  );
  useEffect(() => {
    const off = onThemeChange((theme) => {
      applyModelPalette(materials.body, theme);
      applyModelPalette(materials.screen, theme);
    });
    return () => {
      off();
      materials.body.dispose();
      materials.screen.dispose();
    };
  }, [materials]);
  return materials;
}

type DitherMaterials = ReturnType<typeof useDitherMaterials>;

const unit = (i: number) => new Vector3(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0);

function Model({
  materials,
  reduceMotion,
  onStage,
}: {
  materials: DitherMaterials;
  reduceMotion: boolean;
  onStage: (stage: SignStage) => void;
}) {
  const { scene } = useGLTF(MODEL_URL);
  const group = useRef<Group>(null);
  const monitor = useRef<Group>(null);
  const progress = useRef(0);
  const lastStage = useRef<SignStage>('hidden');
  const readingSince = useRef<number | null>(null);
  const message = useMemo(() => createCrtMessage(), []);
  useEffect(() => () => message.dispose(), [message]);
  const uniforms = useRef([materials.body.uniforms, materials.screen.uniforms]);

  /* swap every mesh material for the dither one, centre the model, scale it
     to MODEL_HEIGHT, and work out which way the glass faces so "front" does
     not depend on how the file was exported */
  const { offset, scale, facing, glass, axes, baseWidth } = useMemo(() => {
    let glassMesh: Mesh | null = null;
    scene.traverse((o: Object3D) => {
      if (!(o as Mesh).isMesh) return;
      const isGlass = o.name.toLowerCase().includes('glass');
      (o as Mesh).material = isGlass ? materials.screen : materials.body;
      if (isGlass) glassMesh = o as Mesh;
    });
    addEdgeLines(scene);
    scene.updateMatrixWorld(true);
    const box = new Box3().setFromObject(scene);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const s = MODEL_HEIGHT / size.y;

    let yaw = 0;
    let axes = { min: new Vector3(), size: new Vector3(1, 1, 1), v: unit(1), h: unit(0) };
    const gm = glassMesh as Mesh | null;
    if (gm) {
      const gc = new Box3().setFromObject(gm).getCenter(new Vector3());
      const dir = gc.sub(center);
      yaw = -Math.atan2(dir.x, dir.z);
      gm.geometry.computeBoundingBox();
      const gb = gm.geometry.boundingBox as Box3;
      const gs = gb.getSize(new Vector3());
      /* the screen plane is the two longest local axes; whichever of them
         points most upward in the world is "vertical" for the power-on */
      const ext = [gs.x, gs.y, gs.z];
      const [a, b] = [0, 1, 2].sort((i, j) => ext[j] - ext[i]);
      const up = (i: number) => Math.abs(unit(i).transformDirection(gm.matrixWorld).y);
      const [vi, hi] = up(a) >= up(b) ? [a, b] : [b, a];
      axes = { min: gb.min.clone(), size: gs, v: unit(vi), h: unit(hi) };
    }
    return {
      offset: center.multiplyScalar(-s),
      scale: s,
      facing: yaw,
      glass: gm,
      axes,
      baseWidth: Math.max(size.x, size.z) * s,
    };
  }, [scene, materials]);

  const corner = useMemo(() => new Vector3(), []);

  useEffect(() => subscribeMouse(), []);
  useEffect(() => {
    assetLoaded('crt');
  }, []);

  /* resume rendering when the visitor scrolls back up into the monitor's range;
     pausing itself happens in the frame loop below */
  const setFrameloop = useThree((s) => s.setFrameloop);
  const getState = useThree((s) => s.get);
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY / window.innerHeight < RESUME_AT && getState().frameloop === 'never') {
        setFrameloop('always');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [getState, setFrameloop]);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const time = reduceMotion ? 0 : state.clock.elapsedTime;

    const target = window.scrollY / window.innerHeight;
    progress.current += (target - progress.current) * SCROLL_LERP;
    const p = progress.current;
    /* both the eased and the real position are past the point: the monitor is
       long gone, so draw this last frame and stop */
    if (p > PAUSE_AT && target > PAUSE_AT) state.setFrameloop('never');
    const approach = MathUtils.smoothstep(p, 0, APPROACH_END);
    const leave = MathUtils.smoothstep(p, HOLD_END, LEAVE_END);

    const power = reduceMotion ? 1 : MathUtils.smoothstep(p, POWER_START, POWER_END);
    const { width, height } = state.gl.domElement;
    const m = readMouse(performance.now());
    updateEntryLines(entry.reveal);
    for (const u of uniforms.current) {
      u.uReveal.value = entry.reveal;
      u.uTime.value = time;
      u.uScroll.value = leave;
      u.uRes.value.set(width, height);
      for (let i = 0; i < TRAIL_LENGTH; i++) {
        u.uTrail.value[i].set(m.trail[i * 2], m.trail[i * 2 + 1]);
      }
      u.uMouseStr.value = reduceMotion ? 0 : m.strength;
      u.uMouseClr.value = reduceMotion ? 0 : m.clear;
      u.uPower.value = power;
      u.uOct.value = getNoiseOctaves();
      u.uGlassMin.value.copy(axes.min);
      u.uGlassSize.value.copy(axes.size);
      u.uAxisV.value.copy(axes.v);
      u.uAxisH.value.copy(axes.h);
      u.uMsg.value = message.texture;
    }

    /* no idle motion: the pose only changes with the scroll */
    /* the rig carries the whole PC; the monitor's own facing correction is a
       fixed inner rotation, so its combined pose is unchanged */
    g.rotation.y = (1 - approach) * REST_YAW;
    g.rotation.x = (1 - approach) * 0.08;
    /* never fully still: past the approach the monitor keeps creeping up and
       closer, then the leave takes over — so the scroll always has motion */
    const creep = MathUtils.clamp(p - APPROACH_END, 0, 1);
    g.position.y = creep * 0.2 + leave * 5.5 + FINAL_LIFT * OVERALL_SCALE * approach;
    const cam = state.camera as PerspectiveCamera;
    const visH = 2 * cam.position.z * Math.tan(MathUtils.degToRad(cam.fov / 2));
    const visW = visH * (state.size.width / state.size.height);
    const closest = CLOSE_SCALE * 1.03;
    /* size to the whole PC, not just the monitor: the case and keyboard are wider */
    const halfL = Math.max(baseWidth / 2, -PC_EXTENT_X[0]);
    const halfR = Math.max(baseWidth / 2, PC_EXTENT_X[1]);
    const fit = Math.min(
      1,
      (visW * FIT_W) / ((halfL + halfR) * closest),
      (visH * FIT_H) / (MODEL_HEIGHT * closest),
    );
    const rigScale = fit * OVERALL_SCALE * MathUtils.lerp(1, CLOSE_SCALE, approach) * (1 + creep * 0.03);
    g.scale.setScalar(rigScale);
    /* when the width is what limits the size (phones, narrow windows), slide the
       rig so the middle of the whole PC, not of the monitor, sits mid-screen. On
       a wide screen fit stays 1, the shift is 0, and the monitor stays centred. */
    g.position.x = -((halfR - halfL) / 2) * rigScale * MathUtils.clamp((1 - fit) * 4, 0, 1);
    /* the monitor alone starts up-left and settles to centre with the approach */
    const rest = 1 - approach;
    const xSpread = MathUtils.clamp(visW / 8, 0.3, 1);
    if (isNarrow()) {
      monitor.current?.position.set(
        MONITOR_REST_OFFSET_NARROW[0] * rest,
        MONITOR_REST_OFFSET_NARROW[1] * rest,
        MONITOR_REST_OFFSET_NARROW[2] * rest,
      );
    } else {
      monitor.current?.position.set(
        MONITOR_REST_OFFSET[0] * rest * xSpread,
        MONITOR_REST_OFFSET[1] * rest,
        MONITOR_REST_OFFSET[2] * rest * xSpread,
      );
    }
    g.updateMatrixWorld(true);

    /* the message lives in a texture sized to the glass as it lands on screen
       (in drawing-buffer pixels), so one texel is one dither cell */
    const bb = glass?.geometry.boundingBox;
    const visible =
      MathUtils.smoothstep(p, POWER_END - 0.05, POWER_END) *
      (1 - MathUtils.smoothstep(p, HOLD_END, HOLD_END + 0.35));
    const stage: SignStage = p >= POWER_END && p < HOLD_END + 0.35 ? 'reading' : 'hidden';
    if (stage !== lastStage.current) {
      lastStage.current = stage;
      onStage(stage);
    }
    for (const u of uniforms.current) u.uMsgOn.value = stage === 'reading' ? visible : 0;

    if (stage === 'reading' && glass && bb) {
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (let i = 0; i < 8; i++) {
        corner
          .set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z)
          .applyMatrix4(glass.matrixWorld)
          .project(state.camera);
        const px = (corner.x * 0.5 + 0.5) * state.size.width;
        const py = (1 - (corner.y * 0.5 + 0.5)) * state.size.height;
        x0 = Math.min(x0, px);
        x1 = Math.max(x1, px);
        y0 = Math.min(y0, py);
        y1 = Math.max(y1, py);
      }
      /* the glass on screen, snapped to whole drawing-buffer pixels. gl_FragCoord
         counts from the bottom-left, the projection from the top-left. */
      const dpr = state.gl.getPixelRatio();
      const bx0 = Math.round(x0 * dpr);
      const bx1 = Math.round(x1 * dpr);
      const byTop = Math.round(y0 * dpr);
      const byBottom = Math.round(y1 * dpr);
      const rw = bx1 - bx0;
      const rh = byBottom - byTop;
      for (const u of uniforms.current) {
        u.uMsgRect.value.set(bx0, state.gl.domElement.height - byBottom, rw, rh);
      }

      const now = performance.now();
      if (readingSince.current === null) readingSince.current = now;
      const elapsed = now - readingSince.current;
      const typed = reduceMotion ? TYPE_TOTAL : Math.min(TYPE_TOTAL, Math.floor(elapsed / TYPE_MS));
      const idle = reduceMotion ? elapsed : elapsed - TYPE_TOTAL * TYPE_MS;
      message.draw({
        w: rw,
        h: rh,
        typed,
        hint: typed >= TYPE_TOTAL && idle >= HINT_DELAY_MS,
        blink: reduceMotion || Math.floor(now / 450) % 2 === 0,
        bounce: reduceMotion ? 0 : Math.floor(now / 400) % 2,
      });
    } else {
      readingSince.current = null;
    }
  });

  return (
    <group ref={group}>
      <group ref={monitor}>
        <group rotation={[0, facing, 0]}>
          <group position={offset} scale={scale}>
            <primitive object={scene} />
          </group>
        </group>
      </group>
      <CrtParts material={materials.body} progress={progress} reduceMotion={reduceMotion} />
    </group>
  );
}

function Scene({
  onStage,
  reduceMotion,
}: {
  onStage: (stage: SignStage) => void;
  reduceMotion: boolean;
}) {
  const materials = useDitherMaterials();
  return (
    <Suspense fallback={null}>
      <Model materials={materials} reduceMotion={reduceMotion} onStage={onStage} />
    </Suspense>
  );
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function subscribeResize(cb: () => void) {
  window.addEventListener('resize', cb);
  return () => window.removeEventListener('resize', cb);
}

export function DitherModel() {
  const [stage, setStage] = useState<SignStage>('hidden');
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const renderScale = useSyncExternalStore(subscribeResize, getRenderScale, () => 2.5);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      <div aria-hidden style={{ position: 'absolute', inset: 0 }}>
        <Canvas
          dpr={1 / renderScale}
          camera={{ position: [0, 0.4, 8], fov: 32 }}
          gl={{ antialias: false, alpha: true }}
          style={{ imageRendering: 'pixelated' }}
        >
          <Scene onStage={setStage} reduceMotion={reduceMotion} />
        </Canvas>
      </div>
      {/* the visible message is drawn into the glass; this is its screen-reader twin */}
      <CrtSign stage={stage} />
    </div>
  );
}

useGLTF.preload(MODEL_URL);
