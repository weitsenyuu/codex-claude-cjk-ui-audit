import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultWidths, parseWidths, toRanges, formatRanges, groupIssues, validateRules, formatReport, DEFAULTS, RULES } from '../skills/cjk-ui-audit/scripts/lib.mjs';

test('default sweep covers small phones to desktop in 8px steps', () => {
  const w = defaultWidths();
  assert.equal(w[0], 320); assert.equal(w.at(-1), 1440); assert.ok(w.includes(390 - 6)); assert.equal(w[1] - w[0], 8);
});
test('widths: single, range, step, mix, duplicates', () => {
  assert.deepEqual(parseWidths('390'), [390]);
  assert.deepEqual(parseWidths('320-336'), [320, 328, 336]);
  assert.deepEqual(parseWidths('320-330:4,390,320'), [320, 324, 328, 330, 390]);
});
test('widths: bad input is refused', () => {
  for (const bad of ['', 'abc', '480-320', '100', '320-', '320-400:0', '200-4000:1']) assert.throws(() => parseWidths(bad), undefined, bad);
});
test('ranges follow the tested list, not pixel distance', () => {
  const tested = [320, 328, 336, 344, 1024, 1440];
  assert.deepEqual(toRanges([320, 328, 344, 1024], tested), [[320, 328], [344, 1024]]);
  assert.equal(formatRanges([[320, 328], [390, 390]]), '320–328px, 390px');
});
test('one bug at many widths is one issue, errors first', () => {
  const i = (rule, selector) => ({ rule, selector, text: 't', detail: 'd', box: [0, 0, 1, 1] });
  const g = groupIssues([{ width: 320, issues: [i('contrast', 'p'), i('clipped', 'b')] }, { width: 328, issues: [i('clipped', 'b')] }], [320, 328]);
  assert.equal(g.length, 2); assert.equal(g[0].rule, 'clipped'); assert.deepEqual(g[0].ranges, [[320, 328]]);
});
test('settings: unknown names and non-numbers are refused', () => {
  assert.equal(validateRules({ minTap: 48 }).minTap, 48);
  assert.equal(validateRules().minFont, DEFAULTS.minFont);
  assert.throws(() => validateRules({ minTaps: 1 })); assert.throws(() => validateRules({ minTap: '44' }));
});
test('every rule has a level and both languages', () => {
  for (const [k, r] of Object.entries(RULES)) assert.ok(/^(error|warning)$/.test(r.level) && r.en && r['zh-TW'], k);
});
test('report prints in both languages and shows failures', () => {
  const page = { name: 'home', widths: [320, 328], issues: [{ rule: 'orphan', level: 'error', selector: 'p', text: '字', detail: 'x', ranges: [[320, 320]] }] };
  const r = { errors: 1, warnings: 0, pages: [page, { name: 'bad', widths: [320], issues: [], failure: 'HTTP 404' }] };
  assert.match(formatReport(r), /Orphan character[\s\S]*320px[\s\S]*HTTP 404/);
  assert.match(formatReport(r, 'zh-TW'), /孤字/);
});

test('all rule labels and report details are localized in five languages', async () => {
  const { LANGUAGES } = await import('../skills/cjk-ui-audit/scripts/lib.mjs');
  const { localizeDetail } = await import('../skills/cjk-ui-audit/scripts/report-details.mjs');
  const details = ['page scrolls sideways: content 500px, viewport 390px','text is 7px wider than its box','text is 8px taller than its box','text runs from -1px to 500px, viewport 390px','last of 3 lines is only "款。"', 'line 2 starts with "。"', 'line 1 ends with "（"', '"공휴|일" is split across lines', 'line-height 1.20, recommended 1.5 or more', 'about 50 full-width characters per line, recommended 40 or fewer', '11px, recommended 12px or more', '2.30:1, needs 4.5:1', '14px input text makes iOS Safari zoom in, use 16px or more', '32×33px, recommended 44×44px'];
  for (const lang of LANGUAGES) {
    for (const rule of Object.values(RULES)) assert.ok(rule[lang], lang);
    for (const detail of details) {
      const localized = localizeDetail(detail, lang);
      if (lang === 'en') assert.equal(localized, detail);
      else assert.notEqual(localized, detail, lang);
    }
    assert.match(formatReport({errors:1,warnings:0,pages:[{name:'test',widths:[390],issues:[{rule:'clipped',level:'error',selector:'p',detail:details[1],ranges:[[390,390]]}]}]}, lang), new RegExp(RULES.clipped[lang]));
  }
});
