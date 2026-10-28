"use client";

import { useCallback } from "react";

type Kind = "hover" | "click" | "ok" | "err" | "tick";

export type Beep = (kind?: Kind) => void;

/* The site's UI beeps (square-wave blips on hover / click / boot) are switched
   off everywhere. Every caller goes through this one hook, so it returns a
   no-op: the call sites and the mute toggles stay as they are, they just have
   nothing to play. The synth lived here, see git history to bring it back. */
export function useBeeper(enabled: boolean): Beep {
  void enabled;
  return useCallback(() => {}, []);
}
