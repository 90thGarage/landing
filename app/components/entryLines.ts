/* The line work the models show while the entrance plays: every hard edge of
   every mesh, in the hot end of the palette, drawn on rather than switched on.

   Each edge gets a start time (a sweep up the model with some scatter) and
   grows from one end to the other. That happens in the vertex shader: the far
   vertex of a segment is slid along it by the segment's progress, so a segment
   that has not started is zero length and invisible. One material per model, so
   each model starts drawing when it arrives. */

import { BufferAttribute, EdgesGeometry, LineSegments, ShaderMaterial, type Mesh, type Object3D } from 'three';
import { linePalette } from './palette';
import { getTheme, type Theme } from './theme';

/* how long a model's lines take to draw themselves */
const DRAW_MS = 1500;
/* a segment takes this share of the draw to grow; the rest is the stagger */
const GROW = 0.35;

const VERT = `
attribute vec3 aOther;
attribute float aEnd;
attribute float aDelay;
uniform float uDraw;
void main() {
  float p = clamp((uDraw * (1.0 + ${GROW.toFixed(2)}) - aDelay) / ${GROW.toFixed(2)}, 0.0, 1.0);
  vec3 pos = aEnd > 0.5 ? mix(aOther, position, p) : position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
void main() { gl_FragColor = vec4(uColor, uOpacity); }
`;

const materials = new Set<ShaderMaterial>();
/* resolved on first use: this module is also evaluated on the server */
let paletteTheme: Theme | null = null;
let paletteColor: [number, number, number] = [1, 1, 1];

function lineMaterial() {
  const m = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    uniforms: {
      uDraw: { value: 0 },
      uOpacity: { value: 1 },
      uColor: { value: linePalette(getTheme()) },
    },
  });
  m.userData.born = performance.now();
  materials.add(m);
  return m;
}

/* adds the edges as children of each mesh, so they follow its transform. Safe to
   call twice on the same tree. */
export function addEdgeLines(root: Object3D) {
  if (root.userData.edgeLines) return;
  root.userData.edgeLines = true;
  const material = lineMaterial();
  const meshes: Mesh[] = [];
  root.traverse((o) => {
    if ((o as Mesh).isMesh) meshes.push(o as Mesh);
  });
  for (const m of meshes) {
    const g = new EdgesGeometry(m.geometry, 28);
    const pos = g.getAttribute('position');
    const n = pos.count;
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    const span = Math.max(max.y - min.y, 1e-6);

    const other = new Float32Array(n * 3);
    const end = new Float32Array(n);
    const delay = new Float32Array(n);
    for (let i = 0; i < n; i += 2) {
      const ay = pos.getY(i);
      const by = pos.getY(i + 1);
      /* bottom first, with scatter so it reads as drawing, not as a wipe */
      const d = 0.65 * ((ay + by) / 2 - min.y) / span + 0.35 * Math.random();
      for (let k = 0; k < 2; k++) {
        const self = i + k;
        const twin = i + 1 - k;
        other[self * 3] = pos.getX(twin);
        other[self * 3 + 1] = pos.getY(twin);
        other[self * 3 + 2] = pos.getZ(twin);
        end[self] = k;
        delay[self] = d;
      }
    }
    g.setAttribute('aOther', new BufferAttribute(other, 3));
    g.setAttribute('aEnd', new BufferAttribute(end, 1));
    g.setAttribute('aDelay', new BufferAttribute(delay, 1));

    const lines = new LineSegments(g, material);
    lines.raycast = () => {};
    lines.frustumCulled = false;
    m.add(lines);
  }
}

/* line opacity for a given reveal: fully drawn while the model is wire, gone
   by the time the dither has filled it in */
function lineOpacity(reveal: number) {
  const t = Math.min(Math.max((reveal - 0.55) / 0.45, 0), 1);
  return 1 - t * t * (3 - 2 * t);
}

/* once a frame: advance every model's drawing and fade the lines with the reveal */
export function updateEntryLines(reveal: number) {
  const now = performance.now();
  const opacity = lineOpacity(reveal);
  const theme = getTheme();
  if (theme !== paletteTheme) {
    paletteTheme = theme;
    paletteColor = linePalette(theme);
  }
  materials.forEach((m) => {
    m.uniforms.uColor.value = paletteColor;
    const k = Math.min((now - m.userData.born) / DRAW_MS, 1);
    m.uniforms.uDraw.value = k * k * (3 - 2 * k);
    m.uniforms.uOpacity.value = opacity;
    m.visible = opacity > 0.01;
  });
}
