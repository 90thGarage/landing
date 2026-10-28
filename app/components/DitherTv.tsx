'use client';

/* ──────────────────────────────────────────────────────────────────
   DITHER TV — the retro CRT television, facing the camera, drawn with the same
   dither shader as the PC at the top of the page. Its screen is a curved
   glass showing the projects as CRT pictures (see crtFilter). As on the old
   preview frame, each project is cut down to its own row: it shows only where
   its row is behind the screen, so two projects share the glass mid-handoff.
   The TV itself never turns; it just rides the scroll like the frame did.
   It powers on as it rises into view (`power`, driven by the list): a bright
   line draws across the screen, opens up and down, and settles into a black
   screen that is already running the CRT look.

   The canvas is full resolution (the screen has to stay legible); the body's
   dither dots are made the size of the page background's through `uPix`.
   ────────────────────────────────────────────────────────────────── */

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  Box3,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector3,
  type Object3D,
} from 'three';
import { getRenderScale } from './DitherField';
import { applyModelPalette, createDitherMaterial } from './DitherModel';
import { onThemeChange } from './theme';
import { crtCanvas } from './crtFilter';

const MODEL_URL = '/models/tv.glb';
/* the file is authored with the screen on +X; this turns it toward the camera */
const FACE_CAMERA = -Math.PI / 2;
/* the screen's extents in the mesh's own space, and how far it bulges */
const SCREEN = { yMin: -0.2553, yMax: 0.2553, zMin: -0.3315, zMax: 0.3315, xEdge: -0.039, bulge: 0.06 };
const TEX_W = 512;
const TEX_H = Math.round((TEX_W * (SCREEN.yMax - SCREEN.yMin)) / (SCREEN.zMax - SCREEN.zMin));
const MODEL_HEIGHT = 1.8;
/* node names in the file: the black screen and the glass pane laid over it */
const SCREEN_NODE = 'Object_7';
const PANE_NODE = 'Object_9';
/* the most projects the screen shader can hold at once */
const MAX_ROWS = 8;

const SCREEN_VERT = `
varying vec2 vUv;
varying vec3 vN;
varying vec3 vV;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SCREEN_FRAG = `
precision highp float;
uniform sampler2D uAtlas; // every project's picture, stacked top to bottom
uniform float uCount;
uniform vec2  uRows[${MAX_ROWS}]; // per project: where it shows, as a share of the screen height from the top
uniform float uPower;    // 0 = off, 1 = fully on
uniform float uLines;    // scanlines across the screen
uniform float uTime;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vV;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

void main() {
  float fromTop = 1.0 - vUv.y;

  /* what the tube shows once it is on: black, but live. Scanlines, a little
     snow, a faint glow in the middle; the project pictures carry their own
     CRT treatment baked in */
  vec3 lit = vec3(0.04 + 0.035 * (1.0 - smoothstep(0.0, 0.75, distance(vUv, vec2(0.5)))));
  lit += (hash(gl_FragCoord.xy + floor(uTime * 60.0)) - 0.5) * 0.05;
  lit *= 0.78 + 0.22 * step(0.5, fract(vUv.y * uLines * 0.5));
  for (int i = 0; i < ${MAX_ROWS}; i++) {
    if (float(i) >= uCount) break;
    if (fromTop >= uRows[i].x && fromTop <= uRows[i].y) {
      lit = texture2D(uAtlas, vec2(vUv.x, 1.0 - (float(i) + fromTop) / uCount)).rgb;
    }
  }

  /* faint flicker, like the phosphor never quite holding still */
  lit *= 0.97 + 0.03 * hash(vec2(floor(uTime * 50.0), 1.0));

  /* power-on: a bright line draws across the middle, then opens up and down
     until the screen is full, flickering until it settles */
  float gu = vUv.x - 0.5;
  float gv = vUv.y - 0.5;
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

  vec3 off = vec3(0.025);
  vec3 col = mix(off, lit * flick, mask);
  col += (1.0 - on) * mask * 0.3; /* the flash while it opens */
  col = max(col, vec3(beam + front * 0.8));

  /* glass: a soft glare in the upper left, darker where the surface turns away */
  float facing = max(dot(normalize(vN), normalize(vV)), 0.0);
  col *= 0.7 + 0.3 * facing;
  col += 0.07 * smoothstep(0.7, 0.0, distance(vUv, vec2(0.22, 0.82))) * facing;

  gl_FragColor = vec4(col, 1.0);
}
`;

/* a dense pillow-shaped patch in the mesh's local space, uv across it */
function screenGeometry() {
  const nx = 48;
  const ny = 36;
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      const v = j / ny;
      const du = 2 * u - 1;
      const dv = 2 * v - 1;
      pos.push(
        SCREEN.xEdge + SCREEN.bulge * (1 - du * du) * (1 - dv * dv),
        SCREEN.yMin + v * (SCREEN.yMax - SCREEN.yMin),
        SCREEN.zMax - u * (SCREEN.zMax - SCREEN.zMin),
      );
      uvs.push(u, v);
    }
  }
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function Tv({
  atlas,
  count,
  edges,
  power,
  reduceMotion,
  rectRef,
}: {
  atlas: Texture | null;
  count: number;
  edges: RefObject<number[][]>;
  power: RefObject<number>;
  reduceMotion: boolean;
  rectRef: RefObject<ScreenRect>;
}) {
  const { scene } = useGLTF(MODEL_URL);
  const bodyMat = useMemo(() => createDitherMaterial(0), []);
  const screenMat = useMemo(() => {
    return new ShaderMaterial({
      vertexShader: SCREEN_VERT,
      fragmentShader: SCREEN_FRAG,
      side: DoubleSide,
      uniforms: {
        uAtlas: { value: null as Texture | null },
        uCount: { value: 0 },
        uRows: { value: Array.from({ length: MAX_ROWS }, () => new Vector2(2, 2)) },
        uPower: { value: 0 },
        uLines: { value: TEX_H / 3 },
        uTime: { value: 0 },
      },
    });
  }, []);
  useEffect(() => {
    const off = onThemeChange((theme) => applyModelPalette(bodyMat, theme));
    return () => {
      off();
      bodyMat.dispose();
      screenMat.dispose();
    };
  }, [bodyMat, screenMat]);

  const { model, screenMesh, offset, scale } = useMemo(() => {
    const m = scene.clone(true);
    let screen: Mesh | null = null;
    m.traverse((o: Object3D) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      if (mesh.name === SCREEN_NODE) {
        mesh.geometry = screenGeometry();
        mesh.material = screenMat;
        screen = mesh;
      } else if (mesh.name === PANE_NODE) {
        mesh.visible = false; /* the glass pane over the screen: replaced by the shader's glare */
      } else {
        mesh.material = bodyMat;
      }
    });
    /* centre and scale from the real geometry, the body only */
    const box = new Box3();
    m.updateMatrixWorld(true);
    m.traverse((o: Object3D) => {
      const mesh = o as Mesh;
      if (mesh.isMesh && mesh.visible && mesh.name !== SCREEN_NODE) box.expandByObject(mesh);
    });
    const size = box.getSize(new Vector3());
    const s = MODEL_HEIGHT / size.y;
    return { model: m, screenMesh: screen as Mesh | null, offset: box.getCenter(new Vector3()).multiplyScalar(-s), scale: s };
  }, [scene, bodyMat, screenMat]);

  /* uniforms are written from effects and the frame loop, through a ref */
  const uni = useRef({ body: bodyMat.uniforms, screen: screenMat.uniforms });
  useEffect(() => {
    const u = uni.current.screen;
    u.uAtlas.value = atlas;
    u.uCount.value = count;
  }, [atlas, count]);

  const { size, gl } = useThree();
  useEffect(() => {
    /* one dither dot as wide as the page background's, in drawing-buffer pixels */
    uni.current.body.uPix.value = getRenderScale() * gl.getPixelRatio();
  }, [gl, size]);

  /* where the screen sits on the page, measured from the canvas centre (px,
     down is positive); the canvas is centred on the preview frame, so the row
     edges the list reports (relative to the same centre) line up with it */
  const eased = useRef(0);
  const box = useMemo(() => new Box3(), []);
  const corner = useMemo(() => new Vector3(), []);

  useFrame((state) => {
    const { body, screen } = uni.current;
    body.uTime.value = state.clock.elapsedTime;
    screen.uTime.value = state.clock.elapsedTime;
    eased.current += ((reduceMotion ? 1 : power.current) - eased.current) * 0.18;
    screen.uPower.value = eased.current > 0.999 ? 1 : eased.current;
    if (!screenMesh) return;
    screenMesh.updateWorldMatrix(true, false);
    box.setFromObject(screenMesh);
    const toPx = (y: number) => -corner.set(0, y, (box.min.z + box.max.z) / 2).project(state.camera).y * (state.size.height / 2);
    const top = toPx(box.max.y);
    const bottom = toPx(box.min.y);
    const toPxX = (x: number) => corner.set(x, 0, (box.min.z + box.max.z) / 2).project(state.camera).x * (state.size.width / 2);
    rectRef.current = { left: toPxX(box.min.x), right: toPxX(box.max.x), top, bottom };
    const h = Math.max(bottom - top, 1);
    const rows = edges.current;
    for (let i = 0; i < MAX_ROWS; i++) {
      const r = rows[i];
      if (r) screen.uRows.value[i].set((r[0] - top) / h, (r[1] - top) / h);
      else screen.uRows.value[i].set(2, 2);
    }
  });

  return (
    <group rotation={[0, FACE_CAMERA, 0]} scale={scale}>
      <group position={offset.clone().divideScalar(scale)}>
        <primitive object={model} />
      </group>
    </group>
  );
}

/* where the screen is, in px from the canvas centre (y down) */
type ScreenRect = { left: number; right: number; top: number; bottom: number };

export function DitherTv({
  srcs,
  edges,
  power,
  onScreenClick,
  screenClickable = true,
  className,
}: {
  srcs: string[];
  /* a click on the screen; the TV is out of the pointer's way otherwise */
  onScreenClick?: () => void;
  /* false while the project on the screen has nowhere to go: no pointer cursor */
  screenClickable?: boolean;
  /* 0..1, how far the TV has powered on; the list writes it as the TV rises into view */
  power: RefObject<number>;
  /* per project, its row's top and bottom edge in px relative to the TV's centre */
  edges: RefObject<number[][]>;
  className?: string;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [atlas, setAtlas] = useState<Texture | null>(null);
  const rectRef = useRef<ScreenRect>({ left: 0, right: 0, top: 0, bottom: 0 });
  const clickRef = useRef(onScreenClick);
  const clickableRef = useRef(screenClickable);
  useEffect(() => {
    clickRef.current = onScreenClick;
    clickableRef.current = screenClickable;
  }, [onScreenClick, screenClickable]);

  /* The canvas sits under pointer-events: none so the rows beneath stay
     clickable, which means it cannot hear clicks itself. Watch the document
     instead and treat a click inside the screen's rectangle as a click on the
     TV, swallowing it so a row underneath does not also navigate. */
  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const inside = (e: MouseEvent) => {
      const b = el.getBoundingClientRect();
      const r = rectRef.current;
      const x = e.clientX - (b.left + b.width / 2);
      const y = e.clientY - (b.top + b.height / 2);
      return r.right > r.left && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || !inside(e)) return;
      e.preventDefault();
      e.stopPropagation();
      clickRef.current?.();
    };
    const root = document.documentElement;
    const onMove = (e: MouseEvent) => root.classList.toggle('tv-hover', clickableRef.current && inside(e));
    document.addEventListener('click', onClick, true);
    document.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('mousemove', onMove);
      root.classList.remove('tv-hover');
    };
  }, []);
  const [reduceMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  /* only draw while the TV is on screen */
  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* every project's CRT picture stacked into one atlas, built once */
  useEffect(() => {
    let alive = true;
    let made: CanvasTexture | null = null;
    Promise.all(
      srcs.map(
        (src) =>
          new Promise<HTMLImageElement | null>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = src;
          }),
      ),
    ).then((imgs) => {
      if (!alive) return;
      const sheet = document.createElement('canvas');
      sheet.width = TEX_W;
      sheet.height = TEX_H * imgs.length;
      const ctx = sheet.getContext('2d')!;
      imgs.forEach((img, i) => {
        if (img) ctx.drawImage(crtCanvas(img, TEX_W, TEX_H), 0, i * TEX_H);
      });
      made = new CanvasTexture(sheet);
      setAtlas(made);
    });
    return () => {
      alive = false;
      made?.dispose();
    };
  }, [srcs]);

  return (
    <div ref={holder} className={className} aria-hidden>
      <Canvas
        dpr={[1, 2]}
        frameloop={visible ? 'always' : 'never'}
        gl={{ alpha: true, antialias: false }}
        camera={{ fov: 24, position: [0, 0, 7.5], near: 0.1, far: 50 }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <Tv atlas={atlas} count={srcs.length} edges={edges} power={power} reduceMotion={reduceMotion} rectRef={rectRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
