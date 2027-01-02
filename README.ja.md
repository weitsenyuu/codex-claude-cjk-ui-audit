# CJK UI Audit：日本語・中国語・韓国語のUI検査ツール

[繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [English](README.md)

**特定の画面幅でだけ発生する文字のはみ出しやレイアウト崩れを検出します。**

[**インタラクティブデモ**](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=ja) · Node.js CLI · Agent Skill · MIT

[![中国語の一文は390pxでは問題なく、416pxで最後の文字が次の行に落ちて赤くなる。続いて57種類の幅の問題マップ、幅を動かしながらの検査、修正後の行。](docs/demo.gif)](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=ja)

実際のブラウザーで320pxのスマートフォン幅からデスクトップ幅まで検査し、問題の箇所と発生する幅の範囲を特定します。ローカルで実行し、AIモデルは呼び出さず、ページを外部に送信しません。繁体字中国語の例では416〜424pxでのみ孤立文字が発生し、390pxだけの検査では見逃します。

![CJK UI Audit](docs/before-after.png)

## クイックスタート

Node.js 20以上と、プロジェクト内のPlaywrightが必要です。

```sh
npm install -D playwright
npx playwright install chromium
npx skills add weitsenyuu/codex-claude-cjk-ui-audit
```

AIに「cjk-ui-audit で http://localhost:3000 を検査し、見つかった問題を修正して」と依頼してください。

エージェントを使わず、リポジトリをクローンして直接実行することもできます。

```sh
node skills/cjk-ui-audit/scripts/cjk_ui_audit.mjs http://localhost:3000 --out cjk-ui-report --lang ja
```

## 検査項目

- エラー：横方向のはみ出し、文字の欠け（親要素による切り取りも含む）、最終行の孤立文字、禁則処理違反。
- 警告：行間の狭さ、長すぎる行、韓国語の単語途中の改行、小さなタップ領域・文字、低コントラスト、iOSでの入力欄の拡大。意図的な省略は別の警告として表示します。

[修正方法](skills/cjk-ui-audit/references/fixes.ja.md)

## オプション

幅を指定する `--widths 320-480:4`、複数ページやクリック操作を設定する `--config <file>`、JSONレポートと注釈付きスクリーンショットを出力する `--out <folder>`、レポート言語を指定する `--lang en|zh-TW|zh-CN|ja|ko`（既定は英語）、警告も失敗とする `--strict`。JSON、ルールID、ブラウザーのエラー原文は変更しません。終了コード：0 エラーなし、1 エラーあり、2 検査不可。

## 制限事項

レイアウトを測定するもので、意味は理解しません。規則を満たしていても人名が分割されることがあるため、スクリーンショットを確認してください。縦書き、画像内の文字、canvas、iframe、閉じたshadow rootは対象外です。フォントにより改行位置が変わります。v0.1プレビュー版。日本語・韓国語のネイティブ話者による確認はまだです。

[テスト範囲](TESTING.md) · [GitHub](https://github.com/weitsenyuu/codex-claude-cjk-ui-audit) · [CREDITS](CREDITS.md)

MITライセンス · 独立したコミュニティツールであり、OpenAI・Anthropicとは無関係です。
