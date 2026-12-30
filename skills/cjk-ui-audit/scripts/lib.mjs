// Pure helpers: no browser, no file system. Covered by tests/lib.test.mjs.
import { localizeDetail } from './report-details.mjs';
export const LANGUAGES = Object.freeze(['en', 'zh-TW', 'zh-CN', 'ja', 'ko']);
export const DEFAULTS = {
  minTap: 44, minFont: 12, minLineHeight: 1.5, maxLineChars: 40,
  orphanMin: 2, orphanMaxText: 400, touchMaxWidth: 1024,
};

export const RULES = {
  overflow: { level: 'error', en: 'Horizontal overflow', 'zh-TW': '水平溢出', 'zh-CN': "水平溢出", ja: "横方向のはみ出し", ko: "가로 넘침" },
  clipped: { level: 'error', en: 'Clipped text', 'zh-TW': '文字被切掉', 'zh-CN': "文字被裁切", ja: "文字の欠け", ko: "글자 잘림" },
  orphan: { level: 'error', en: 'Orphan character', 'zh-TW': '孤字', 'zh-CN': "孤字", ja: "行末の孤立文字", ko: "마지막 줄의 외톨이 글자" },
  kinsoku: { level: 'error', en: 'Bad line start or end', 'zh-TW': '標點避頭尾錯誤', 'zh-CN': "行首行尾标点错误", ja: "禁則処理違反", ko: "줄 시작·끝 문장부호 오류" },
  'line-height': { level: 'warning', en: 'Tight CJK line height', 'zh-TW': '行高太擠', 'zh-CN': "行高太小", ja: "行間が狭い", ko: "줄 간격 부족" },
  'line-length': { level: 'warning', en: 'Long CJK lines', 'zh-TW': '一行太長', 'zh-CN': "单行太长", ja: "1行が長すぎる", ko: "한 줄이 너무 김" },
  'word-split': { level: 'warning', en: 'Korean word split', 'zh-TW': '韓文單字被拆行', 'zh-CN': "韩文单词被拆行", ja: "韓国語の単語が途中で改行", ko: "한국어 단어가 줄 중간에서 끊김" },
  truncated: { level: 'warning', en: 'Truncated on purpose', 'zh-TW': '刻意截斷', 'zh-CN': "有意截断", ja: "意図的な省略", ko: "의도적인 말줄임" },
  'tap-target': { level: 'warning', en: 'Small tap target', 'zh-TW': '點擊範圍太小', 'zh-CN': "点击区域太小", ja: "タップ領域が小さい", ko: "터치 영역이 작음" },
  'input-zoom': { level: 'warning', en: 'Input zooms on iOS', 'zh-TW': '輸入框在 iOS 會放大', 'zh-CN': "输入框触发 iOS 放大", ja: "iOSで入力欄が拡大", ko: "iOS 입력란 확대" },
  'font-size': { level: 'warning', en: 'Small text', 'zh-TW': '字太小', 'zh-CN': "字号太小", ja: "文字が小さい", ko: "글자가 작음" },
  contrast: { level: 'warning', en: 'Low contrast', 'zh-TW': '對比不足', 'zh-CN': "对比度不足", ja: "コントラスト不足", ko: "명암 대비 부족" },
};

// 320 to 768 in 8px steps, then three desktop widths. A CJK character is usually 14 to 16px wide,
// so an 8px step does not jump over a width where one more character wraps.
export function defaultWidths() {
  const out = [];
  for (let w = 320; w <= 768; w += 8) out.push(w);
  return [...out, 1024, 1280, 1440];
}

// "390", "320-480", "320-480:4", or a comma-separated mix.
export function parseWidths(text) {
  const out = new Set();
  for (const part of String(text).split(',').map((p) => p.trim())) {
    const m = part.match(/^(\d+)(?:-(\d+)(?::(\d+))?)?$/);
    if (!m) throw new Error(`Cannot read width "${part}". Use 390, 320-480 or 320-480:4.`);
    const from = Number(m[1]), to = Number(m[2] ?? m[1]), step = Number(m[3] ?? 8);
    if (from < 200 || to > 4000 || to < from || step < 1) throw new Error(`Width "${part}" must run upward between 200 and 4000.`);
    for (let w = from; w <= to; w += step) out.add(w);
    out.add(to);
  }
  if (out.size > 300) throw new Error(`${out.size} widths is too many. Use a larger step.`);
  return [...out].sort((a, b) => a - b);
}

// Turns failing widths into ranges of neighbours in the tested list.
export function toRanges(failed, tested) {
  const set = new Set(failed), ranges = []; let open = null;
  for (const w of tested) {
    if (set.has(w)) { if (open) open[1] = w; else ranges.push((open = [w, w])); }
    else open = null;
  }
  return ranges;
}
export const formatRanges = (ranges) => ranges.map(([a, b]) => (a === b ? `${a}px` : `${a}–${b}px`)).join(', ');

export function groupIssues(samples, tested) {
  const map = new Map();
  for (const { width, issues } of samples) for (const i of issues) {
    const key = i.rule + '\n' + i.selector;
    let g = map.get(key);
    if (!g) map.set(key, (g = { rule: i.rule, level: RULES[i.rule].level, selector: i.selector, text: i.text, detail: i.detail, widths: [] }));
    g.widths.push(width);
  }
  const order = Object.keys(RULES);
  return [...map.values()]
    .map((g) => ({ ...g, ranges: toRanges(g.widths, tested) }))
    .sort((a, b) => order.indexOf(a.rule) - order.indexOf(b.rule));
}

export function validateRules(rules = {}) {
  for (const [k, v] of Object.entries(rules)) {
    if (!(k in DEFAULTS)) throw new Error(`Unknown setting "${k}". Known: ${Object.keys(DEFAULTS).join(', ')}`);
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`Setting "${k}" must be a number.`);
  }
  return { ...DEFAULTS, ...rules };
}

const WORDS = {
  en: { error: 'ERROR', warning: 'WARN', none: 'No problems found', fail: 'could not be checked', tested: (n, a, b) => `${n} widths, ${a}–${b}px`, total: (e, w) => `${e} error(s), ${w} warning(s)`, more: (n) => `… and ${n} more in report.json` },
  'zh-TW': { error: '錯誤', warning: '警告', none: '沒有發現問題', fail: '無法檢查', tested: (n, a, b) => `${n} 種寬度，${a}–${b}px`, total: (e, w) => `${e} 個錯誤，${w} 個警告`, more: (n) => `… 還有 ${n} 個，見 report.json` },
  'zh-CN': { error: '错误', warning: '警告', none: '未发现问题', fail: '无法检查', tested: (n,a,b) => `${n} 种宽度，${a}–${b}px`, total: (e,w) => `${e} 个错误，${w} 个警告`, more: n => `… 还有 ${n} 个，见 report.json` },
  ja: { error: 'エラー', warning: '警告', none: '問題は見つかりませんでした', fail: '検査できませんでした', tested: (n,a,b) => `${n} 種類の幅、${a}–${b}px`, total: (e,w) => `エラー ${e} 件、警告 ${w} 件`, more: n => `… 残り ${n} 件は report.json を参照` },
  ko: { error: '오류', warning: '경고', none: '문제가 없습니다', fail: '검사할 수 없음', tested: (n,a,b) => `${n}개 너비, ${a}–${b}px`, total: (e,w) => `오류 ${e}개, 경고 ${w}개`, more: n => `… 나머지 ${n}개는 report.json 참조` },
};
export function formatReport(report, lang = 'en', limit = 8) {
  const t = WORDS[lang] ?? WORDS.en, out = [];
  for (const p of report.pages) {
    out.push('', `${p.name}  (${t.tested(p.widths.length, p.widths[0], p.widths.at(-1))})`);
    if (p.failure) { out.push(`  ${t.error}  ${t.fail}: ${p.failure}`); continue; }
    if (!p.issues.length) out.push(`  ${t.none}`);
    const byRule = Map.groupBy ? Map.groupBy(p.issues, (i) => i.rule) : p.issues.reduce((m, i) => m.set(i.rule, [...(m.get(i.rule) ?? []), i]), new Map());
    for (const [rule, list] of byRule) {
      out.push(`  ${t[RULES[rule].level]}  ${RULES[rule][lang] ?? RULES[rule].en} (${rule}) ×${list.length}`);
      for (const i of list.slice(0, limit)) out.push(`    ${formatRanges(i.ranges)}  ${i.selector}${i.text ? `  "${i.text}"` : ''}`, `      ${localizeDetail(i.detail, lang)}`);
      if (list.length > limit) out.push(`    ${t.more(list.length - limit)}`);
    }
    if (p.screenshot) out.push(`  → ${p.screenshot}`);
  }
  out.push('', t.total(report.errors, report.warnings));
  return out.join('\n').trimStart();
}
