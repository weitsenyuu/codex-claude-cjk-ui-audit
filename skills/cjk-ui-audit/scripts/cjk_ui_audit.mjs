#!/usr/bin/env node
// Audits a web page for CJK text and mobile layout bugs across many widths.
// Local only: opens the pages you name, reads them, sends nothing anywhere.
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { pageCheck } from './page_check.mjs';
import { LANGUAGES, RULES, defaultWidths, parseWidths, groupIssues, validateRules, formatReport } from './lib.mjs';

const HELP = `Usage: node cjk_ui_audit.mjs <url or .html file…> [options]

  --widths <list>    390 | 320-480 | 320-480:4 | 320-480,768   (default: 320-768:8,1024,1280,1440)
  --config <file>    JSON with pages, steps and settings (see examples/config.json)
  --out <folder>     write report.json and one marked screenshot per page
  --storage <file>   Playwright storage state, for pages behind a sign-in
  --height <px>      viewport height (default 844)
  --lang <en|zh-TW|zh-CN|ja|ko>  report language (default en)
  --json             print the full report as JSON
  --strict           exit 1 on warnings too

Exit codes: 0 no errors, 1 errors found, 2 could not run or a page could not be opened.`;

export async function loadPlaywright() {
  for (const from of [import.meta.url, pathToFileURL(path.join(process.cwd(), 'package.json')).href]) {
    for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
      try { return createRequire(from)(name).chromium; } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
    }
  }
  throw new Error('Playwright was not found. In your project run:\n  npm install -D playwright\n  npx playwright install chromium');
}

export function resolveTarget(target, base, dir = process.cwd()) {
  if (/^(https?|file):\/\//i.test(target)) return target;
  if (base) return new URL(target, base.endsWith('/') ? base : base + '/').href;
  const file = path.resolve(dir, target);
  if (!fs.existsSync(file)) throw new Error(`"${target}" is not a URL or an existing file.`);
  return pathToFileURL(file).href;
}

async function settle(page, ms) {
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))));
  if (ms) await page.waitForTimeout(ms);
}

// Red boxes for errors, orange for warnings. Drawn on top, then thrown away with the page.
function drawBoxes({ issues, levels }) {
  const errorsLast = [...issues].sort((a, b) => (levels[a.rule] === 'error') - (levels[b.rule] === 'error'));
  for (const i of errorsLast) {
    const d = document.createElement('div'); const [x, y, w, h] = i.box; const c = levels[i.rule] === 'error' ? '#d92d20' : '#dc6803';
    d.style.cssText = `position:absolute;z-index:2147483647;pointer-events:none;box-sizing:border-box;left:${x - 2}px;top:${y - 2}px;width:${w + 4}px;height:${h + 4}px;border:2px solid ${c};border-radius:4px`;
    document.documentElement.append(d);
  }
}

export async function audit({ chromium, pages, widths, height = 844, settings, storage, out, now = () => new Date() }) {
  const browser = await chromium.launch();
  const report = { tool: 'cjk-ui-audit', version: '0.1.0', createdAt: now().toISOString(), settings, errors: 0, warnings: 0, failures: 0, pages: [] };
  const levels = Object.fromEntries(Object.entries(RULES).map(([k, v]) => [k, v.level]));
  const names = new Set();
  try {
    for (const p of pages) {
      const entry = { name: p.name, url: p.url, widths, issues: [] };
      report.pages.push(entry);
      const context = await browser.newContext({ viewport: { width: widths[0], height }, reducedMotion: 'reduce', ...(storage && { storageState: storage }) });
      try {
        const page = await context.newPage();
        const response = await page.goto(p.url, { waitUntil: 'load', timeout: 30000 });
        if (response && response.status() >= 400) throw new Error(`HTTP ${response.status()}`);
        await settle(page, p.wait ?? 300);
        for (const step of p.steps ?? []) {
          if (step.click) await page.locator(step.click).first().click({ timeout: 5000 });
          if (step.wait) await page.waitForTimeout(step.wait);
        }
        if (await page.evaluate(() => !document.body.innerText.trim())) throw new Error('the page has no text');
        const samples = [];
        for (const width of widths) {
          await page.setViewportSize({ width, height });
          await settle(page, 60);
          samples.push({ width, issues: await page.evaluate(pageCheck, settings) });
        }
        entry.issues = groupIssues(samples, widths);
        if (out && entry.issues.length) {
          const score = (s) => s.issues.reduce((n, i) => n + (levels[i.rule] === 'error' ? 100 : 1), 0);
          const worst = samples.reduce((a, b) => (score(b) > score(a) ? b : a));
          await page.setViewportSize({ width: worst.width, height });
          await settle(page, 60);
          await page.evaluate(drawBoxes, { issues: worst.issues, levels });
          let base = p.name.replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'page';
          for (let n = 2, b = base; names.has(base); n++) base = `${b}-${n}`;
          names.add(base);
          entry.screenshot = path.join(out, `${base}-${worst.width}.png`);
          await page.screenshot({ path: entry.screenshot, fullPage: true });
        }
      } catch (e) {
        entry.failure = String(e.message).split('\n')[0]; report.failures++;
      } finally { await context.close(); }
      report.errors += entry.issues.filter((i) => i.level === 'error').length;
      report.warnings += entry.issues.filter((i) => i.level === 'warning').length;
    }
  } finally { await browser.close(); }
  return report;
}

export async function main(argv, { chromium, log = console.log, error = console.error } = {}) {
  try {
    const { values: v, positionals } = parseArgs({ args: argv, allowPositionals: true, options: {
      widths: { type: 'string' }, config: { type: 'string' }, out: { type: 'string' }, storage: { type: 'string' }, height: { type: 'string' },
      lang: { type: 'string', default: 'en' }, json: { type: 'boolean' }, strict: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
    if (v.help) { log(HELP); return 0; }
    if (!LANGUAGES.includes(v.lang)) throw new Error(`--lang must be one of ${LANGUAGES.join(', ')}`);
    const config = v.config ? JSON.parse(fs.readFileSync(v.config, 'utf8')) : {};
    const dir = v.config ? path.dirname(path.resolve(v.config)) : process.cwd();
    const pages = [
      ...(config.pages ?? []).map((p) => ({ ...p, url: resolveTarget(p.url, config.base, dir), name: p.name ?? p.url })),
      ...positionals.map((t) => ({ url: resolveTarget(t), name: t })),
    ];
    if (!pages.length) { error(HELP); return 2; }
    const widths = v.widths ? parseWidths(v.widths) : config.widths ? parseWidths(config.widths) : defaultWidths();
    const height = Number(v.height ?? config.height ?? 844);
    if (!Number.isInteger(height) || height < 200 || height > 4000) throw new Error('--height must be a whole number from 200 to 4000');
    const settings = validateRules(config.settings);
    if (v.out) fs.mkdirSync(v.out, { recursive: true });
    const report = await audit({ chromium: chromium ?? await loadPlaywright(), pages, widths, height, settings, storage: v.storage, out: v.out });
    if (v.out) fs.writeFileSync(path.join(v.out, 'report.json'), JSON.stringify(report, null, 2));
    log(v.json ? JSON.stringify(report, null, 2) : formatReport(report, v.lang));
    if (report.failures) return 2;
    return report.errors || (v.strict && report.warnings) ? 1 : 0;
  } catch (e) { error(e.message); return 2; }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main(process.argv.slice(2));
