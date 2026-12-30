# What has been tested

2026-12-30, version 0.1.0:

- **Page checks in a real browser.** The check function ran in Google Chrome on macOS with system fonts. All 22 hand-made cases in `tests/cases.mjs` gave the expected result. The broken Chinese, Japanese and Korean examples reported 17, 17 and 18 problems over 60 widths; the fixed ones reported none.
- **Command line, without a browser.** Width parsing, range grouping, settings, exit codes, config files and report output, with a stand-in for Playwright.
- **The complete command.** Playwright and Chromium with Noto CJK fonts on Ubuntu, run by GitHub Actions on every push: all hand-made cases, both sets of examples at every default width, and the marked screenshot.

Not tested yet:

- Windows, Safari, Firefox, and review by native Japanese and Korean readers.

`npm test` skips the browser checks, and says so, when no browser is installed.
