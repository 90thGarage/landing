export const DOCK_EDGES = ['left', 'right', 'top', 'bottom'] as const;
export type DockEdge = (typeof DOCK_EDGES)[number];

export function isDockEdge(value: unknown): value is DockEdge {
  return DOCK_EDGES.some((edge) => edge === value);
}

/** Every release has a destination. Keep the previous preview near a tie. */
export function dockTarget(x: number, y: number, width: number, height: number, previous?: DockEdge): DockEdge {
  const distances = [x, width - x, y, height - y];
  const closest = Math.min(...distances);
  if (previous && distances[DOCK_EDGES.indexOf(previous)] <= closest + 24) return previous;
  return DOCK_EDGES[distances.indexOf(closest)];
}

// Survives client navigation; sessionStorage also retains it on a refresh.
const STORAGE_KEY = 'b90:nav-dock';
let position: DockEdge = 'left';
const listeners = new Set<() => void>();
export const getDockPosition = () => position;
export const getServerDockPosition = (): DockEdge => 'left';
export function subscribeDock(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function setDockPosition(edge: DockEdge) {
  position = edge;
  try { window.sessionStorage.setItem(STORAGE_KEY, edge); } catch { /* Optional preference. */ }
  listeners.forEach((listener) => listener());
}
export function restoreDockPosition() {
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (isDockEdge(stored) && stored !== position) {
      position = stored;
      listeners.forEach((listener) => listener());
    }
  } catch { /* Keep the in-memory preference when storage is unavailable. */ }
}
