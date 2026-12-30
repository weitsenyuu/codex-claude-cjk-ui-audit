// The command line without a real browser: a stand-in for Playwright returns canned page results.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main, resolveTarget } from '../skills/cjk-ui-audit/scripts/cjk_ui_audit.mjs';

const page = fileURLToPath(new URL('../examples/broken.zh-TW.html', import.meta.url));
const issue = (rule) => ({ rule, selector: 'p', text: '字', detail: 'd', box: [0, 0, 10, 10] });
function fake({ issues = () => [], status = 200, log = [] } = {}) {
  let width = 0;
  const p = {
    goto: async () => ({ status: () => status }), waitForTimeout: async () => {},
    setViewportSize: async (s) => { width = s.width; log.push(width); },
    evaluate: async (fn) => (fn.name === 'pageCheck' ? issues(width) : false),
    locator: (s) => ({ first: () => ({ click: async () => log.push('click ' + s) }) }),
    screenshot: async ({ path: f }) => { log.push('shot'); fs.writeFileSync(f, ''); },
  };
  return { launch: async () => ({ newContext: async () => ({ newPage: async () => p, close: async () => {} }), close: async () => log.push('closed') }) };
}
const run = async (argv, chromium) => { const out = [], err = []; const code = await main(argv, { chromium, log: (x) => out.push(x), error: (x) => err.push(x) }); return { code, out: out.join('\n'), err: err.join('\n') }; };

test('exit 0 when clean, 1 on errors, warnings only fail with --strict', async () => {
  assert.equal((await run([page], fake())).code, 0);
  assert.equal((await run([page], fake({ issues: () => [issue('clipped')] }))).code, 1);
  assert.equal((await run([page], fake({ issues: () => [issue('contrast')] }))).code, 0);
  assert.equal((await run([page, '--strict'], fake({ issues: () => [issue('contrast')] }))).code, 1);
});
test('exit 2 when a page cannot be opened, and the browser is closed', async () => {
  const log = []; const r = await run([page], fake({ status: 500, log }));
  assert.equal(r.code, 2); assert.match(r.out, /HTTP 500/); assert.ok(log.includes('closed'));
});
test('exit 2 on wrong usage', async () => {
  for (const a of [[], ['missing.html'], [page, '--widths', 'x'], [page, '--lang', 'fr'], [page, '--nope'], [page, '--height', '1']]) assert.equal((await run(a, fake())).code, 2, a.join(' '));
});
test('sweeps the asked widths and reports the failing range', async () => {
  const log = []; const r = await run([page, '--widths', '320-344', '--json'], fake({ log, issues: (w) => (w < 340 ? [issue('clipped')] : []) }));
  assert.deepEqual(log.filter(Number), [320, 328, 336, 344]);
  assert.deepEqual(JSON.parse(r.out).pages[0].issues[0].ranges, [[320, 336]]);
});
test('--out writes the report and a screenshot at the worst width', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cjk-'));
  await run([page, '--widths', '320-336', '--out', dir], fake({ issues: (w) => (w === 328 ? [issue('clipped')] : [issue('contrast')]) }));
  const r = JSON.parse(fs.readFileSync(path.join(dir, 'report.json'), 'utf8'));
  assert.match(r.pages[0].screenshot, /-328\.png$/); assert.ok(fs.existsSync(r.pages[0].screenshot));
  fs.rmSync(dir, { recursive: true });
});
test('config: base address, steps and settings', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cjk-')), f = path.join(dir, 'c.json'), log = [];
  fs.writeFileSync(f, JSON.stringify({ base: 'http://localhost:3000/app', widths: '390', pages: [{ url: 'menu', steps: [{ click: '#m' }] }] }));
  const r = await run(['--config', f, '--json'], fake({ log }));
  assert.equal(JSON.parse(r.out).pages[0].url, 'http://localhost:3000/app/menu'); assert.ok(log.includes('click #m'));
  fs.writeFileSync(f, JSON.stringify({ settings: { nope: 1 }, pages: [{ url: 'http://localhost' }] }));
  assert.equal((await run(['--config', f], fake())).code, 2);
  fs.rmSync(dir, { recursive: true });
});
test('targets: only web addresses and existing files', () => {
  assert.equal(resolveTarget('https://example.com/a'), 'https://example.com/a');
  assert.match(resolveTarget(page), /^file:/); assert.throws(() => resolveTarget('nope.html'));
});

test('the CLI accepts all five report languages without changing JSON or exit codes', async () => {
  const langs = ['en','zh-TW','zh-CN','ja','ko'];
  const fixture = () => fake({issues:()=>[{...issue('clipped'),detail:'text is 4px wider than its box'}]});
  const results = [];
  for (const lang of langs) {
    const human = await run([page,'--widths','390','--lang',lang],fixture());
    assert.equal(human.code, 1, lang);
    results.push(human.out);
    const json = await run([page,'--widths','390','--lang',lang,'--json'],fixture());
    assert.equal(json.code,1,lang);
    assert.equal(JSON.parse(json.out).pages[0].issues[0].detail,'text is 4px wider than its box');
  }
  assert.equal(new Set(results).size,5);
});
