import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { build } from '../tools/build-site.mjs';
test('docs/ holds the current check function and examples', () => {
  for (const [p, s] of Object.entries(build())) assert.equal(fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8'), s, `${p} is old: run node tools/build-site.mjs`);
});
