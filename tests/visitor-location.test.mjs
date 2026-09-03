import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../app/components/visitorLocation.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`;
const { parseVisitorLocation, visitorLocationLabel } = await import(moduleUrl);
const madrid = { city: 'Madrid', country_code3: 'ESP', timezone: 'Europe/Madrid' };

function browserEnvironment(t) {
  globalThis.window = {};
  t.after(() => { delete globalThis.window; });
}

test('shows the detected city and three-letter country, never a timezone-derived city', () => {
  const buenosAires = parseVisitorLocation({ city: 'Buenos Aires', country_code3: 'ARG', timezone: 'America/Argentina/Buenos_Aires' });
  assert.equal(visitorLocationLabel(buenosAires), 'Buenos Aires, ARG');
  assert.equal(visitorLocationLabel(parseVisitorLocation(madrid)), 'Madrid, ESP');
  const cordoba = parseVisitorLocation({ city: 'Córdoba', country_code3: 'arg', timezone: 'America/Argentina/Buenos_Aires' });
  assert.equal(visitorLocationLabel(cordoba), 'Córdoba, ARG');
  assert.equal(cordoba.timeZone, 'America/Argentina/Buenos_Aires');
});

test('uses the province when the provider cannot identify a city', () => {
  assert.equal(visitorLocationLabel(parseVisitorLocation({ city: 'Unknown', region: ' Tucumán ', country_code3: 'ARG' })), 'Tucumán, ARG');
});

test('invalid or incomplete locations do not produce an invented location', () => {
  for (const value of [null, [], 'Madrid', {}, { city: 'Madrid' }, { country_code3: 'ESP' }, { city: 'Madrid', country_code3: 'XXX' }, { city: 'Madrid', country_code3: 123 }, { city: 'x'.repeat(121), country_code3: 'ARG' }]) {
    assert.equal(parseVisitorLocation(value), null);
  }
});

test('valid city survives an invalid timezone; IP and coordinates are discarded', () => {
  assert.deepEqual(parseVisitorLocation({ ...madrid, timezone: 'Invalid/Zone', ip: '192.0.2.1', latitude: '40', longitude: '-3' }), { place: 'Madrid', countryCode: 'ESP' });
});

test('SSR never looks up the hosting server location', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => { throw new Error('No SSR lookup'); });
  const { loadVisitorLocation } = await import(`${moduleUrl}#server`);
  assert.equal(await loadVisitorLocation(), null);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('navigation and concurrent mounts share a private in-memory lookup with expiry', async (t) => {
  browserEnvironment(t);
  let now = 1000;
  t.mock.method(Date, 'now', () => now);
  const fetchMock = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://get.geojs.io/v1/ip/geo.json');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'no-referrer');
    assert.equal(options.cache, 'no-store');
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json(madrid);
  });
  const { loadVisitorLocation } = await import(`${moduleUrl}#cache`);
  const first = loadVisitorLocation();
  assert.equal(first, loadVisitorLocation());
  assert.equal(visitorLocationLabel(await first), 'Madrid, ESP');
  await loadVisitorLocation();
  assert.equal(fetchMock.mock.callCount(), 1);
  now += 10 * 60_000 + 1;
  await loadVisitorLocation();
  assert.equal(fetchMock.mock.callCount(), 2);
});

test('network errors, malformed JSON and rate limiting fail softly with retry cooldown', async (t) => {
  browserEnvironment(t);
  let now = 1000;
  t.mock.method(Date, 'now', () => now);
  for (const failure of ['network', 'json', 'rate-limit']) {
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
      if (failure === 'network') throw new Error('Offline');
      return failure === 'json' ? new Response('not JSON') : new Response('', { status: 429 });
    });
    const { loadVisitorLocation } = await import(`${moduleUrl}#${failure}`);
    assert.equal(await loadVisitorLocation(), null);
    assert.equal(await loadVisitorLocation(), null);
    assert.equal(fetchMock.mock.callCount(), 1);
    now += 60_001;
    assert.equal(await loadVisitorLocation(), null);
    assert.equal(fetchMock.mock.callCount(), 2);
    fetchMock.mock.restore();
  }
});

test('a slow provider is aborted after five seconds and does not block the clock', async (t) => {
  browserEnvironment(t);
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => {
    assert.equal(delay, 5000);
    queueMicrotask(callback);
    return 42;
  });
  const clear = t.mock.method(globalThis, 'clearTimeout', () => {});
  t.mock.method(globalThis, 'fetch', (url, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new Error('Aborted')), { once: true });
  }));
  const { loadVisitorLocation } = await import(`${moduleUrl}#timeout`);
  assert.equal(await loadVisitorLocation(), null);
  assert.equal(clear.mock.callCount(), 1);
});
