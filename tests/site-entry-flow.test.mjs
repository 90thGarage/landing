import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../app/components/SiteEntry.tsx', import.meta.url), 'utf8');

test('first visit starts with moving staples instead of mounting already covered', () => {
  assert.match(source, /phase \?\? 'out'/);
  assert.match(source, /requestAnimationFrame\(\(\) => setPhase\('covering'\)\)/);
});

test('initial-loader progress cannot render during a later route transition', () => {
  assert.match(source, /initialLoadComplete/);
  assert.match(source, /firstVisit && !initialLoadComplete && state !== 'out'/);
});

test('route reveal waits for destination assets and a visible covered hold', () => {
  assert.match(source, /waitForDestinationAssets\(\)/);
  assert.doesNotMatch(source, /after\(COVERED_HOLD_MS, \(\) => \{\s*setPhase\('leaving'\)/);
});
