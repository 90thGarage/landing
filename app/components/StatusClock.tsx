'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useT } from './i18n';
import { loadVisitorLocation, visitorLocationLabel, type VisitorLocation } from './visitorLocation';
import {
  STUDIO_TIME_ZONE,
  formatClockTime,
  getClockSnapshot,
  getDeviceTimeZone,
  getServerClockSnapshot,
  subscribeToClock,
} from './liveClock';

export function StatusClock({ location }: { location: 'studio' | 'visitor' }) {
  const t = useT();
  const [visitor, setVisitor] = useState<VisitorLocation | null>(null);
  useEffect(() => {
    if (location !== 'visitor') return;
    let active = true;
    void loadVisitorLocation().then((result) => {
      if (active) setVisitor(result);
    });
    return () => { active = false; };
  }, [location]);
  const timestamp = useSyncExternalStore(
    subscribeToClock,
    getClockSnapshot,
    getServerClockSnapshot,
  );
  const timeZone = location === 'studio'
    ? STUDIO_TIME_ZONE
    : visitor?.timeZone ?? (timestamp === null ? undefined : getDeviceTimeZone());
  const label = location === 'studio'
    ? t.hero.studioLocation
    : visitor ? visitorLocationLabel(visitor) : '—';
  const time = timestamp === null ? '--:--:--' : formatClockTime(timestamp, timeZone);
  const hint = location === 'visitor'
    ? ` — ${visitor ? t.hero.visitorLocationHint : t.hero.locationUnavailable}`
    : '';

  return (
    <span
      data-status-clock={location}
      title={`${time} · ${label}${timeZone ? ` (${timeZone})` : ''}${hint}`}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5em', minWidth: 0, maxWidth: '100%', whiteSpace: 'nowrap' }}
    >
      <time
        dateTime={timestamp === null ? undefined : new Date(timestamp).toISOString()}
        style={{ fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}
      >{time}</time>
      <span aria-hidden>·</span>
      <span
        aria-label={location === 'visitor' && !visitor ? t.hero.locationUnavailable : undefined}
        style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}
      >{label}</span>
    </span>
  );
}
