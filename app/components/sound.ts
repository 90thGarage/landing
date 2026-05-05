"use client";

import { useCallback, useRef } from "react";

type Kind = "hover" | "click" | "ok" | "err" | "tick";

type WindowWithWebkit = Window &
  typeof globalThis & { webkitAudioContext?: typeof AudioContext };

export function useBeeper(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = () => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const w = window as WindowWithWebkit;
      const C = w.AudioContext || w.webkitAudioContext;
      if (!C) return null;
      ctxRef.current = new C();
    }
    return ctxRef.current;
  };

  return useCallback(
    (kind: Kind = "hover") => {
      if (!enabled) return;
      const ctx = getCtx();
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "square";
      const params =
        {
          hover: { f: 880, dur: 0.04, gain: 0.025 },
          click: { f: 220, dur: 0.08, gain: 0.06 },
          ok: { f: 1320, dur: 0.06, gain: 0.05 },
          err: { f: 110, dur: 0.12, gain: 0.06 },
          tick: { f: 1760, dur: 0.02, gain: 0.02 },
        }[kind] || { f: 880, dur: 0.04, gain: 0.03 };
      o.frequency.setValueAtTime(params.f, ctx.currentTime);
      if (kind === "click")
        o.frequency.exponentialRampToValueAtTime(
          params.f * 0.5,
          ctx.currentTime + params.dur,
        );
      if (kind === "ok")
        o.frequency.exponentialRampToValueAtTime(
          params.f * 1.5,
          ctx.currentTime + params.dur,
        );
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(params.gain, ctx.currentTime + 0.005);
      g.gain.exponentialRampToValueAtTime(
        0.0001,
        ctx.currentTime + params.dur,
      );
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + params.dur + 0.02);
    },
    [enabled],
  );
}

export type Beep = (kind?: Kind) => void;
