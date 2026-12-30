# ルールと修正方法

| ルール | 意味 | 一般的な修正 |
| --- | --- | --- |
| `overflow` | 文字やページが画面からはみ出す | `max-width: 100%; min-width: 0; flex-wrap: wrap` |
| `clipped` | コンテナが文字を切り取る | `min-height` / `white-space: normal` |
| `orphan` | 最終行に一文字だけ残る | `text-wrap: pretty` / `text-wrap: balance` |
| `kinsoku` | 行頭・行末禁則違反 | `word-break: normal; line-break: strict` |
| `line-height` | 行間が狭い | `line-height: 1.6` – `1.75` |
| `line-length` | 1行が長すぎる | `max-width: 36em` |
| `word-split` | 韓国語の単語が途中で改行 | `word-break: keep-all; overflow-wrap: anywhere` |
| `truncated` | 省略記号などで文字が隠れる | 全文を別の場所で読める場合は省略を許容できます。それ以外は折り返してください。 |
| `tap-target` | タップ領域が推奨値より小さい | `min-height: 44px` / `padding` |
| `input-zoom` | iOSの入力欄が拡大される | `font-size: 16px` |
| `font-size` | 文字が小さい | 16px / 14px / 12px |
| `contrast` | コントラストが不足 | 4.5:1 / 3:1 |

中国語・日本語の長文に keep-all を使うと、はみ出す可能性があります。数値はツールの既定値であり、すべてが標準というわけではありません。

[CLREQ](https://www.w3.org/TR/clreq/) · [JLREQ](https://www.w3.org/TR/jlreq/) · [KLREQ](https://www.w3.org/TR/klreq/) · [WCAG](https://www.w3.org/TR/WCAG22/#contrast-minimum) · [English](fixes.md)
