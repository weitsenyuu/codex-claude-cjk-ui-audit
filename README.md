# CJK UI Audit for Codex & Claude Code

[繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [English](README.md)

**Find the Chinese, Japanese and Korean text bugs that only show up at some screen widths.**

[**See it work**](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=en) · Node.js CLI · Agent Skill · MIT

[![A Chinese sentence looks fine at 390px. At 416px its last character drops to a line of its own and turns red. Then a map of problems at 57 widths, a live check while the width is dragged, and the line after the fix.](docs/demo.gif)](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=en)

CJK UI Audit opens your page in a real browser, sweeps it from 320px phones to desktop, and tells you what breaks and at which widths. It runs locally, calls no AI model and sends nothing anywhere.

```
broken.zh-TW.html  (60 widths, 320–1440px)
  ERROR  Clipped text (clipped) ×2
    320–376px  main > div.tabs > button:nth-of-type(2)  "超商取貨付款"
      text is 4px wider than its box
  ERROR  Orphan character (orphan) ×1
    416–424px  main > section.card:nth-of-type(1) > p.note  "下單後會在三個工作天內出貨…"
      last of 3 lines is only "款。"
```

That orphan exists between 416 and 424px only. A test at 390px never sees it.

![The same order page before and after the audit. Before: a clipped tab, a clipped payment button, a comma at the start of a line, faint small text. After: no problems.](docs/before-after.png)

## Quick start

Requires Node.js 20 or later, and Playwright in the project you run it from.

```
npm install -D playwright
npx playwright install chromium
npx skills add weitsenyuu/codex-claude-cjk-ui-audit
```

Then ask your agent: *"Audit http://localhost:3000 with cjk-ui-audit and fix what it finds."*

To use it without an agent, clone this repository and run:

```
node skills/cjk-ui-audit/scripts/cjk_ui_audit.mjs http://localhost:3000 --out cjk-ui-report
```

## What it finds

| Errors | Warnings |
| --- | --- |
| Horizontal overflow | Tight CJK line height |
| Clipped text, including text cut by a parent | Lines too long to follow |
| Orphan characters on the last line | Korean words split across lines |
| Punctuation that must not start or end a line | Small tap targets, small text, low contrast, inputs that zoom on iOS |

Text cut on purpose with an ellipsis is reported separately, as a warning. [How to fix each one](skills/cjk-ui-audit/references/fixes.md). Localized references: [繁體中文](skills/cjk-ui-audit/references/fixes.zh-TW.md), [简体中文](skills/cjk-ui-audit/references/fixes.zh-CN.md), [日本語](skills/cjk-ui-audit/references/fixes.ja.md), [한국어](skills/cjk-ui-audit/references/fixes.ko.md).

## Options

```
--widths 320-480:4   choose widths (default 320–768 in 8px steps, then 1024, 1280, 1440)
--config <file>      several pages, clicks before the check, your own limits (examples/config.json)
--out <folder>       report.json and a marked screenshot at the worst width
--lang en|zh-TW|zh-CN|ja|ko   report language (default en)
--strict             fail on warnings too, for CI
```

The terminal report is localized; machine-readable JSON, rule identifiers and raw browser errors remain unchanged.

Exit codes: 0 no errors, 1 errors found, 2 a page could not be checked.

## Limits

- It measures layout, not meaning. A break can pass and still split a name, so look at the screenshot.
- Vertical writing, images, canvas, iframes and closed shadow roots are not checked.
- Fonts change line breaks. Results on Linux CI can differ from an iPhone.
- v0.1 preview. See [TESTING.md](TESTING.md) for what has and has not been tested.

## Development

`npm install && npx playwright install chromium && npm test`. Bug reports with a small HTML sample are the most useful, above all from Japanese and Korean readers.

MIT License · Maintained by [weitsenyuu](https://github.com/weitsenyuu) · [Related projects](CREDITS.md) · Independent community tool, not affiliated with OpenAI or Anthropic.
