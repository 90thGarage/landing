import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

async function loadModule(path) {
  const source = await readFile(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}

const { PAGE_NAVIGATION, isPageActive, contactHref } = await loadModule('../app/components/navigation.ts');
const { PROJECTS, projectPath } = await loadModule('../app/components/projects.ts');
const { SERVICE_PAGES } = await loadModule('../app/components/serviceCopy.ts');

test('primary navigation contains only the three public page routes', async () => {
  assert.deepEqual(PAGE_NAVIGATION.map((page) => page.href), ['/web', '/producto', '/proyectos']);
  for (const page of PAGE_NAVIGATION) {
    await access(new URL(`../app${page.href}/page.tsx`, import.meta.url));
    assert.equal(isPageActive(page.href, page.href), true);
  }
});

test('all case pages keep Projects active without activating other pages', () => {
  for (const project of PROJECTS) {
    const active = PAGE_NAVIGATION.filter((page) => isPageActive(projectPath(project), page.href));
    assert.deepEqual(active.map((page) => page.key), ['projects']);
  }
  assert.equal(isPageActive('/proyectos-archivo', '/proyectos'), false);
  assert.equal(isPageActive('/web', '/'), false);
  assert.equal(isPageActive('/', '/'), true);
});

test('contact stays local only on pages with a contact section', () => {
  for (const route of ['/', '/web', '/producto']) {
    assert.equal(contactHref(route), '#contacto');
  }
  for (const route of ['/proyectos', ...PROJECTS.map(projectPath)]) {
    assert.equal(contactHref(route), '/#contacto');
  }
});

test('service project cards lead to existing cases in both languages', () => {
  const cases = PROJECTS.map(projectPath);
  for (const page of Object.values(SERVICE_PAGES)) {
    for (const locale of Object.values(page)) {
      assert.equal(locale.projects.cards.length, 3);
      for (const card of locale.projects.cards) assert.ok(cases.includes(card.href), card.href);
    }
  }
});

test('Next can temporarily disable smooth scrolling during page transitions', async () => {
  const layout = await readFile(new URL('../app/layout.tsx', import.meta.url), 'utf8');
  assert.match(layout, /data-scroll-behavior="smooth"/);
});
