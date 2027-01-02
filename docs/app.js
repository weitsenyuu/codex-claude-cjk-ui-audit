'use strict';
let locale = initialLocale();
const t = (zh, english) => locale === 'en' ? english : locale === 'zh-TW' ? zh : COPY[english]?.[['zh-CN','ja','ko'].indexOf(locale)] ?? english;
const sampleLocale = () => locale === 'en' ? 'zh-TW' : locale;
const options = (langs, selected) => langs.map(l => `<option value="${l}" lang="${l}"${l === selected ? ' selected' : ''}>${LOCALES[l]}</option>`).join('');
const SAMPLES = ['zh-TW', 'zh-CN', 'ja', 'ko'];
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

/* Opening: one real sentence, laid out at a real width. The browser breaks the lines, and the page only watches. */
let edge = 416;
function showEdge(w) {
  edge = w; const box = $('#p-open'), p = $('.proof'), wide = innerWidth > innerHeight, s = Math.min((innerWidth - 26) / 440, innerHeight * (wide ? innerHeight < 420 ? .31 : .38 : .36) / 166), pad = Math.max(0, parseFloat(getComputedStyle($('.in', box)).paddingLeft) - 24 * s);
  p.style.setProperty('--w', w); p.style.setProperty('--s', s); p.style.left = pad + 'px'; $('#edge').value = w; slide($('#edge')); $('#edgeOut').textContent = w;
  const r = document.createRange(); r.selectNodeContents(p); const lines = new Set([...r.getClientRects()].map((x) => Math.round(x.top / 8))), mark = $('mark', p).getBoundingClientRect(), alone = lines.size > 1 && mark.left - p.getBoundingClientRect().left < 30 * s;
  box.classList.toggle('broken', alone); $('#edgeNote').textContent = alone ? t('「款。」掉下來了', '“款。” fell off') : t('看起來沒事', 'Looks fine');
  Object.assign(site.aim.open, { x: pad + w * s, hot: alone ? 1 : 0, power: alone ? 1.1 : .8, top: p.getBoundingClientRect().top - box.getBoundingClientRect().top, tall: 166 * s });
}

/* Live check */
const lab = { kind: 'broken', width: 364, lang: null, run: 0, ok: null };
async function showWidth() {
  const mine = ++lab.run, frame = $('#frame'), stage = $('.stage');
  $('#width').value = lab.width; slide($('#width')); $('#shown').textContent = lab.width + 'px';
  const scale = Math.min(1.1, (stage.clientWidth - 16) / 480, Math.max(stage.clientHeight - 16, 200) / 400);
  frame.style.transform = `scale(${scale}) translateX(-50%)`;
  await lab.ok; if (mine !== lab.run) return;
  const issues = await check(frame, lab.width, true);
  if (mine !== lab.run) return;
  const count = new Map(); for (const i of issues) count.set(i.rule, (count.get(i.rule) ?? 0) + 1);
  const order = Object.keys(RULES).filter((r) => count.has(r));
  $('#found').innerHTML = order.length ? order.map((r) => `<li class="${RULES[r][0]}">${ruleName(r)}${count.get(r) > 1 ? ' × ' + count.get(r) : ''}</li>`).join('') : `<li class="ok">${t('這個寬度沒有問題', 'No problems at this width')}</li>`;
}
function setKind(kind) {
  lab.kind = kind; $$('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === kind));
  lab.ok = load($('#frame'), kind, $('#lab-lang').value); return showWidth();
}

/* Width map, measured on this device */
const map = { lang: null, run: 0 };
async function drawMap() {
  const mine = ++map.run, widths = []; for (let w = 320; w <= 768; w += 8) widths.push(w);
  const frame = document.createElement('iframe'); frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;left:0;top:0;height:844px;border:0;opacity:0;pointer-events:none;z-index:-1';
  document.body.append(frame); await load(frame, 'broken', map.lang || sampleLocale());
  const rows = new Map();
  for (const [n, w] of widths.entries()) { if (mine !== map.run) break; for (const i of await check(frame, w)) { if (!rows.has(i.rule)) rows.set(i.rule, new Set()); rows.get(i.rule).add(n); } }
  frame.remove(); if (mine !== map.run) return;
  const el = $('#rows'); el.className = 'rows'; void el.offsetWidth;
  el.innerHTML = Object.keys(RULES).filter((r) => rows.has(r)).map((r) => {
    const s = rows.get(r), hit = widths.filter((_, n) => s.has(n));
    return `<div class="row ${RULES[r][0]}"><span>${ruleName(r)}</span><div class="cells" style="--n:${widths.length}" role="img" aria-label="${hit.length} / ${widths.length}, ${hit[0]}–${hit.at(-1)}px">${widths.map((w, n) => `<i style="--i:${n}" class="${s.has(n) ? RULES[r][0] : ''}"></i>`).join('')}</div></div>`;
  }).join('');
  el.classList.add('ready');
}

/* Four common ones. '|' marks the line break. The text shows the bug, then repairs itself. */
const DEMOS = [
  { h: ['最後一行，只剩一個字。', 'One character, left alone.'], p: ['讀者的眼睛要為了一個字，多跳一整行。', 'The eye jumps a whole line for one character.'], a: '我們會再辦理退|款。', b: '我們會再辦|理退款。', bad: '款。' },
  { h: ['標點，跑到了行首。', 'Punctuation opens the line.'], p: ['中文和日文的逗號、句號，不該出現在一行的開頭。', 'Chinese and Japanese commas should never start a line.'], a: '我們先通知你|，再辦理退款', b: '我們先通知|你，再辦理退款', bad: '，' },
  { h: ['按鈕上的字，被切掉了。', 'The label gets cut off.'], p: ['英文放得下的按鈕，換成中文就可能少一截。', 'A box sized for English can lose the end of a Chinese label.'], button: '前往安全付款頁面' },
  { h: ['韓文單字，被拆成兩半。', 'A Korean word splits in two.'], p: ['韓文用空格分詞，瀏覽器卻可能從單字中間換行。', 'Korean puts spaces between words. Browsers may still break inside one.'], a: '주말과 공휴|일 제외', b: '주말과 |공휴일 제외', bad: '공휴일' },
];
let demo = 0;
function showDemo(n, fixed) {
  const same = n === demo && $('.demo').firstChild, d = DEMOS[n], box = $('.demo'); demo = n;
  $('#ruleHead').textContent = t(...d.h); $('#ruleText').textContent = t(...d.p); $$('[data-demo]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.demo === n)); $$('[data-fixed]').forEach((b) => b.setAttribute('aria-pressed', !!+b.dataset.fixed === fixed));
  if (!same) { box.classList.remove('fixed'); box.innerHTML = d.button ? `<div class="payBtn" lang="zh-TW">${d.button}</div>` : `<div class="lines" lang="${n === 3 ? 'ko' : 'zh-TW'}"></div>`; }
  box.classList.toggle('fixed', fixed); const lines = $('.lines', box); if (!lines) return;
  const text = fixed ? d.b : d.a, plain = text.replace('|', ''), at = plain.indexOf(d.bad), cut = text.indexOf('|'); let spans = $$('span', lines); const was = spans.map((s) => s.getBoundingClientRect());
  if (!spans.length) spans = [...plain].map((c, i) => { const s = document.createElement('span'); s.textContent = c === ' ' ? ' ' : c; if (i >= at && i < at + d.bad.length) s.className = 'bad'; return s; });
  const pair = [document.createElement('div'), document.createElement('div')]; spans.forEach((s, i) => pair[i < cut ? 0 : 1].append(s)); lines.replaceChildren(...pair);
  if (!was.length || reduce.matches) return;
  spans.forEach((s, i) => { const now = s.getBoundingClientRect(), x = was[i].left - now.left, y = was[i].top - now.top; if (Math.abs(x) + Math.abs(y) > 1) s.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,1.3,.4,1)' }); });
}
const mend = (n) => { showDemo(n, false); if (!reduce.matches) later(() => showDemo(n, true), 1500); };

const site = {
  brand: 'CJK UI Audit', mark: '<path d="M4 6h13M4 12h13M4 18h3M21 3v18"/>', repo: 'https://github.com/weitsenyuu/codex-claude-cjk-ui-audit',
  lang: () => locale, setLang: (v) => { locale = normalizeLocale(v) || 'en'; map.lang = lab.lang = null; }, title: () => 'CJK UI Audit',
  words: () => ({ lang: `<select id="lang" aria-label="${t('語言','Language')}">${options(Object.keys(LOCALES), locale)}</select>`, drag: t('拖曳換頁', 'Drag to change page'), copy: t('複製', 'Copy'), copied: t('已複製', 'Copied'), selected: t('已選取', 'Selected') }),
  uniforms: ['x', 'hot', 'power', 'top', 'tall'], aim: { open: { x: 340, hot: 0, power: .8, top: 90, tall: 140, rate: 14 } },
  scene: `vec3 scene(vec2 p){
    float d=p.x-x, mid=top+tall*.5, v=(p.y-mid)/(tall*.62), lamp=exp(-v*v*v*v*.7)*(.35+.65*exp(-v*v)), air=.68+.64*noise(vec2(p.y*.013,time*.16))*1.1;
    vec3 near=mix(vec3(.58,.68,.86),vec3(1.,.46,.3),hot), mix1=mix(vec3(.2,.27,.4),vec3(.93,.13,.08),hot), deep=mix(vec3(.05,.07,.11),vec3(.36,.03,.1),hot), white=mix(vec3(.93,.96,1.),vec3(1.,.95,.91),hot);
    vec3 c=vec3(.031,.033,.04)+(d<0.?vec3(.022,.024,.03):vec3(0.)); float side=d<0.?1.:.55;
    c+=(near*.8*fade(abs(d),5.)+mix1*.6*fade(abs(d),30.)*air+deep*.85*fade(abs(d),120.)*air)*lamp*power*side;
    return c+white*fade(abs(d)-.6,1.)*1.1*lamp*power;}`,
  pages: [
    { id: 'open', tone: 'dark', name: () => t('開場', 'Opening'), html: () => `<canvas data-light="open"></canvas><p class="proof" lang="zh-TW">如果商品缺貨，我們會先通知你，再辦理退<mark>款。</mark></p>
      <div class="size"><b><span id="edgeOut" style="all:unset"></span><small>px</small></b><span id="edgeNote"></span></div><label class="pull"><input type="range" id="edge" min="360" max="430" step="2" value="${edge}" aria-label="${t('螢幕寬度', 'Screen width')}"></label>
      <div class="copy"><h1>${t('390px 沒事，<br>416px 字就掉了。', 'Fine at 390px. <br>Broken at 416px.')}</h1><p>${t('在每一種螢幕寬度，找出中文、日文、韓文的跑版。', 'Finds Chinese, Japanese and Korean layout bugs at every screen width.')}</p></div>` },
    { id: 'map', name: () => t('寬度地圖', 'Width map'), html: () => `<div class="copy"><h2>${t('60 種寬度，<br>一次量完。', '60 widths,<br>one run.')}</h2><p>${t('紅色是錯誤，灰色是建議。剛才在你的裝置上量的，這裡畫出 57 種。', 'Red is an error, grey a suggestion. Measured on your device just now, 57 of them shown.')}</p>
      <label class="pick"><select id="map-lang" aria-label="${t('範例語言','Example language')}">${options(SAMPLES, map.lang || sampleLocale())}</select></label></div><div class="object"><div id="rows" class="rows"></div><div class="axis" aria-hidden="true"><span>320px</span><span>544px</span><span>768px</span></div></div>` },
    { id: 'lab', tone: 'ground', name: () => t('拉拉看', 'Try it'), html: () => `<div class="copy"><h2>${t('換你拉拉看。', 'Your turn. Drag it.')}</h2><div class="tools"><div class="switch" role="group"><button type="button" data-kind="broken">${t('寫壞的', 'Broken')}</button><button type="button" data-kind="fixed">${t('修好的', 'Fixed')}</button></div>
      <label class="pick"><select id="lab-lang" aria-label="${t('範例語言','Example language')}">${options(SAMPLES, lab.lang || sampleLocale())}</select></label></div></div>
      <div class="object"><div class="stage"><iframe id="frame" tabindex="-1" title="${t('被檢查的範例頁', 'The page being checked')}"></iframe></div>
      <label class="pull"><span>${t('螢幕寬度', 'Screen width')}<b id="shown"></b></span><input id="width" type="range" min="320" max="480" step="2" value="${lab.width}"></label><ul class="found" id="found" aria-live="polite"></ul></div>` },
    { id: 'rules', tone: 'dark', name: () => t('常見的四種', 'Four common ones'), html: () => `<div class="copy"><h2 id="ruleHead"></h2><p id="ruleText"></p></div><div class="object"><div class="demo"></div></div>
      <div class="foot"><div class="chips" role="group" aria-label="${t('常見的四種', 'Four common ones')}">${[t('孤字', 'Orphan'), t('標點', 'Punctuation'), t('切字', 'Clipped'), t('韓文', 'Korean')].map((x, i) => `<button type="button" data-demo="${i}">${x}</button>`).join('')}</div>
      <div class="switch" role="group"><button type="button" data-fixed="0">${t('修正前', 'Before')}</button><button type="button" data-fixed="1">${t('修好了', 'Fixed')}</button></div></div>` },
    { id: 'start', tone: 'ground', name: () => t('安裝', 'Install'), html: () => `<div class="copy"><h2>${t('裝好，叫 AI 去量。', 'Install. Ask your agent.')}</h2></div><div class="list">
      <div><b>${t('在專案裡裝瀏覽器', 'Add a browser')}</b>${code('npm install -D playwright && npx playwright install chromium')}</div>
      <div><b>${t('安裝 skill', 'Install the skill')}</b>${code('npx skills add weitsenyuu/codex-claude-cjk-ui-audit')}</div>
      <div><b>${t('跟 Codex 或 Claude Code 說', 'Tell Codex or Claude Code')}</b><q>${t('用 cjk-ui-audit 檢查 http://localhost:3000，把問題修好。', 'Audit http://localhost:3000 with cjk-ui-audit and fix it.')}</q></div></div>
      <p class="note">${t('需要 Node.js 20 以上。在你的電腦上執行，不會把網頁傳出去。', 'Needs Node.js 20 or later. It runs on your computer and sends your pages nowhere.')}</p>` },
    { id: 'end', name: () => t('限制', 'Limits'), html: () => `<div class="copy"><h2>${t('它做不到的事。', 'What it cannot do.')}</h2></div><div class="list">${[
      [t('它不懂意思', 'Meaning'), t('換行過關，人名還是可能被拆開。', 'A break can pass and still split a name.')],
      [t('有些字看不到', 'Hidden text'), t('圖片、直排和 iframe 裡的字不檢查。', 'Images, vertical text and iframes are skipped.')],
      [t('字型會影響結果', 'Fonts'), t('Mac、Linux 和手機的換行可能不同。', 'Lines can wrap differently on each system.')],
      [t('還是預覽版', 'A preview'), t('日文和韓文還沒請母語讀者看過。', 'No native review of Japanese or Korean yet.')],
    ].map(([b, p]) => `<div><b>${b}</b><p>${p}</p></div>`).join('')}</div><div class="links"><a class="act" href="${site.repo}">${t('看 GitHub', 'View on GitHub')}</a><p class="note">${t('MIT 授權 · 與 OpenAI、Anthropic 無關', 'MIT License · Not affiliated with OpenAI or Anthropic')}</p></div>` },
  ],
  show() { showEdge(reduce.matches ? 416 : 390); setKind(lab.kind); drawMap(); showDemo(demo, false); $$('input[type=range]').forEach(slide); },
  resize() { showEdge(edge); showWidth(); },
  arrive(id) {
    if (id === 'map' && !$('#rows .row')) return; if (reduce.matches) return;
    if (id === 'open') { showEdge(390); later(() => glide(1500, (x) => showEdge(390 + Math.round((1 - (1 - x) ** 2) * 13) * 2)), 1700); }
    if (id === 'map') { const el = $('#rows'); el.classList.remove('ready'); void el.offsetWidth; el.classList.add('ready'); }
    if (id === 'rules') mend(demo); else showDemo(demo, false);
  },
  drag(x) { if (x.id === 'edge') showEdge(+x.value); else { lab.width = +x.value; showWidth(); } },
  pick(x) { if (x.id === 'map-lang') { map.lang = x.value; drawMap(); } else { lab.lang = x.value; setKind(lab.kind); } },
  press(b, d) { if (d.kind) setKind(d.kind); else if (d.demo) { hush(); mend(+d.demo); } else if (d.fixed) { hush(); showDemo(demo, !!+d.fixed); } },
};
open();
