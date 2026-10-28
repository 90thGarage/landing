'use client';

/* ──────────────────────────────────────────────────────────────────
   CRT PARTS — renders the pieces in crtPartsConfig.ts, each drifting and tumbling
   at the top of the page and flying to its assembled pose with the scroll.

   Every part wears the same dither material as the monitor body, so the PC
   reads as one object. The idle drift and tumble only run while the part is
   still floating: the moment the scroll starts bringing it in they freeze, so
   the flight is a pure function of scroll. Position follows a curve bent
   in two legs through the part's approach waypoint (a flat slide in from a
   clear side), rotation slerps from the frozen tumble to the assembled pose.
   ────────────────────────────────────────────────────────────────── */

import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  Box3,
  Euler,
  Group,
  MathUtils,
  PerspectiveCamera,
  Quaternion,
  ShaderMaterial,
  Vector3,
  type Object3D,
} from 'three';
import { isNarrow } from './DitherField';
import { PARTS, type Part } from './crtPartsConfig';
import { addEdgeLines } from './entryLines';
import { assetLoaded } from './entryStore';

/* ?parts=assembled|floating freezes every part for placement work */
function useForcedPose(): 'assembled' | 'floating' | null {
  return useMemo(() => {
    const v = new URLSearchParams(window.location.search).get('parts');
    return v === 'assembled' || v === 'floating' ? v : null;
  }, []);
}

/* share of the part's scroll span spent on the first leg */
const LEG_SPLIT = 0.55;

function usePartMotion(
  part: Part,
  index: number,
  group: RefObject<Group | null>,
  progress: RefObject<number>,
  reduceMotion: boolean,
) {
  const forced = useForcedPose();
  const m = useMemo(
    () => ({
      floatPos: new Vector3(...part.floating.pos),
      viaPos: new Vector3(...part.via),
      asmPos: new Vector3(...part.assembled.pos),
      narrowFloatPos: part.narrow?.floating ? new Vector3(...part.narrow.floating) : null,
      narrowViaPos: new Vector3(...(part.narrow?.via ?? part.via)),
      narrowAsmPos: new Vector3(...(part.narrow?.assembled ?? part.assembled.pos)),
      floatQ: new Quaternion().setFromEuler(new Euler(...part.floating.rot)),
      asmQ: new Quaternion().setFromEuler(new Euler(...part.assembled.rot)),
      axis: new Vector3(...part.spin).normalize(),
      spinQ: new Quaternion(),
      pos: new Vector3(),
      from: new Quaternion(),
    }),
    [part],
  );
  /* idle clocks: advance only while floating, then hold */
  const clock = useRef({ spin: 0, bob: index * 2.1 });

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t =
      forced === 'assembled'
        ? 1
        : forced === 'floating'
          ? 0
          : MathUtils.smoothstep(progress.current, part.range[0], part.range[1]);
    if (t <= 0 && !reduceMotion) {
      clock.current.spin += delta * (part.spinSpeed ?? 0.3);
      clock.current.bob += delta * 0.7;
    }

    /* on narrow screens the floating spots would sit off-screen: pull them in */
    const cam = state.camera as PerspectiveCamera;
    const visH = 2 * cam.position.z * Math.tan(MathUtils.degToRad(cam.fov / 2));
    const visW = visH * (state.size.width / state.size.height);
    const spread = MathUtils.clamp(visW / 8, 0.3, 1);

    /* two legs: floating -> waypoint (descend to the final level), then
       waypoint -> assembled (slide). Each leg eases in and out, so the part
       settles at the waypoint before it slides home. */
    const via = isNarrow() ? m.narrowViaPos : m.viaPos;
    const asm = isNarrow() ? m.narrowAsmPos : m.asmPos;
    if (t < LEG_SPLIT) {
      const k = MathUtils.smoothstep(t, 0, LEG_SPLIT);
      if (isNarrow() && m.narrowFloatPos) m.pos.copy(m.narrowFloatPos);
      else m.pos.set(m.floatPos.x * spread, m.floatPos.y, m.floatPos.z);
      m.pos.lerp(via, k);
    } else {
      m.pos.copy(via).lerp(asm, MathUtils.smoothstep(t, LEG_SPLIT, 1));
    }
    g.position.set(m.pos.x, m.pos.y + Math.sin(clock.current.bob) * 0.1 * (1 - t), m.pos.z);

    m.spinQ.setFromAxisAngle(m.axis, clock.current.spin);
    m.from.copy(m.floatQ).multiply(m.spinQ);
    g.quaternion.slerpQuaternions(m.from, m.asmQ, t);
  });
}

function BoxPart({
  part,
  index,
  material,
  progress,
  reduceMotion,
}: PartProps) {
  const group = useRef<Group>(null);
  usePartMotion(part, index, group, progress, reduceMotion);
  return (
    <group ref={group}>
      <mesh material={material}>
        <boxGeometry args={part.box} />
      </mesh>
    </group>
  );
}

function GlbPart({ part, index, material, progress, reduceMotion }: PartProps) {
  const group = useRef<Group>(null);
  const { scene } = useGLTF(part.url as string);
  usePartMotion(part, index, group, progress, reduceMotion);
  useEffect(() => {
    assetLoaded(part.id);
  }, [part.id]);

  /* clone so the same file can be used twice, swap in the dither material,
     centre it and normalise its longest side to `fit` */
  const { clone, offset, scale } = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o: Object3D) => {
      if ((o as { isMesh?: boolean }).isMesh) (o as unknown as { material: ShaderMaterial }).material = material;
    });
    addEdgeLines(c);
    c.updateMatrixWorld(true);
    const box = new Box3().setFromObject(c);
    const size = box.getSize(new Vector3());
    const s = (part.fit ?? 1) / Math.max(size.x, size.y, size.z);
    return { clone: c, offset: box.getCenter(new Vector3()).multiplyScalar(-s), scale: s };
  }, [scene, material, part.fit]);

  return (
    <group ref={group}>
      <group position={offset} scale={scale}>
        <primitive object={clone} />
      </group>
    </group>
  );
}

type PartProps = {
  part: Part;
  index: number;
  material: ShaderMaterial;
  progress: RefObject<number>;
  reduceMotion: boolean;
};

export function CrtParts({
  material,
  progress,
  reduceMotion,
}: {
  material: ShaderMaterial;
  progress: RefObject<number>;
  reduceMotion: boolean;
}) {
  return (
    <>
      {PARTS.map((part, i) =>
        part.url ? (
          <GlbPart key={part.id} part={part} index={i} material={material} progress={progress} reduceMotion={reduceMotion} />
        ) : (
          <BoxPart key={part.id} part={part} index={i} material={material} progress={progress} reduceMotion={reduceMotion} />
        ),
      )}
    </>
  );
}
