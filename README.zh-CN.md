# CJK UI Audit：中日韩界面排版检查工具

[繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [English](README.md)

**找出只在某些屏幕宽度出现的中文、日文、韩文排版问题。**

[**打开互动演示**](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=zh-CN) · Node.js CLI · Agent Skill · MIT

[![一句中文在 390px 正常，到 416px 最后一个字掉到下一行，变成红色。接着是 57 种宽度的问题分布、拖动宽度时的实时检查，以及修复后的样子。](docs/demo.gif)](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=zh-CN)

使用真实浏览器，从 320px 手机到桌面宽度逐一检查网页，定位问题及其出现的宽度区间。检查在本地运行，不调用 AI 模型，也不上传页面。繁体示例中的孤字仅在 416–424px 出现，只检查 390px 就会遗漏。

![CJK UI Audit](docs/before-after.png)

## 快速开始

需要 Node.js 20 或更高版本，以及项目中的 Playwright。

```sh
npm install -D playwright
npx playwright install chromium
npx skills add weitsenyuu/codex-claude-cjk-ui-audit
```

然后对 AI 说：「用 cjk-ui-audit 检查 http://localhost:3000，并修复发现的问题。」

也可在克隆项目后直接运行：

```sh
node skills/cjk-ui-audit/scripts/cjk_ui_audit.mjs http://localhost:3000 --out cjk-ui-report --lang zh-CN
```

## 检查项目

- 错误：水平溢出、文字裁切（含父容器裁切）、末行孤字、行首行尾标点错误。
- 警告：行高过小、单行过长、韩文单词拆行、触控区域太小、字号太小、对比度不足、iOS 输入框放大。刻意省略的文字单独列为警告。

[修复方法](skills/cjk-ui-audit/references/fixes.zh-CN.md)

## 参数

指定宽度：`--widths 320-480:4`。通过 `--config <file>` 设置多个页面和点击步骤；`--out <folder>` 输出 JSON 报告及标记截图；`--lang en|zh-TW|zh-CN|ja|ko` 选择终端报告语言（默认英文）；`--strict` 将警告也视为失败。JSON、规则代号与浏览器原始错误不变。退出码：0 无错误，1 发现错误，2 无法检查。

## 限制

只测量布局，不理解语义；即使换行合规，也可能拆开人名，请查看截图。不会检查竖排、图片内文字、canvas、iframe 或封闭 shadow root。不同系统字体可能影响换行。v0.1 预览版；日文及韩文尚未经过母语读者审阅。

[测试范围](TESTING.md) · [GitHub](https://github.com/weitsenyuu/codex-claude-cjk-ui-audit) · [CREDITS](CREDITS.md)

MIT 许可证 · 独立社区工具，与 OpenAI、Anthropic 无关联。
