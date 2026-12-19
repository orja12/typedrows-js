// tsc drops the directive Next.js needs at the top of the client entry, and
// Importer.svelte imports the built action; fix both after compiling.
import { cpSync, readFileSync, writeFileSync } from 'node:fs';

const next = readFileSync('dist/next.js', 'utf8');
if (!next.startsWith("'use client'")) writeFileSync('dist/next.js', `'use client';\n${next.replace(/^['"]use client['"];?\n?/m, '')}`);
cpSync('src/Importer.svelte', 'dist/Importer.svelte');
