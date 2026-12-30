import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { build } from '../tools/build-site.mjs';
test('docs/ holds the current check function and examples', () => {
  for (const [p, s] of Object.entries(build())) assert.equal(fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8'), s, `${p} is old: run node tools/build-site.mjs`);
});

test('all five language readmes link each other and localized references exist', () => {
  const files = ['README.md','README.zh-TW.md','README.zh-CN.md','README.ja.md','README.ko.md'];
  for (const file of files) {
    const s = fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
    for (const target of files) assert.ok(s.includes('('+target+')'), file+' → '+target);
  }
  for (const lang of ['zh-TW','zh-CN','ja','ko']) assert.ok(fs.existsSync(new URL('../skills/cjk-ui-audit/references/fixes.'+lang+'.md',import.meta.url)));
});

test('the site translations cover each UI string, rule label and demo caption', async () => {
  const vm = await import('node:vm');
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(new URL('../docs/i18n.js',import.meta.url),'utf8')+'\nthis.copy=COPY;',context);
  const src = fs.readFileSync(new URL('../docs/app.js',import.meta.url),'utf8');
  const keys = [...src.matchAll(/\bt\('([^']*)',\s*'([^']*)'\)/g)].map(m=>m[2]);
  for (const m of src.matchAll(/(?:h|p): \['[^']*', '([^']*)'\]/g)) keys.push(m[1]);
  for (const m of src.matchAll(/\['(?:error|warning)', '[^']*', '([^']*)'\]/g)) keys.push(m[1]);
  for (const key of keys) assert.ok(context.copy[key]?.length === 3 && context.copy[key].every(Boolean),key);
});
