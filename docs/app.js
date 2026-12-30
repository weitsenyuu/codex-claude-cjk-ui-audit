'use strict';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const repo = 'https://github.com/weitsenyuu/codex-claude-cjk-ui-audit';
let locale = initialLocale();
const t = (zh, english) => locale === 'en' ? english : locale === 'zh-TW' ? zh : COPY[english]?.[['zh-CN','ja','ko'].indexOf(locale)] ?? english;
const sampleLocale = () => locale === 'en' ? 'zh-TW' : locale;
const options = (langs, selected) => langs.map(l => `<option value="${l}" lang="${l}"${l === selected ? ' selected' : ''}>${LOCALES[l]}</option>`).join('');

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const paths = { down: 'M12 4v16m-6-6 6 6 6-6', external: 'M6 18 18 6M6 6h12v12', globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18Z', again: 'M4 11a8 8 0 1 1 2 6M4 4v7h7' };
const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`;
const RULES = {
  overflow: ['error', '水平溢出', 'Overflow'], clipped: ['error', '文字被切掉', 'Clipped text'], orphan: ['error', '孤字', 'Orphan'], kinsoku: ['error', '標點避頭尾', 'Bad line start'],
  'line-height': ['warning', '行高太擠', 'Tight lines'], 'word-split': ['warning', '韓文拆字', 'Word split'], 'tap-target': ['warning', '按鈕太小', 'Small target'],
  'font-size': ['warning', '字太小', 'Small text'], contrast: ['warning', '對比不足', 'Low contrast'], 'line-length': ['warning', '一行太長', 'Long lines'], truncated: ['warning', '刻意截斷', 'Truncated'], 'input-zoom': ['warning', '輸入框放大', 'Input zoom'],
};
const ruleName = (r) => t(RULES[r][1], RULES[r][2]);
const SETTINGS = { minTap: 44, minFont: 12, minLineHeight: 1.5, maxLineChars: 40, orphanMin: 2, orphanMaxText: 400, touchMaxWidth: 1024 };

/* The example page runs in a frame, with the real audit inside it. */
const inside = (key) => `(${function (settings, key) {
  let marks = [];
  addEventListener('message', (e) => {
    if (!e.data || e.data.cjk !== 'run') return;
    const go = (tries) => {
      if (innerWidth !== e.data.width && tries) { requestAnimationFrame(() => go(tries - 1)); return; }
      marks.forEach((m) => m.remove()); marks = [];
      const issues = pageCheck(settings);
      if (e.data.draw) for (const i of issues.sort((a, b) => e.data.errors.includes(a.rule) - e.data.errors.includes(b.rule))) {
        if (i.selector === 'html') continue;
        const d = document.createElement('div'), [x, y, w, h] = i.box;
        d.style.cssText = `position:absolute;pointer-events:none;box-sizing:border-box;left:${x - 2}px;top:${y - 2}px;width:${w + 4}px;height:${h + 4}px;border:2px solid ${e.data.errors.includes(i.rule) ? '#d92d20' : '#dc6803'};border-radius:4px`;
        document.documentElement.append(d); marks.push(d);
      }
      parent.postMessage({ cjk: 'done', id: e.data.id, issues: issues.map((i) => ({ rule: i.rule })) }, '*');
    };
    go(20);
  });
  parent.postMessage({ cjk: 'ready', key }, '*');
}})(${JSON.stringify(SETTINGS)}, ${key})`;
const waiting = new Map(), ready = new Map(); let seq = 0;
addEventListener('message', (e) => {
  if (e.data?.cjk === 'ready') { ready.get(e.data.key)?.(); ready.delete(e.data.key); }
  if (e.data?.cjk === 'done') { waiting.get(e.data.id)?.(e.data.issues); waiting.delete(e.data.id); }
});
function load(frame, kind, lang) {
  return new Promise((done) => { const key = ++seq; ready.set(key, done); frame.srcdoc = EXAMPLES[`${kind}.${lang}`].replace('</body>', () => `<script>${pageCheck.toString()};${inside(key)}<\/script></body>`); });
}
function check(frame, width, draw = false) {
  frame.style.width = width + 'px'; frame.getBoundingClientRect();
  return new Promise((done) => { const id = ++seq; waiting.set(id, done); frame.contentWindow?.postMessage({ cjk: 'run', id, width, draw, errors: Object.keys(RULES).filter((r) => RULES[r][0] === 'error') }, '*'); });
}

/* Live check */
const lab = { kind: 'broken', width: 416, touched: false, toured: false, run: 0, ok: null };
async function showWidth() {
  const mine = ++lab.run, frame = $('#frame'), stage = $('.stage');
  $('#width').value = lab.width; $('#shown').textContent = lab.width + 'px';
  const scale = Math.min(1.25, (stage.clientWidth - 8) / 480, stage.clientHeight / 440);
  frame.style.transform = `scale(${scale}) translateX(-50%)`;
  await lab.ok;
  const issues = await check(frame, lab.width, true);
  if (mine !== lab.run) return;
  const count = new Map(); for (const i of issues) count.set(i.rule, (count.get(i.rule) ?? 0) + 1);
  const order = Object.keys(RULES).filter((r) => count.has(r));
  const html = order.length ? order.map((r) => `<li class="${RULES[r][0]}">${ruleName(r)}${count.get(r) > 1 ? ' × ' + count.get(r) : ''}</li>`).join('') : `<li class="ok">${t('這個寬度沒有問題', 'No problems at this width')}</li>`;
  if ($('#found').innerHTML !== html) $('#found').innerHTML = html;
}
function setKind(kind) {
  lab.kind = kind; $$('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === kind));
  lab.ok = load($('#frame'), kind, $('#lab-lang').value); return showWidth();
}
async function tour() {
  if (lab.toured) return; lab.toured = true;
  if (reduce.matches) return;
  for (let w = 320; w <= 416 && !lab.touched; w += 4) { lab.width = w; await showWidth(); await new Promise((r) => setTimeout(r, 60)); }
}

/* Width map, measured on this device */
const map = { lang: sampleLocale(), run: 0, drawn: false };
async function drawMap(lang) {
  const mine = ++map.run; map.lang = lang; map.drawn = true;
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  const widths = []; for (let w = 320; w <= 768; w += 8) widths.push(w);
  const frame = document.createElement('iframe'); frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;left:0;top:0;height:844px;border:0;opacity:0;pointer-events:none;z-index:-1';
  document.body.append(frame); await load(frame, 'broken', lang);
  const rows = new Map();
  for (const [n, w] of widths.entries()) for (const i of await check(frame, w)) { if (!rows.has(i.rule)) rows.set(i.rule, new Set()); rows.get(i.rule).add(n); }
  frame.remove(); if (mine !== map.run) return;
  const el = $('#rows'); el.className = 'rows'; void el.offsetWidth;
  el.innerHTML = Object.keys(RULES).filter((r) => rows.has(r)).map((r) => {
    const s = rows.get(r), hit = widths.filter((_, n) => s.has(n));
    return `<div class="row"><span>${ruleName(r)}</span><div class="cells" style="--n:${widths.length}" role="img" aria-label="${hit.length} / ${widths.length}, ${hit[0]}–${hit.at(-1)}px">${widths.map((w, n) => `<i style="--i:${n}" class="${s.has(n) ? RULES[r][0] : ''}"></i>`).join('')}</div></div>`;
  }).join('');
  el.classList.add('ready');
}

/* One problem per page: the text shows the bug, then repairs itself. '|' marks the line break. */
const DEMOS = [
  { h: ['最後一行，只剩一個字。', 'One character, left alone.'], p: ['讀者的眼睛要為了一個字，多跳一整行。', 'The eye jumps a whole line for one character.'], a: '我們會再辦理退|款。', b: '我們會再辦|理退款。', bad: '款。' },
  { h: ['標點，跑到了行首。', 'Punctuation opens the line.'], p: ['中文和日文的逗號、句號，不該出現在一行的開頭。', 'Chinese and Japanese commas should never start a line.'], a: '我們會先通知你|，再辦理退款', b: '我們會先通知|你，再辦理退款', bad: '，' },
  { h: ['按鈕上的字，被切掉了。', 'The label gets cut off.'], p: ['英文放得下的按鈕，換成中文就可能少一截。', 'A box sized for English can lose the end of a Chinese label.'], button: '前往安全付款頁面' },
  { h: ['韓文單字，被拆成兩半。', 'A Korean word splits in two.'], p: ['韓文用空格分詞，瀏覽器卻可能從單字中間換行。', 'Korean puts spaces between words. Browsers may still break inside one.'], a: '주말과 공휴|일 제외', b: '주말과 |공휴일 제외', bad: '공휴일' },
];
const timers = [];
function setLines(n, fixed) {
  const d = DEMOS[n], el = $$('.rule')[n], box = el.querySelector('.lines');
  el.classList.toggle('fixed', fixed);
  el.querySelector('.state').innerHTML = `${fixed ? t('修好了', 'Fixed') : t('修正前', 'Before')} ${icon('again')}`;
  if (!box) return;
  const text = fixed ? d.b : d.a, plain = text.replace('|', ''), at = plain.indexOf(d.bad);
  let spans = [...box.querySelectorAll('span')];
  const first = !spans.length, was = spans.map((s) => s.getBoundingClientRect());
  if (first) spans = [...plain].map((c, i) => { const s = document.createElement('span'); s.textContent = c; if (i >= at && i < at + d.bad.length) s.className = 'bad'; return s; });
  const lines = [document.createElement('div'), document.createElement('div')], cut = text.indexOf('|');
  spans.forEach((s, i) => lines[i < cut ? 0 : 1].append(s));
  box.replaceChildren(...lines);
  if (first || reduce.matches) return;
  spans.forEach((s, i) => { const now = s.getBoundingClientRect(), x = was[i].left - now.left, y = was[i].top - now.top; if (Math.abs(x) + Math.abs(y) > 1) s.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 750, easing: 'cubic-bezier(.3,1.3,.4,1)' }); });
}
function play(n) { clearTimeout(timers[n]); setLines(n, false); timers[n] = setTimeout(() => setLines(n, true), 1300); }

/* Pages. at = first step, to = last step. */
const PAGES = [
  { id: 'open', at: 0, to: 0 }, { id: 'width', at: 1, to: 2, dark: true }, { id: 'map', at: 3, to: 3 }, { id: 'lab', at: 4, to: 4 },
  { id: 'rules', at: 5, to: 8 }, { id: 'start', at: 9, to: 9, dark: true }, { id: 'end', at: 10, to: 10 },
];
const LAST = 10, Z = { open: 1, width: 2, map: 3, lab: 4, rules: 8, start: 7, end: 6 };
const names = () => [t('開場', 'Opening'), '390px', '416px', t('寬度地圖', 'Width map'), t('拉拉看', 'Try it'), t('孤字', 'Orphan'), t('標點', 'Punctuation'), t('切字', 'Clipped'), t('韓文', 'Korean'), t('安裝', 'Install'), t('限制', 'Limits')];
const cmd = (c) => `<code>${c}</code><button type="button" data-copy="${c}">${t('複製', 'Copy')}</button>`;

function render() {
  root.lang = locale; document.title = 'CJK UI Audit';
  $('#app').innerHTML = `
  <header><a class="brand" href="#1" data-go="0"><img src="mark.svg" alt="">CJK UI Audit</a><div class="tools"><select id="lang" aria-label="${t('語言','Language')}">${options(Object.keys(LOCALES),locale)}</select><a href="${repo}">GitHub ${icon('external')}</a></div></header>
  <nav class="dots" aria-label="${t('頁面', 'Pages')}">${names().map((n, i) => `<button type="button" data-go="${i}" aria-label="${n}"><span>${n}</span></button>`).join('')}</nav>
  <div class="bar" role="slider" tabindex="0" aria-label="${t('拖曳換頁', 'Drag to change page')}" aria-valuemin="1" aria-valuemax="${LAST + 1}"><output></output><div class="rail">${PAGES.slice(1).map((g) => `<b style="left:${g.at / LAST * 100}%"></b>`).join('')}<div class="progress"></div><i class="knob"></i></div></div><div id="edge"></div>
  <main>
  <section class="page" id="p-open"><div class="in"><div class="orb"></div><div class="words">
      <h1>${t('有些字，<span style="white-space:nowrap">只在 <em>416px</em></span><br>跑<span class="fall">掉</span><span class="fall">。</span>', 'Some text only<br>breaks at <em class="fall">416px.</em>')}</h1>
      <p class="up" style="--d:7">${t('找出中文、日文、韓文介面在不同螢幕寬度的跑版。給 Codex 和 Claude Code 用的 skill。', 'Finds Chinese, Japanese and Korean layout bugs across screen widths. A skill for Codex and Claude Code.')}</p></div>
      <button type="button" class="hint" data-go="1">${t('往下滑', 'Scroll')} ${icon('down')}</button></div></section>
  <section class="page" id="p-width"><div class="in"><div class="say"><div class="big"><span id="num">390</span><small>px</small></div>
      <div class="swap"><div data-side="0"><h2>${t('看起來沒事。', 'Looks fine.')}</h2><p>${t('一般只會用這個手機寬度檢查一次。', 'Most checks stop at one phone width like this.')}</p></div>
      <div data-side="1"><h2>${t('「款。」落單了。', '“款。” is alone.')}</h2><p>${t('同一段話，螢幕只寬了 26px。', 'Same words. The screen is only 26px wider.')}</p></div></div></div>
      <div class="phoneBox"><div class="phone" lang="zh-TW"><div><h3>確認你的訂單</h3><section>下單後會在三個工作天內出貨（不含週末與國定假日），如果商品缺貨，我們會先通知你，再辦理退<mark>款。</mark></section><i></i></div></div></div></div></section>
  <section class="page" id="p-map"><div class="in"><div class="top"><h2 class="up">${t('60 種寬度，<br>一次量完。', '60 widths,<br>one run.')}</h2><div class="seg up" style="--d:1"><select id="map-lang" aria-label="${t('範例語言','Example language')}">${options(['zh-TW','zh-CN','ja','ko'],map.lang)}</select></div></div>
      <div id="rows" class="rows"></div><div class="axis" aria-hidden="true"><span>320px</span><span>544px</span><span>768px</span></div>
      <p class="up" style="--d:2">${t('有顏色的格子就是壞掉的寬度，剛才在你的裝置上量的。這裡畫出其中 57 種。', 'Coloured cells are broken widths, measured on your device just now. This shows 57 of them.')}</p></div></section>
  <section class="page" id="p-lab"><div class="in"><div class="say"><h2 class="up">${t('換你拉拉看。', 'Your turn. Drag it.')}</h2><p class="up" style="--d:1">${t('每拉一格就重新檢查。紅框是錯誤，橘框是建議。', 'Every step checks again. Red is an error, orange a warning.')}</p>
      <div class="seg up" style="--d:2"><button type="button" data-kind="broken" aria-pressed="true">${t('寫壞的', 'Broken')}</button><button type="button" data-kind="fixed" aria-pressed="false">${t('修好的', 'Fixed')}</button><select id="lab-lang" aria-label="${t('範例語言','Example language')}">${options(['zh-TW','zh-CN','ja','ko'],sampleLocale())}</select></div></div>
      <div class="lab"><div class="stage"><iframe id="frame" tabindex="-1" title="${t('被檢查的範例頁', 'The page being checked')}"></iframe></div><div class="dial"><output id="shown" for="width"></output><input id="width" type="range" min="320" max="480" step="2" aria-label="${t('螢幕寬度', 'Screen width')}"></div><ul class="found" id="found" aria-live="polite" tabindex="0"></ul></div></div></section>
  <section class="page" id="p-rules"><div class="track">${DEMOS.map((d, i) => `<article class="rule"><div class="in"><h2>${t(...d.h)}</h2><div class="demo">${d.button ? `<div class="payBtn">${d.button}</div>` : `<div class="lines" lang="${i === 3 ? 'ko' : 'zh-TW'}"></div>`}</div><button type="button" class="state" data-play="${i}"></button><p>${t(...d.p)}</p></div></article>`).join('')}</div></section>
  <section class="page" id="p-start"><div class="in"><h2 class="up">${t('裝好，叫 AI 去量。', 'Install. Ask your agent.')}</h2><div class="steps">
      <div class="up" style="--d:1"><b>${t('1. 在專案裡裝瀏覽器', '1. Add a browser')}</b>${cmd('npm install -D playwright && npx playwright install chromium')}</div>
      <div class="up" style="--d:2"><b>${t('2. 安裝 skill', '2. Install the skill')}</b>${cmd('npx skills add weitsenyuu/codex-claude-cjk-ui-audit')}</div>
      <div class="up" style="--d:3"><b>${t('3. 跟 Codex 或 Claude Code 說', '3. Tell Codex or Claude Code')}</b><q>${t('用 cjk-ui-audit 檢查 http://localhost:3000，把問題修好。', 'Audit http://localhost:3000 with cjk-ui-audit and fix it.')}</q></div></div>
      <p class="up" style="--d:4">${t('需要 Node.js 20 以上。在你的電腦上執行，不會把網頁傳出去。', 'Needs Node.js 20 or later. It runs on your computer and sends your pages nowhere.')}</p></div></section>
  <section class="page" id="p-end"><div class="in"><h2>${t('它做不到的事。', 'What it cannot do.')}</h2><div class="four">
      ${[[t('它不懂意思', 'Meaning'), t('換行過關，人名還是可能被拆開。', 'A break can pass and still split a name.')], [t('有些字看不到', 'Hidden text'), t('圖片、直排和 iframe 裡的字不檢查。', 'Images, vertical text and iframes are skipped.')], [t('字型會影響結果', 'Fonts'), t('Mac、Linux 和手機的換行可能不同。', 'Lines can wrap differently on each system.')], [t('還是預覽版', 'A preview'), t('日文和韓文還沒請母語讀者看過。', 'No native review of Japanese or Korean yet.')]].map(([b, p]) => `<div><b>${b}</b><p>${p}</p></div>`).join('')}</div>
      <div class="foot"><a class="primary" href="${repo}">GitHub ${icon('external')}</a><small>${t('MIT 授權 · 與 OpenAI、Anthropic 無關', 'MIT License · Not affiliated with OpenAI or Anthropic')}</small></div></div></section>
  </main>`;
  DEMOS.forEach((_, i) => setLines(i, false));
  $$('.page').forEach((el) => { el.style.zIndex = Z[el.id.slice(2)]; });
  step = -1; map.drawn = false; fit(); setKind(lab.kind);
}

/* Scroll position to picture */
let step = -1, size = 1, flat = false;
const position = () => clamp(scrollY / size, 0, LAST);
function paint() {
  if (flat) return;
  const p = position(), calm = reduce.matches, soft = (x) => x * x * (3 - 2 * x);
  for (const g of PAGES) {
    const el = $('#p-' + g.id), s = el.style, i = clamp(p - g.at + 1), x = clamp(p - g.to), shown = p > g.at - 1 && p < g.to + 1;
    s.visibility = shown ? 'visible' : 'hidden'; if (!shown) continue;
    s.transform = s.clipPath = s.borderRadius = ''; s.opacity = 1;
    if (calm) { s.opacity = i < 1 ? i : 1; continue; }
    if (g.id === 'open') s.setProperty('--x', x);
    if (g.id === 'width') { if (i < 1) s.clipPath = `circle(${soft(i) * 76}% at 50% 50%)`; if (x) s.transform = `translateX(${x * 14}%)`; }
    if (g.id === 'map') { if (i < 1) s.clipPath = `inset(0 ${(1 - i) * 100}% 0 0)`; if (x) { s.transform = `scale(${1 - x * .1})`; s.opacity = 1 - x * .5; } }
    if (g.id === 'lab') { if (i < 1) { s.transform = `translateY(${(1 - i) * 100}%)`; s.borderRadius = '44px 44px 0 0'; } if (x) s.transform = `translateX(${-x * 45}%)`; }
    if (g.id === 'rules') { if (i < 1) s.transform = `translateX(${(1 - i) * 100}%)`; if (x) { s.transform = `scale(${1 - soft(x) * .72}) rotate(${-soft(x) * 7}deg)`; s.clipPath = `inset(0 round ${x * 90}px)`; s.opacity = 1 - clamp(x * 1.7 - .7); } }
    if (g.id === 'start') { if (x) s.transform = `translateY(${-x * 100}%)`; }
    if (g.id === 'end' && i < 1) s.transform = `translateY(${(1 - i) * 18}%)`;
  }
  const w = clamp(p - 1), px = Math.round(390 + 26 * w), box = $('#p-width');
  if (box.dataset.w !== String(px)) { box.dataset.w = px; $('.phone').style.setProperty('--w', px); $('#num').textContent = px; }
  $('.track').style.setProperty('--s', clamp(p - 5, 0, 3));
  const e = clamp(p - 2), edge = $('#edge').style; edge.visibility = e > 0 && e < 1 && !calm ? 'visible' : 'hidden'; edge.left = e * 100 + '%';
  $('.bar').style.setProperty('--p', p / LAST);
  const now = Math.round(p); if (now !== step) arrive(now);
}
function arrive(n) {
  step = n; const g = PAGES.find((q) => n >= q.at && n <= q.to);
  PAGES.forEach((q) => $('#p-' + q.id).classList.toggle('on', q === g));
  $('header').classList.toggle('dark', !!g.dark); $('.dots').classList.toggle('dark', !!g.dark);
  $$('.dots button').forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  const bar = $('.bar'); bar.setAttribute('aria-valuenow', n + 1); bar.setAttribute('aria-valuetext', names()[n]); $('.bar output').textContent = `${n + 1}/${LAST + 1} ${names()[n]}`; bar.classList.toggle('dark', !!g.dark);
  if (n === 1 || n === 2) { $('#p-width').classList.toggle('broke', n === 2); }
  $$('[data-side]').forEach((s) => s.toggleAttribute('data-off', (n >= 2) !== (s.dataset.side === '1')));
  if (n >= 2 && !map.drawn) drawMap(map.lang);
  if (n === 4) tour();
  if (n >= 5 && n <= 8) play(n - 5);
}
function fit() {
  flat = innerHeight < 540; root.classList.toggle('flat', flat); root.classList.toggle('steps-js', matchMedia('(pointer: fine)').matches);
  size = $('.stop').offsetHeight || innerHeight;
  const narrow = innerWidth <= 860, pad = parseFloat(getComputedStyle($('header')).paddingLeft) * 2;
  const z = narrow ? Math.min((innerWidth - pad) / 436, innerHeight * .44 / 330, 1.3) : Math.min((innerWidth - pad) * .5 / 436, innerHeight * .66 / 330, 1.7);
  $('.phoneBox').style.setProperty('--z', z);
  if (flat) {
    PAGES.forEach((g) => { $('#p-' + g.id).classList.add('on'); }); $('#p-width').classList.add('broke'); $('.phone').style.setProperty('--w', 416); $('#num').textContent = 416;
    $$('[data-side]').forEach((s) => s.toggleAttribute('data-off', s.dataset.side === '0')); DEMOS.forEach((_, i) => play(i)); if (!map.drawn) drawMap(map.lang);
  } else { $('#p-width').dataset.w = ''; paint(); }
}

/* Moving: touch uses the browser's own snapping. Wheel, trackpad and keys move exactly one page. */
let moving = 0, moveSerial = 0, target = 0;
function go(n) {
  n = clamp(n, 0, LAST);
  if (flat) { $('#p-' + PAGES.find((q) => n >= q.at && n <= q.to).id).scrollIntoView(); return; }
  if (reduce.matches) { scrollTo(0, n * size); root.style.scrollSnapType = ''; return; }
  const from = scrollY, to = n * size, begin = performance.now(), mine = ++moveSerial, time = Math.min(1500, 850 + 90 * (Math.abs(n - position()) - 1)); target = n; moving = mine;
  root.style.scrollSnapType = 'none';
  const ease = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  requestAnimationFrame(function tick(at) {
    if (mine !== moving) return;
    const x = clamp((at - begin) / time); scrollTo(0, from + (to - from) * ease(x));
    if (x < 1) requestAnimationFrame(tick); else { moving = 0; root.style.scrollSnapType = ''; }
  });
}
let lastWheel = 0, lastSize = 0, spent = false, sum = 0;
addEventListener('wheel', (e) => {
  if (flat || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  // Let a genuinely overflowing results list scroll internally, but never let
  // its boundary (or a closed language selector) bypass page navigation.
  const results = e.target.closest?.('.found');
  if (results && !moving && (e.deltaY < 0 ? results.scrollTop > 1 : e.deltaY > 0 && results.scrollTop + results.clientHeight < results.scrollHeight - 1)) return;
  e.preventDefault();
  const now = performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 32 : 1), a = Math.abs(d);
  if (now - lastWheel > 160 || (!moving && a > lastSize * 1.7 + 6)) { spent = false; sum = 0; }   // a new swipe, not the tail of the last one
  lastWheel = now; lastSize = a;
  if (moving || spent) return;
  sum += d; if (Math.abs(sum) < 24) return;
  spent = true; go(Math.round(position()) + Math.sign(sum));
}, { passive: false });
addEventListener('keydown', (e) => {
  if (flat || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input,select')) return;
  if (e.target.classList?.contains('bar') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); go((moving ? target : Math.round(position())) + (e.key === 'ArrowRight' ? 1 : -1)); return; }
  const step1 = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] ?? (e.key === ' ' && !e.target.closest('button,a') ? (e.shiftKey ? -1 : 1) : 0);
  if (step1) { e.preventDefault(); go((moving ? target : Math.round(position())) + step1); }
  if (e.key === 'Home') { e.preventDefault(); go(0); } if (e.key === 'End') { e.preventDefault(); go(LAST); }
});
addEventListener('touchstart', () => { if (moving) { moving = 0; root.style.scrollSnapType = ''; } }, { passive: true });
/* The bar at the bottom: drag to look through the pages, let go to land on the nearest one. */
let scrubbing = false;
const scrub = (e) => { const b = $('.rail').getBoundingClientRect(); scrollTo(0, clamp((e.clientX - b.left) / b.width) * LAST * size); };
document.addEventListener('pointerdown', (e) => {
  const bar = e.target.closest?.('.bar'); if (!bar || e.button) return;
  e.preventDefault(); try { bar.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  moving = 0; scrubbing = true; bar.classList.add('held'); root.style.scrollSnapType = 'none'; scrub(e);
});
document.addEventListener('pointermove', (e) => { if (scrubbing) scrub(e); });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { if (!scrubbing) return; scrubbing = false; $('.bar').classList.remove('held'); go(Math.round(position())); });
// Desktop wheel navigation normally lands on a whole scene. Native scrolling
// (focus restoration, iframe scroll chaining, accessibility controls) can bypass
// the wheel handler. Settle an interrupted native scroll to the nearest scene.
let settleScroll;
addEventListener('scroll', () => {
  paint();
  clearTimeout(settleScroll);
  if (flat || !matchMedia('(pointer: fine)').matches) return;
  settleScroll = setTimeout(() => {
    if (flat || moving || scrubbing || !matchMedia('(pointer: fine)').matches) return;
    const nearest = Math.round(position());
    if (Math.abs(scrollY - nearest * size) > 2) go(nearest);
  }, 180);
}, { passive: true });
addEventListener('resize', () => { const keep = step, was = size; fit(); if (!flat && size !== was && keep >= 0) scrollTo(0, keep * size); showWidth(); });
document.addEventListener('input', (e) => { if (e.target.id === 'width') { lab.touched = true; lab.width = +e.target.value; showWidth(); } });
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button,a'); if (!b) return;
  if (b.dataset.go) { e.preventDefault(); go(+b.dataset.go); }
  if (b.dataset.kind) { lab.touched = true; setKind(b.dataset.kind); }
  if (b.dataset.lang) drawMap(b.dataset.lang);
  if (b.dataset.play) play(+b.dataset.play);
  if (b.dataset.copy) {
    let ok = false; try { await navigator.clipboard.writeText(b.dataset.copy); ok = true; } catch { getSelection().selectAllChildren(b.previousElementSibling); }
    b.textContent = ok ? t('已複製', 'Copied') : t('已選取', 'Selected'); setTimeout(() => { b.textContent = t('複製', 'Copy'); }, 1600);
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'lang') {
    const keep = moving ? target : Math.round(position()), wasFlat = flat;
    // Cancel a transition before replacing all scene elements.
    moving = 0; root.style.scrollSnapType = ''; clearTimeout(settleScroll);
    locale = e.target.value; map.lang = sampleLocale(); map.run++; lab.run++;
    const u = new URL(location.href); u.searchParams.set('lang', locale); history.replaceState(null, '', u);
    render(); if (!wasFlat && !flat) { scrollTo(0, keep * size); paint(); } $('#lang').focus({ preventScroll: true });
  } else if (e.target.id === 'map-lang') drawMap(e.target.value);
  else if (e.target.id === 'lab-lang') { lab.touched = true; setKind(lab.kind); }
});
document.body.insertAdjacentHTML('beforeend', `<div aria-hidden="true">${'<div class="stop"></div>'.repeat(LAST + 1)}</div>`);
render();
