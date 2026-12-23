# typedrows-importer

A CSV and Excel importer for web apps. Your user drops a file, matches its
columns to your fields, fixes what is wrong in a spreadsheet-like grid, and
your code receives typed rows.

The file never leaves the browser. Parsing, mapping, validation and editing
run in a Web Worker on the user's device, inside a WebAssembly module that has
no network access. There is nothing to upload and no size limit set by
somebody else's server.

- CSV, TSV, XLSX, XLS and JSON; delimiter, encoding and header row detected
- Column matching by name, synonym and content, confirmed by the user
- Types: string, email, phone, date, number, integer, currency, url, boolean, enum
- Required, unique, pattern, range and cross-column rules, plus your own async checks
- A virtualised grid that stays responsive at hundreds of thousands of rows
- React, Next.js, Vue, Svelte and plain JavaScript; a headless engine if you want your own UI
- English, Norwegian, German, French, Spanish and Arabic built in; right-to-left layouts

[Live demo](https://typedrows.com) · [Docs](https://typedrows.com/docs) · [Playground](https://typedrows.com/playground)

## Install

```
npm install typedrows-importer
```

This package is small: types, wrappers and a loader. The importer itself is
fetched from `typedrows.com/w/1/` the first time it is shown. To serve those
files from your own origin, see [self-hosting](https://typedrows.com/docs#self-hosting).

## React

```tsx
import { Importer } from 'typedrows-importer/react';

const schema = {
  fields: [
    { key: 'email', label: 'Email', type: 'email', required: true, unique: true },
    { key: 'name', label: 'Full name', required: true },
    { key: 'joined', label: 'Joined', type: 'date' },
  ],
};

export function ImportContacts() {
  return (
    <Importer
      schema={schema}
      style={{ height: 560 }}
      onComplete={({ rows }) => saveContacts(rows)}
    />
  );
}
```

## Next.js

The same component, from an entry that is already marked as a Client Component:

```tsx
import { Importer } from 'typedrows-importer/next';
```

## Vue

```vue
<script setup>
import { Importer } from 'typedrows-importer/vue';
const schema = { fields: [{ key: 'email', type: 'email', required: true }] };
</script>

<template>
  <Importer :schema="schema" style="height: 560px" @complete="({ rows }) => save(rows)" />
</template>
```

## Svelte

```svelte
<script>
  import Importer from 'typedrows-importer/Importer.svelte';
  const schema = { fields: [{ key: 'email', type: 'email', required: true }] };
</script>

<Importer {schema} style="height: 560px" on:complete={(e) => save(e.detail.rows)} />
```

Or as an action: `<div use:importer={{ schema, onComplete }} />` from `typedrows-importer/svelte`.

## Plain JavaScript

```js
import { mount } from 'typedrows-importer';

const importer = mount('#import', {
  schema: { fields: [{ key: 'email', type: 'email', required: true }] },
  onComplete: ({ rows }) => save(rows),
});
```

Without a build step, use the element directly:

```html
<script type="module" src="https://typedrows.com/w/1/typedrows.js"></script>
<typedrows-importer style="height: 560px"></typedrows-importer>
```

## Headless

The same engine with no interface, for when you draw your own:

```ts
import { createEngine } from 'typedrows-importer';

const engine = await createEngine();
await engine.load(file);
const mapping = await engine.setSchema(schema);   // which column feeds which field
const summary = await engine.validate();           // rows, rows with errors, errors per field
const page = await engine.rows(0, 100);            // strings plus an error code per cell
await engine.standardise();                        // dates to ISO, numbers to plain decimals, ...
const { rows } = await engine.result();            // typed rows
engine.dispose();
```

`useImporterEngine()` in `typedrows-importer/react` and `typedrows-importer/vue` returns the
engine once it is ready and disposes it on unmount.

## Options

| Option | Meaning |
| --- | --- |
| `schema` | The fields you expect. Left out, columns and types are inferred from the file. |
| `onComplete` | Called with `{ rows, rowCount, issues, file }`. |
| `onChunk` | Receives rows in batches of up to 5,000, awaited between batches. |
| `rowHook` | Your own checks. Returns `{ row, field, message }[]`; may be async. |
| `licenseKey` | Publishable key. Not needed on localhost or preview domains. |
| `licenseToken` | Offline token (Scale). The importer then makes no network request. |
| `locale`, `dir`, `theme` | Language, direction, `light` or `dark`. |
| `messages` | Text overrides. |
| `allowInvalid` | Lets the user finish with errors remaining; they come back in `issues`. |
| `assetBase` | Where the importer's files are served from. |

## Pricing

Free on localhost, private networks and common preview domains, with every
feature. Production use needs a plan: <https://typedrows.com/pricing>.

## What is in this repository

The loader, the TypeScript types and the framework wrappers, under the MIT
licence. The importer and its engine are closed source and are not here.

Questions and bug reports: [issues](https://github.com/orja12/typedrows-js/issues)
or support@typedrows.com.
