// Translation table checks: every row has all 10 languages, no duplicate source keys,
// and the number of hand-made 3-language blocks in components does not grow.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const dir = new URL('../frontend/src/i18n/', import.meta.url);
const rows = ['s1', 's2', 's3', 's4'].flatMap((name) => {
  const s = readFileSync(new URL(`${name}.ts`, dir), 'utf8');
  return s.slice(s.indexOf('`') + 1, s.lastIndexOf('`')).split(/\r?\n/).filter(Boolean).map((line, i) => ({ name, line: i + 1, cells: line.split('|') }));
});

test('every translation row has exactly 10 languages (uz first)', () => {
  const bad = rows.filter((r) => r.cells.length !== 10).map((r) => `${r.name}:${r.line}`);
  assert.deepEqual(bad, []);
});

test('no translation row is empty', () => {
  const empty = rows.filter((r) => r.cells.some((c) => !c.trim())).map((r) => `${r.name}:${r.line}`);
  assert.deepEqual(empty, []);
});

test('each Uzbek source key appears once, or with identical translations', () => {
  const seen = new Map<string, string>();
  const conflicts: string[] = [];
  for (const r of rows) {
    const key = r.cells[0];
    const prev = seen.get(key);
    if (prev === undefined) seen.set(key, r.cells.join('|'));
    else if (prev !== r.cells.join('|')) conflicts.push(`${key} (${r.name}:${r.line})`);
  }
  assert.deepEqual(conflicts, []);
});

// Components still hold some strings in inline objects that cover only uz/ru/en.
// Count them; the number may go down as they move into the table, never up.
test('no new 3-language blocks outside the translation table', () => {
  const srcDir = new URL('../frontend/src/', import.meta.url);
  let count = 0;
  for (const f of readdirSync(srcDir)) {
    if (!/\.(tsx|ts)$/.test(f)) continue;
    const s = readFileSync(new URL(f, srcDir), 'utf8');
    count += s.split("lang === 'uz'").length - 1;
  }
  assert.ok(count <= 27, `inline uz/ru/en ternaries: ${count} (limit 27). Add the text to the i18n table instead.`);
});

test('every task title sent by the server has a translation', () => {
  const server = readFileSync(new URL('../cloudflare/worker.ts', import.meta.url), 'utf8');
  const known = new Set(rows.map((r) => r.cells[0]));
  const missing = [...server.matchAll(/^\s+\w+: \{ title: '([^']+)', gold/gm)].map((m) => m[1]).filter((t) => !known.has(t));
  assert.deepEqual(missing, []);
});
