import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(
  new URL('../app/components/bootReady.ts', import.meta.url),
  'utf8',
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});

async function freshBootState(t) {
  const previousWindow = globalThis.window;
  globalThis.window = new EventTarget();
  t.after(() => {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  });
  return import(
    `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}#${encodeURIComponent(t.name)}`
  );
}

test('first visit waits for the loader handover, then fires once', async (t) => {
  const { markBootReady, onBootReady } = await freshBootState(t);
  let calls = 0;
  onBootReady(() => calls++);
  assert.equal(calls, 0);
  markBootReady();
  markBootReady();
  assert.equal(calls, 1);
});

test('a hero mounted after route navigation starts immediately', async (t) => {
  const { markBootReady, onBootReady } = await freshBootState(t);
  markBootReady();
  let calls = 0;
  const unmount = onBootReady(() => calls++);
  assert.equal(calls, 1);
  unmount();
  onBootReady(() => calls++);
  assert.equal(calls, 2);
});

test('unmount removes a pending listener, including Strict Mode cleanup', async (t) => {
  const { markBootReady, onBootReady } = await freshBootState(t);
  let calls = 0;
  const unmount = onBootReady(() => calls++);
  unmount();
  onBootReady(() => calls++);
  markBootReady();
  assert.equal(calls, 1);
});

test('legacy boot events also retain readiness for subsequent mounts', async (t) => {
  const { onBootReady } = await freshBootState(t);
  let calls = 0;
  onBootReady(() => calls++);
  window.dispatchEvent(new Event('b90:boot-done'));
  onBootReady(() => calls++);
  assert.equal(calls, 2);
});
