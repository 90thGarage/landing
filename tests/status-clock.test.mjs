import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../app/components/liveClock.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const clock = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('studio clock stays in Tucumán independently of the visitor timezone', () => {
  const now = Date.parse('2026-08-31T18:05:09Z');
  assert.equal(clock.formatClockTime(now, clock.STUDIO_TIME_ZONE), '15:05:09');
  assert.equal(clock.formatClockTime(now, 'Europe/Madrid'), '20:05:09');
  assert.equal(clock.formatClockTime(now, 'Asia/Tokyo'), '03:05:09');
});

test('visitor clocks respect daylight saving and use 00 at midnight', () => {
  assert.equal(clock.formatClockTime(Date.parse('2026-01-01T12:00:00Z'), 'America/New_York'), '07:00:00');
  assert.equal(clock.formatClockTime(Date.parse('2026-07-01T12:00:00Z'), 'America/New_York'), '08:00:00');
  assert.equal(clock.formatClockTime(Date.parse('2026-08-31T03:00:00Z'), clock.STUDIO_TIME_ZONE), '00:00:00');
});

test('missing device timezone falls back safely to local time', (t) => {
  const localTime = clock.formatClockTime(Date.parse('2026-08-31T18:05:09Z'));
  assert.match(localTime, /^\d{2}:\d{2}:\d{2}$/);
  t.mock.method(Intl, 'DateTimeFormat', () => { throw new Error('Timezone unavailable'); });
  assert.equal(clock.getDeviceTimeZone(), undefined);
});

test('clock subscriptions share one timer, update, and clean up after navigation', (t) => {
  let onTick;
  let starts = 0;
  let stops = 0;
  let now = 1000;
  t.mock.method(Date, 'now', () => now);
  t.mock.method(globalThis, 'setInterval', (callback, interval) => {
    assert.equal(interval, 1000);
    onTick = callback;
    starts++;
    return 42;
  });
  t.mock.method(globalThis, 'clearInterval', (id) => {
    assert.equal(id, 42);
    stops++;
  });
  assert.equal(clock.getClockSnapshot(), null);
  assert.equal(clock.getServerClockSnapshot(), null);
  let notifications = 0;
  const unsubscribeStudio = clock.subscribeToClock(() => notifications++);
  const unsubscribeVisitor = clock.subscribeToClock(() => notifications++);
  assert.equal(starts, 1);
  assert.equal(clock.getClockSnapshot(), 1000);
  now = 2000;
  onTick();
  assert.equal(clock.getClockSnapshot(), 2000);
  assert.equal(notifications, 3);
  assert.equal(clock.getServerClockSnapshot(), null);
  unsubscribeStudio();
  assert.equal(stops, 0);
  unsubscribeVisitor();
  assert.equal(stops, 1);
  assert.equal(clock.getClockSnapshot(), null);
  const unsubscribeNextRoute = clock.subscribeToClock(() => {});
  assert.equal(starts, 2);
  unsubscribeNextRoute();
  assert.equal(stops, 2);
});
