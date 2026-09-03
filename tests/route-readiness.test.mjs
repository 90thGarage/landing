import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../app/components/routeReadiness.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { waitForMediaElement } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
);

class FakeMedia extends EventTarget {
  constructor(tagName, values = {}) {
    super();
    this.tagName = tagName;
    Object.assign(this, values);
  }
}

test('an already-loaded image waits for decode before the route can reveal', async () => {
  let decoded = false;
  const image = new FakeMedia('IMG', {
    complete: true,
    decode: async () => { decoded = true; },
  });
  await waitForMediaElement(image);
  assert.equal(decoded, true);
});

test('a pending image settles on load or error', async () => {
  for (const event of ['load', 'error']) {
    const image = new FakeMedia('IMG', { complete: false });
    const ready = waitForMediaElement(image);
    image.dispatchEvent(new Event(event));
    await ready;
  }
});

test('video waits for renderable data, while a ready video resolves immediately', async () => {
  const pending = new FakeMedia('VIDEO', { readyState: 1 });
  let settled = false;
  const ready = waitForMediaElement(pending).then(() => { settled = true; });
  await Promise.resolve();
  assert.equal(settled, false);
  pending.dispatchEvent(new Event('loadeddata'));
  await ready;
  await waitForMediaElement(new FakeMedia('VIDEO', { readyState: 2 }));
});

test('the navigation fail-safe abort releases media listeners', async () => {
  const image = new FakeMedia('IMG', { complete: false });
  const controller = new AbortController();
  const ready = waitForMediaElement(image, controller.signal);
  controller.abort();
  await ready;
});
