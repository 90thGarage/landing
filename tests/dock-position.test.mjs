import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../app/components/dockPosition.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const dock = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('all four edges can be targeted without a narrow drop zone', () => {
  assert.equal(dock.dockTarget(20, 450, 1440, 900), 'left');
  assert.equal(dock.dockTarget(1420, 450, 1440, 900), 'right');
  assert.equal(dock.dockTarget(720, 20, 1440, 900), 'top');
  assert.equal(dock.dockTarget(720, 880, 1440, 900), 'bottom');
  assert.equal(dock.dockTarget(640, 670, 1280, 800), 'bottom');
  assert.equal(dock.dockTarget(720, 450, 1440, 900, 'bottom'), 'bottom');
});

test('snap works at different desktop sizes and has deterministic corners', () => {
  for (const [width, height] of [[800, 600], [1920, 1080], [3440, 1440]]) {
    assert.equal(dock.dockTarget(width / 2, height - 10, width, height), 'bottom');
    assert.equal(dock.dockTarget(0, 0, width, height), 'left');
    assert.ok(dock.DOCK_EDGES.includes(dock.dockTarget(width / 2, height / 2, width, height)));
  }
});

test('small pointer jitter keeps the preview stable, but a deliberate move changes it', () => {
  assert.equal(dock.dockTarget(400, 391, 800, 800, 'left'), 'left');
  assert.equal(dock.dockTarget(400, 340, 800, 800, 'left'), 'top');
  assert.equal(dock.dockTarget(400, 406, 800, 800, 'top'), 'top');
  assert.equal(dock.dockTarget(400, 470, 800, 800, 'top'), 'bottom');
});

test('every release has a destination, even away from the edge or outside the viewport', () => {
  for (let x = -20; x <= 1300; x += 20) {
    for (let y = -20; y <= 820; y += 20) {
      assert.ok(dock.DOCK_EDGES.includes(dock.dockTarget(x, y, 1280, 800, 'left')));
    }
  }
});

test('only known edge preferences are accepted', () => {
  for (const edge of dock.DOCK_EDGES) assert.equal(dock.isDockEdge(edge), true);
  for (const invalid of [null, 'center', '', 0, {}]) assert.equal(dock.isDockEdge(invalid), false);
});

test('position survives subscribers mounting and unmounting between pages', () => {
  let changes = 0;
  const unsubscribe = dock.subscribeDock(() => changes++);
  dock.setDockPosition('right');
  assert.equal(dock.getDockPosition(), 'right');
  assert.equal(changes, 1);
  unsubscribe();
  dock.setDockPosition('top');
  assert.equal(changes, 1);
  assert.equal(dock.getDockPosition(), 'top');
  assert.equal(dock.getServerDockPosition(), 'left');
  dock.setDockPosition('left');
});
