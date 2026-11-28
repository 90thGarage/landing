import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

async function moduleUrl(path) {
  const source = await readFile(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`;
}
const optionsUrl = await moduleUrl('../app/components/contactOptions.ts');
const source = await readFile(new URL('../app/components/submitContact.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source.replace("'./contactOptions'", JSON.stringify(optionsUrl)), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { submitContact } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
const { CONTACT_PROJECTS, CONTACT_TIMINGS } = await import(optionsUrl);
const inquiry = { project: CONTACT_PROJECTS[0], timing: CONTACT_TIMINGS[0], email: ' visitor@example.com ', company: '' };

test('static hosting sends the inquiry directly with the visitor as reply-to', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://formsubmit.co/ajax/hello@90th.tech');
    assert.equal(options.method, 'POST');
    assert.equal(options.credentials, 'omit');
    const payload = JSON.parse(options.body);
    assert.equal(payload.email, 'visitor@example.com');
    assert.equal(payload._replyto, payload.email);
    assert.equal(payload.project, inquiry.project);
    assert.equal(payload.timing, inquiry.timing);
    return Response.json({ success: 'true' });
  });
  await submitContact(inquiry);
  assert.equal(request.mock.callCount(), 1);
});

test('invalid input and honeypot submissions never contact the provider', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', () => { throw new Error('Unexpected request'); });
  await assert.rejects(submitContact({ ...inquiry, email: 'invalid' }), /valid email/);
  await assert.rejects(submitContact({ ...inquiry, project: 'invalid' }), /choose a project/);
  await submitContact({ ...inquiry, company: 'spam' });
  assert.equal(request.mock.callCount(), 0);
});

test('provider errors, malformed responses and pending activation never report success', async (t) => {
  const responses = [
    Response.json({ success: false }),
    Response.json({ success: 'false' }),
    Response.json({}),
    new Response('not json'),
    Response.json({ success: true }, { status: 429 }),
    Response.json({ success: true, message: 'Please activate the form' }),
  ];
  t.mock.method(globalThis, 'fetch', async () => responses.shift());
  for (let index = 0; index < 6; index += 1) {
    await assert.rejects(submitContact(inquiry), /hello@90th.tech/);
  }
});

test('network failures remain errors so the modal can offer a retry', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('Offline'); });
  await assert.rejects(submitContact(inquiry), /Offline/);
});
