import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

let moduleVersion = 0;

async function loadAnalytics() {
  const source = await readFile(
    new URL('../app/components/analytics.ts', import.meta.url),
    'utf8',
  );
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext },
  });
  moduleVersion += 1;
  return import(
    `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}#${moduleVersion}`
  );
}

function browserWindow(consent) {
  const stored = consent === null ? null : JSON.stringify(consent);
  return {
    dataLayer: [],
    localStorage: {
      getItem: () => stored,
    },
  };
}

test('Google Analytics uses the supplied measurement ID', async () => {
  const analytics = await loadAnalytics();
  assert.equal(analytics.GA_MEASUREMENT_ID, 'G-R32EJ8LE00');
});

test('initialization uses the canonical gtag arguments queue', async () => {
  const analytics = await loadAnalytics();
  global.window = browserWindow({ analytics: true, marketing: false });

  analytics.initializeGoogleAnalytics();

  assert.equal(Array.isArray(window.dataLayer[0]), false);
  assert.deepEqual(Array.from(window.dataLayer[0]).slice(0, 1), ['js']);
  assert.deepEqual(Array.from(window.dataLayer[1]), [
    'config',
    'G-R32EJ8LE00',
    { send_page_view: false },
  ]);
  delete global.window;
});

test('events are not queued without analytics consent', async () => {
  const analytics = await loadAnalytics();
  global.window = browserWindow({ analytics: false, marketing: false });
  analytics.initializeGoogleAnalytics();
  const initialCommands = window.dataLayer.length;

  analytics.trackEvent(analytics.ANALYTICS_EVENTS.CTA_CLICK, {
    page_path: '/',
  });

  assert.equal(window.dataLayer.length, initialCommands);
  delete global.window;
});

test('accepted analytics consent queues configuration and events', async () => {
  const analytics = await loadAnalytics();
  global.window = browserWindow({ analytics: true, marketing: false });

  analytics.initializeGoogleAnalytics();
  analytics.trackEvent(analytics.ANALYTICS_EVENTS.PROJECT_OPEN, {
    project_slug: 'infomanager',
  });

  assert.equal(window.dataLayer[1][0], 'config');
  assert.equal(window.dataLayer[1][1], 'G-R32EJ8LE00');
  assert.deepEqual(Array.from(window.dataLayer[2]), [
    'event',
    'project_open',
    { project_slug: 'infomanager' },
  ]);
  delete global.window;
});
