// Real-browser checks. Needs Playwright and Chromium; skipped, not passed, when they are missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { audit, loadPlaywright } from '../skills/cjk-ui-audit/scripts/cjk_ui_audit.mjs';
import { DEFAULTS, defaultWidths } from '../skills/cjk-ui-audit/scripts/lib.mjs';
import { cases, wrapCase } from './cases.mjs';

let chromium, reason = false;
try { chromium = await loadPlaywright(); await (await chromium.launch()).close(); } catch (e) { reason = `no browser: ${e.message.split('\n')[0]}`; }
const example = (n) => new URL(`../examples/${n}.html`, import.meta.url).href;
const rules = (page) => [...new Set(page.issues.map((i) => i.rule))].sort();

test('hand-made cases, including ones that must stay silent', { skip: reason }, async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cjk-cases-'));
  for (const [name, body, width, expected] of cases) await t.test(name, async () => {
    const f = path.join(dir, 'case.html'); fs.writeFileSync(f, wrapCase(body));
    const r = await audit({ chromium, pages: [{ name, url: 'file://' + f, wait: 0 }], widths: [width], settings: DEFAULTS });
    assert.equal(r.failures, 0, r.pages[0].failure); assert.deepEqual(rules(r.pages[0]), [...expected].sort());
  });
  fs.rmSync(dir, { recursive: true });
});
test('broken examples fail and fixed examples are clean at every width', { skip: reason }, async () => {
  for (const lang of ['zh-TW', 'zh-CN', 'ja', 'ko']) {
    const r = await audit({ chromium, widths: defaultWidths(), settings: DEFAULTS, pages: [{ name: 'broken', url: example(`broken.${lang}`) }, { name: 'fixed', url: example(`fixed.${lang}`) }] });
    assert.ok(rules(r.pages[0]).includes('clipped'), lang); assert.deepEqual(r.pages[1].issues, [], lang);
  }
});
test('writes a marked screenshot', { skip: reason }, async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'cjk-shot-'));
  const r = await audit({ chromium, widths: [376], settings: DEFAULTS, out, pages: [{ name: 'broken', url: example('broken.zh-TW') }] });
  assert.ok(fs.statSync(r.pages[0].screenshot).size > 1000); fs.rmSync(out, { recursive: true });
});
