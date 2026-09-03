import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

async function loadModule(path, declaration) {
  let source = await readFile(new URL(path, import.meta.url), 'utf8');
  // Isolate case copy from React, GSAP and Next when testing static content.
  if (declaration) {
    const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    source = file.statements.find((statement) => ts.isVariableStatement(statement)
      && statement.declarationList.declarations.some((node) => node.name.getText(file) === declaration))?.getText(file);
    assert.ok(source, `Missing ${declaration}`);
  }
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}

const { dict, projectTag } = await loadModule('../app/components/translations.ts');
const { SERVICE_PAGES } = await loadModule('../app/components/serviceCopy.ts');
const { LAB_COPY } = await loadModule('../app/components/labCopy.ts');
const { DETAIL_COPY } = await loadModule('../app/components/ProjectDetail.tsx', 'DETAIL_COPY');
const { PROJECTS } = await loadModule('../app/components/projects.ts');

function assertSameShape(en, es, path = '') {
  assert.equal(typeof en, typeof es, path);
  if (typeof en === 'string') {
    assert.ok(es.trim(), `Empty translation: ${path}`);
    // Placeholders must survive translation, even when word order changes.
    const slots = (value) => [...value.matchAll(/\{[a-z]+\}/g)].map((m) => m[0]).sort();
    assert.deepEqual(slots(en), slots(es), `Placeholders: ${path}`);
    return;
  }
  if (Array.isArray(en)) {
    assert.ok(Array.isArray(es), path);
    // Hero/CTA line wrapping is intentionally language-specific.
    if (path === 'landing.cta.headlineLines') {
      assert.equal(en.flat().filter((v) => v === '{img}').length, es.flat().filter((v) => v === '{img}').length);
      return;
    }
    assert.equal(en.length, es.length, `Array length: ${path}`);
    en.forEach((value, i) => assertSameShape(value, es[i], `${path}.${i}`));
    return;
  }
  if (en && typeof en === 'object') {
    assert.deepEqual(Object.keys(en).sort(), Object.keys(es).sort(), `Keys: ${path}`);
    for (const key of Object.keys(en)) assertSameShape(en[key], es[key], path ? `${path}.${key}` : key);
  }
}

test('both locales contain all shared UI, lab and project-detail translations', () => {
  for (const copy of [dict, LAB_COPY, DETAIL_COPY]) assertSameShape(copy.EN, copy.ES);
});

test('home hero headline stays in English while supporting copy translates', () => {
  for (const lang of ['ES', 'EN']) {
    assert.equal(dict[lang].hero.wordPrefix, 'WE');
    assert.deepEqual(dict[lang].hero.cycle.map(({ word }) => word), ['BUILD', 'SOLVE']);
  }
  for (let index = 0; index < dict.EN.hero.cycle.length; index++) {
    for (const key of ['left', 'mid', 'right']) {
      assert.notEqual(dict.EN.hero.cycle[index][key], dict.ES.hero.cycle[index][key]);
    }
  }
});

test('technical strips localize the founding date and IP location notices without a zone prefix', () => {
  assert.equal(dict.ES.hero.since, 'DESDE 2022');
  assert.equal(dict.EN.hero.since, 'SINCE 2022');
  for (const lang of ['ES', 'EN']) {
    const hero = dict[lang].hero;
    assert.ok(hero.visitorLocationHint);
    assert.ok(hero.locationUnavailable);
    assert.equal(Object.hasOwn(hero, 'visitorZone'), false);
    assert.doesNotMatch(hero.studioLocation, /2022/);
    assert.equal(Object.hasOwn(hero, 'assumption'), false);
    assert.equal(Object.hasOwn(hero, 'sessionRecorded'), false);
  }
});

test('both service pages have complete copy in each language, including emails', () => {
  for (const [name, page] of Object.entries(SERVICE_PAGES)) {
    assertSameShape(page.EN, page.ES, name);
    for (const key of ['hero', 'services', 'workflow', 'whyUs', 'projects', 'cta']) {
      assert.notDeepEqual(page.EN[key], page.ES[key], `${name}.${key} must be localized`);
    }
    assert.match(decodeURIComponent(page.ES.hero.offerButtonHref), /subject=Proyecto/);
    assert.match(decodeURIComponent(page.EN.hero.offerButtonHref), /subject=.*project/i);
    assert.equal(page.ES.hero.offerButtonHref, page.ES.cta.buttonHref);
    assert.equal(page.EN.hero.offerButtonHref, page.EN.cta.buttonHref);
    assert.ok(page.ES.workflow.steps.every((step) => step.deliverableLabel === 'ENTREGAMOS'));
    assert.ok(page.EN.workflow.steps.every((step) => step.deliverableLabel === 'DELIVERABLE'));
    assert.doesNotMatch(JSON.stringify(page.EN), /\b(Entregamos|Hablemos|prototipos|fricción|Diseño|página|nuestros)\b/i);
    assert.doesNotMatch(JSON.stringify(page.ES), /\b(DELIVERABLE|GET IN TOUCH|THE OFFER|Results|research|HANDOFF)\b/);
  }
});

test('all project descriptions and industry labels exist in both locales', () => {
  for (const project of PROJECTS) {
    for (const lang of ['ES', 'EN']) {
      assert.ok(dict[lang].main.worksPage.items[project.slug], `${lang}: ${project.slug}`);
      for (const tag of project.tags) assert.ok(Object.hasOwn(dict[lang].common.tags, tag), `${lang}: ${tag}`);
    }
  }
  assert.equal(projectTag('real estate', 'ES'), 'Inmobiliaria');
  assert.equal(projectTag('real-estate', 'ES'), 'Inmobiliaria');
  assert.equal(projectTag('tech', 'ES'), 'Tecnología');
  assert.equal(projectTag('tech', 'EN'), 'Technology');
});

test('language state is shared globally instead of resetting inside routes', async () => {
  const layout = await readFile(new URL('../app/layout.tsx', import.meta.url), 'utf8');
  assert.match(layout, /<LangProvider defaultLang="ES" storageKey="lang-main">/);
  for (const file of ['HomeShell', 'ProjectsIndex']) {
    const source = await readFile(new URL(`../app/components/${file}.tsx`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /<LangProvider/);
  }
  const mobile = await readFile(new URL('../app/components/MobileNavBar.tsx', import.meta.url), 'utf8');
  assert.match(mobile, /setLang\(language\)/);
});
