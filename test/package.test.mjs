import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

test('every export points at a built file', () => {
  for (const [name, target] of Object.entries(pkg.exports)) {
    for (const file of typeof target === 'string' ? [target] : Object.values(target)) assert.ok(readFileSync(file), `${name} -> ${file}`);
  }
});

test('the Next.js entry is a client boundary', () => {
  assert.match(readFileSync('dist/next.js', 'utf8'), /^'use client';/);
});

test('entry points import without a browser', async () => {
  const core = await import('../dist/index.js');
  assert.deepEqual(Object.keys(core).sort(), ['ErrorCode', 'configure', 'createEngine', 'load', 'mount']);
  const react = await import('../dist/react.js');
  assert.equal(typeof react.Importer, 'object');
  assert.equal(typeof react.useImporterEngine, 'function');
  const vue = await import('../dist/vue.js');
  assert.equal(vue.Importer.name, 'TypedrowsImporter');
  const svelte = await import('../dist/svelte.js');
  assert.equal(typeof svelte.importer, 'function');
});

test('React renders on the server without touching the DOM', async () => {
  const { createElement } = await import('react');
  const { renderToString } = await import('react-dom/server');
  const { Importer } = await import('../dist/react.js');
  const html = renderToString(createElement(Importer, { schema: { fields: [{ key: 'email' }] }, className: 'box' }));
  assert.match(html, /<div class="box"><typedrows-importer/);
});

test('the Svelte component compiles', async () => {
  const { compile } = await import('svelte/compiler');
  const out = compile(readFileSync('dist/Importer.svelte', 'utf8'), { filename: 'Importer.svelte' });
  assert.match(out.js.code, /importer/);
});

test('no engine source or build output of the importer is in the package', () => {
  const files = pkg.files.join(' ');
  assert.doesNotMatch(files, /wasm|engine/);
});
