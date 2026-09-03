export const STUDIO_TIME_ZONE = 'America/Argentina/Tucuman';

export function getDeviceTimeZone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

export function formatClockTime(timestamp: number, timeZone?: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(timestamp);
}

let timestamp: number | null = null;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function tick() {
  timestamp = Date.now();
  listeners.forEach((notify) => notify());
}

// One timer for all clocks; route changes cannot accumulate intervals.
export function subscribeToClock(notify: () => void) {
  listeners.add(notify);
  if (timer === undefined) {
    tick();
    timer = setInterval(tick, 1000);
  }
  return () => {
    listeners.delete(notify);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
      timestamp = null;
    }
  };
}

export const getClockSnapshot = () => timestamp;
// Identical placeholder on the server and first hydration render.
export const getServerClockSnapshot = () => null;
