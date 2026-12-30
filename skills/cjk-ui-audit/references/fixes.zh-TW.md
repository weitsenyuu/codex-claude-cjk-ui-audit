# 規則與修正方法

| 規則 | 意義 | 常見修正 |
| --- | --- | --- |
| `overflow` | 文字或頁面超出螢幕 | `max-width: 100%; min-width: 0; flex-wrap: wrap` |
| `clipped` | 文字被容器裁切 | `min-height` / `white-space: normal` |
| `orphan` | 末行只剩一個字 | `text-wrap: pretty` / `text-wrap: balance` |
| `kinsoku` | 標點出現在不該出現的行首或行尾 | `word-break: normal; line-break: strict` |
| `line-height` | 行高過小 | `line-height: 1.6` – `1.75` |
| `line-length` | 每行太長 | `max-width: 36em` |
| `word-split` | 韓文單字被拆行 | `word-break: keep-all; overflow-wrap: anywhere` |
| `truncated` | 刪節號或行數限制隱藏文字 | 若完整文字可以在其他地方閱讀，刻意省略可以保留；否則應換行。 |
| `tap-target` | 觸控範圍小於建議值 | `min-height: 44px` / `padding` |
| `input-zoom` | iOS 可能放大輸入框 | `font-size: 16px` |
| `font-size` | 字級太小 | 16px / 14px / 12px |
| `contrast` | 文字對比不足 | 4.5:1 / 3:1 |

中文或日文長段落不宜使用 keep-all。數字是工具預設值，不全是通用標準。

[CLREQ](https://www.w3.org/TR/clreq/) · [JLREQ](https://www.w3.org/TR/jlreq/) · [KLREQ](https://www.w3.org/TR/klreq/) · [WCAG](https://www.w3.org/TR/WCAG22/#contrast-minimum) · [English](fixes.md)
