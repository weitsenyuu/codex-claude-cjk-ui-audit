# What has been tested

2026-12-30, version 0.1.0:

- **Page checks in a real browser.** The check function ran in Google Chrome on macOS with system fonts. All 22 hand-made cases in `tests/cases.mjs` gave the expected result. The broken Chinese, Japanese and Korean examples reported 17, 17 and 18 problems over 60 widths; the fixed ones reported none.
- **Command line, without a browser.** Width parsing, range grouping, settings, exit codes, config files and report output, with a stand-in for Playwright.
- **The complete command.** Playwright and Chromium with Noto CJK fonts on Ubuntu, run by GitHub Actions on every push: all hand-made cases, both sets of examples at every default width, and the marked screenshot.

Not tested yet:

- Windows, Safari, Firefox, and review by native Japanese and Korean readers.

`npm test` skips the browser checks, and says so, when no browser is installed.

## Localization update

- Five-language terminal report (English, Traditional Chinese, Simplified Chinese, Japanese and Korean), including rule labels and diagnostic details. JSON output, rule IDs, original browser errors and exit codes remain unchanged.
- Added Simplified Chinese broken/fixed examples; browser tests now exercise four CJK locales at every default width.
- The interactive site has five UI languages, browser-language detection, explicit language URLs and independently selectable CJK demo languages. Browser tests cover these switches; translation keys and README links are checked.
- Japanese and Korean wording is not yet reviewed by native speakers; feedback is welcome.

2026-12-30 localization verification: 46/46 tests passed with Playwright 1.65.2 Chromium on macOS (zero skips), including the original 22 hand-made cases and all 60 default widths for broken/fixed examples in four CJK locales. The actual CLI printed localized diagnostics in all five report languages. The website was checked on 320px and 390px mobile and 1440px desktop; language switching and the interactive samples were verified in Chromium. Native-language review and Safari/Firefox/Windows remain unverified.

2026-12-30 scrolling regression: the previous localization commit could stop at scene 4.42 when the wheel was over the report or closed language selector. A new Chromium test reproduces the failure before the fix and passes afterward at 1004×762, including reverse navigation, native scroll settlement and changing language during a transition. Manual checks at 390×844 and 1440×900 also confirm that an overflowing result list scrolls internally and navigation continues at its boundary.

2027-01-02 website redesign: 49/49 tests passed in Chromium on macOS (zero skips). `tests/site-locales.test.mjs` now follows the new page structure and also checks that the opening sentence really wraps differently at 390px and 416px. Run `node tests/site-look.cjs` with Playwright and its Chromium and WebKit engines installed. It opens every page of the site in all five languages at 12 sizes, including the height Safari leaves on an iPhone, and checks that nothing overlaps, leaves the screen or moves by itself. It also covers the controls, copying, rotation and a slow stylesheet. Pass a URL to check a published copy. A physical iPhone is not part of this test.
