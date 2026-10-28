/* State of the home's entrance (see EntryLoader): how many of the 3D assets have
   arrived, and the reveal value the shaders read
   every frame. Module-level so it survives client-side navigation: once the
   entrance has played it does not play again until a full reload. */

import { useSyncExternalStore } from 'react';

export type EntryPhase = 'loading' | 'done';

/* read by the render loops, written by the loader: 0 = line work only,
   1 = the finished dithered model */
export const entry = { reveal: 0 };

let phase: EntryPhase = 'loading';
const listeners = new Set<() => void>();
const loaded = new Set<string>();
let expected = 0;

const emit = () => listeners.forEach((l) => l());

export function expectAssets(n: number) {
  expected = n;
}
export function assetLoaded(id: string) {
  loaded.add(id);
}
/* how much of what the entrance waits for has arrived, 0..1 */
export function loadedRatio() {
  return expected ? Math.min(loaded.size / expected, 1) : 0;
}

export function setEntry(next: { phase: EntryPhase }) {
  phase = next.phase;
  emit();
}
export const getEntryPhase = () => phase;

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export function useEntryPhase(): EntryPhase {
  return useSyncExternalStore(subscribe, getEntryPhase, () => 'loading');
}
