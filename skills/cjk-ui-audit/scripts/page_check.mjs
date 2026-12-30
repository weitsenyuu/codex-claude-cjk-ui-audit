// Runs inside the page. Keep it self-contained: it is serialized and sent to the browser.
export function pageCheck(cfg) {
  const issues = [];
  const vw = document.documentElement.clientWidth;
  const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]/;
  const HANGUL = /[\uac00-\ud7af]/;
  // Marks that must not start a line, and marks that must not end one (common subset of JIS X 4051 / CLREQ).
  const NO_START = /^[、。，．・：；？！）」』】〉》〕］｝ー々ぁぃぅぇぉっゃゅょァィゥェォッャュョ,.!?:;)\]}]/;
  const NO_END = /[（「『【〈《〔［｛(\[{]$/;
  const STRIP = /[\s\p{P}\p{S}]/gu;

  const css = new Map();
  const st = (el) => { let s = css.get(el); if (!s) css.set(el, (s = getComputedStyle(el))); return s; };
  const visible = (el) => {
    const closed = el.closest('details:not([open])');
    if (closed && !el.closest('summary')) return false;
    if (el.closest('svg, [aria-hidden="true"], [inert]')) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) return false; // also skips screen-reader-only text
    for (let p = el; p; p = p.parentElement) if (Number(st(p).opacity) <= 0.05) return false;
    return st(el).visibility === 'visible' && st(el).display !== 'none';
  };
  // A selector that stays the same across widths, so one bug is reported once with a width range.
  const selector = (el) => {
    const parts = [];
    for (let e = el; e && e !== document.body && parts.length < 4; e = e.parentElement) {
      if (e.id) { parts.unshift('#' + CSS.escape(e.id)); break; }
      const same = e.parentElement ? [...e.parentElement.children].filter((c) => c.tagName === e.tagName) : [e];
      const cls = [...e.classList].slice(0, 2).map((c) => '.' + CSS.escape(c)).join('');
      parts.unshift(e.tagName.toLowerCase() + cls + (same.length > 1 ? `:nth-of-type(${same.indexOf(e) + 1})` : ''));
    }
    return parts.join(' > ') || 'body';
  };
  const add = (rule, el, detail) => {
    const r = el.getBoundingClientRect();
    const text = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    issues.push({ rule, selector: el === document.documentElement ? 'html' : selector(el), text, detail,
      box: [r.left + scrollX, r.top + scrollY, r.width, r.height].map(Math.round) });
  };
  const scrollsX = (el) => {
    for (let p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement)
      if (/(auto|scroll)/.test(st(p).overflowX) && p.scrollWidth > p.clientWidth + 1) return true;
    return false;
  };
  const rgba = (c) => {
    const m = c.match(/^rgba?\(([^)]+)\)$/); if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  // Only judge contrast on a background we are sure about. null means "unknown, stay silent".
  const solidBackground = (el) => {
    for (let p = el; p; p = p.parentElement) {
      const s = st(p);
      if (s.backgroundImage !== 'none' || (s.backdropFilter && s.backdropFilter !== 'none')) return null;
      const c = rgba(s.backgroundColor);
      if (!c) return null;
      if (c.a >= 0.98) return c;
      if (c.a > 0) return null;
    }
    return null;
  };

  // Split what the reader sees into lines. Works across inline children such as <b> and <a>.
  const isInline = (el) => /^(inline|contents|ruby)/.test(st(el).display) && !/^inline-(block|flex|grid|table)/.test(st(el).display);
  const linesOf = (block) => {
    const lines = []; let cur = null; let lastBottom = null; let lastTop = null;
    const walk = (node) => {
      for (const n of node.childNodes) {
        if (n.nodeType === 1) {
          if (n.tagName === 'BR') { if (cur) cur.forced = true; cur = null; lastTop = null; continue; }
          if (/^(RT|RP|SCRIPT|STYLE)$/.test(n.tagName)) continue;
          if (isInline(n)) walk(n);
          continue;
        }
        if (n.nodeType !== 3) continue;
        const range = document.createRange();
        let i = 0;
        for (const ch of n.textContent) {
          range.setStart(n, i); range.setEnd(n, i + ch.length); i += ch.length;
          const r = range.getClientRects()[0];
          if (!r || (!r.width && !ch.trim())) { if (cur && /\s/.test(ch)) cur.text += ' '; continue; }
          const newLine = !cur || (r.top >= lastBottom - (lastBottom - lastTop) * 0.35);
          if (newLine) { cur = { text: '', left: r.left, right: r.right, top: r.top, bottom: r.bottom, forced: false }; lines.push(cur); }
          cur.text += ch;
          cur.left = Math.min(cur.left, r.left); cur.right = Math.max(cur.right, r.right);
          cur.top = Math.min(cur.top, r.top); cur.bottom = Math.max(cur.bottom, r.bottom);
          lastTop = r.top; lastBottom = r.bottom;
        }
      }
    };
    walk(block);
    return lines.filter((l) => l.text.trim());
  };

  const root = document.scrollingElement || document.documentElement;
  const pageOverflow = root.scrollWidth > vw + 1 && !/(hidden|clip)/.test(st(document.documentElement).overflowX + st(document.body).overflowX);
  if (pageOverflow) add('overflow', document.documentElement, `page scrolls sideways: content ${root.scrollWidth}px, viewport ${vw}px`);

  const blocks = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    if (!tw.currentNode.textContent.trim()) continue;
    let el = tw.currentNode.parentElement;
    if (!el || el.closest('script, style, noscript, template, textarea, select, svg')) continue;
    while (isInline(el) && el.parentElement && el !== document.body) el = el.parentElement;
    blocks.add(el);
  }

  for (const el of blocks) {
    if (!visible(el)) continue;
    const s = st(el);
    const size = parseFloat(s.fontSize);
    const lines = linesOf(el);
    if (!lines.length) continue;
    const text = lines.map((l) => l.text).join('');
    const cjk = CJK.test(text);
    const horizontal = s.writingMode === 'horizontal-tb';
    const r = el.getBoundingClientRect();
    if (r.right <= 0 || r.left >= vw) continue; // off-canvas drawers; the page-level overflow check still applies

    // clipped / truncated: compare each line with every ancestor that hides overflow
    let clipped = false;
    if (horizontal) for (let p = el; p && p !== document.body && !clipped; p = p.parentElement) {
      const ps = st(p);
      {
        const hideX = /(hidden|clip)/.test(ps.overflowX), hideY = /(hidden|clip)/.test(ps.overflowY);
        if (/(auto|scroll)/.test(ps.overflowX + ps.overflowY)) break; // the reader can scroll to it
        if (!hideX && !hideY) continue;
        const pr = p.getBoundingClientRect();
        const clamp = ps.webkitLineClamp && ps.webkitLineClamp !== 'none';
        for (const l of lines) {
          const cutX = hideX ? Math.max(l.right - pr.right, pr.left - l.left) : 0;
          const cutY = hideY ? Math.max(l.bottom - pr.bottom, pr.top - l.top) : 0;
          if (cutX <= 2 && cutY <= size * 0.35) continue;
          clipped = true;
          const intended = clamp || (cutX > 2 && ps.textOverflow === 'ellipsis');
          add(intended ? 'truncated' : 'clipped', el, cutX > 2 ? `text is ${Math.round(cutX)}px wider than its box` : `text is ${Math.round(cutY)}px taller than its box`);
          break;
        }
      }
    }

    if (!clipped && horizontal && !scrollsX(el)) {
      const right = Math.max(...lines.map((l) => l.right)), left = Math.min(...lines.map((l) => l.left));
      if (right > vw + 1 || left < -1) add('overflow', el, `text runs from ${Math.round(left)}px to ${Math.round(right)}px, viewport ${vw}px`);
    }

    if (cjk && horizontal && lines.length >= 2) {
      const last = lines[lines.length - 1];
      const prevForced = lines[lines.length - 2].forced;
      if (!clipped && !prevForced && text.length <= cfg.orphanMaxText && [...last.text.replace(STRIP, '')].length < cfg.orphanMin)
        add('orphan', el, `last of ${lines.length} lines is only "${last.text.trim()}"`);
      for (let i = 1; i < lines.length; i++) {
        if (lines[i - 1].forced) continue;
        const a = lines[i - 1].text.trimEnd(), b = lines[i].text.trimStart();
        if (NO_START.test(b)) { add('kinsoku', el, `line ${i + 1} starts with "${[...b][0]}"`); break; }
        if (NO_END.test(a)) { add('kinsoku', el, `line ${i} ends with "${a.slice(-1)}"`); break; }
      }
      if (HANGUL.test(text)) for (let i = 1; i < lines.length; i++) {
        const a = lines[i - 1].text, b = lines[i].text;
        if (!lines[i - 1].forced && HANGUL.test(a.slice(-1)) && HANGUL.test(b[0] || '')) {
          add('word-split', el, `"${a.split(/\s/).pop().slice(-6)}|${b.split(/\s/)[0].slice(0, 6)}" is split across lines`); break;
        }
      }
      const lh = s.lineHeight === 'normal' ? null : parseFloat(s.lineHeight) / size;
      if (lh && size < 20 && lh < cfg.minLineHeight - 0.005) add('line-height', el, `line-height ${lh.toFixed(2)}, recommended ${cfg.minLineHeight} or more`);
      const perLine = Math.max(...lines.slice(0, -1).map((l) => (l.right - l.left) / size));
      if (perLine > cfg.maxLineChars + 0.5) add('line-length', el, `about ${Math.round(perLine)} full-width characters per line, recommended ${cfg.maxLineChars} or fewer`);
    }

    if (size < cfg.minFont) add('font-size', el, `${size}px, recommended ${cfg.minFont}px or more`);
    const fg = rgba(s.color), bg = solidBackground(el);
    if (fg && bg && fg.a >= 0.98) {
      const a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const need = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5;
      if (ratio < need && !el.closest(':disabled')) add('contrast', el, `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1, needs ${need}:1`);
    }
  }

  if (vw <= cfg.touchMaxWidth) {
    for (const el of document.querySelectorAll('button, [role=button], a[href], input:not([type=hidden]), select, textarea, summary')) {
      if (!visible(el) || el.closest(':disabled')) continue;
      const r = el.getBoundingClientRect();
      if (r.right <= 0 || r.left >= vw) continue;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/^(checkbox|radio|range|button|submit|reset|color|file|image)$/.test(el.type) && parseFloat(st(el).fontSize) < 16)
        add('input-zoom', el, `${parseFloat(st(el).fontSize)}px input text makes iOS Safari zoom in, use 16px or more`);
      const label = el.labels && el.labels[0] ? el.labels[0].getBoundingClientRect() : r;
      const w = Math.max(r.width, label.width), h = Math.max(r.height, label.height);
      if (el.tagName === 'A' && isInline(el) && el.parentElement && el.parentElement.innerText.trim() !== el.innerText.trim()) continue; // link inside a sentence
      if (Math.min(w, h) < cfg.minTap - 0.5) add('tap-target', el, `${Math.round(w)}×${Math.round(h)}px, recommended ${cfg.minTap}×${cfg.minTap}px`);
    }
  }
  const seen = new Set();
  return issues.filter((i) => { const k = i.rule + i.selector; if (seen.has(k)) return false; seen.add(k); return true; });
}
