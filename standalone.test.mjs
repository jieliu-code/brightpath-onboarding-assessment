import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('desktop index contains its own styles and application without external imports', async () => {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  assert.match(html, /<style>[\s\S]*Needs Attention|<style>[\s\S]*attention-metric/);
  assert.match(html, /function dashboard\(/);
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet|import\s+\{/);
});

test('embedded application initializes the dashboard without a server', async () => {
  const { runInNewContext } = await import('node:vm');
  const { webcrypto } = await import('node:crypto');
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  const root = { innerHTML: '' };
  const document = { querySelector: selector => selector === '#app' ? root : null, addEventListener() {} };
  const localStorage = { getItem() { return null; }, setItem() {} };
  runInNewContext(script, { document, localStorage, crypto: webcrypto, structuredClone, Date, console });
  assert.match(root.innerHTML, /Onboarding dashboard/);
  assert.match(root.innerHTML, /Needs Attention/);
});

test('role selector stays native and sidebar is not positioned halfway down', async () => {
  const [app, css] = await Promise.all(['app.mjs', 'style.css'].map(path => readFile(new URL(path, import.meta.url), 'utf8')));
  assert.doesNotMatch(app, /querySelectorAll\(['"]#role,/);
  assert.match(app, /<select id="role">/);
  assert.doesNotMatch(css, /\.sidebar-bottom\{position:absolute;top:50%/);
});
