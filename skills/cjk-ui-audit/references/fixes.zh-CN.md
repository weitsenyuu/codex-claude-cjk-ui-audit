# 规则及修复方法

| 规则 | 含义 | 常用修复 |
| --- | --- | --- |
| `overflow` | 文字或页面超出屏幕 | `max-width: 100%; min-width: 0; flex-wrap: wrap` |
| `clipped` | 文字被容器裁切 | `min-height` / `white-space: normal` |
| `orphan` | 末行只剩一个字 | `text-wrap: pretty` / `text-wrap: balance` |
| `kinsoku` | 标点出现在不应出现的行首或行尾 | `word-break: normal; line-break: strict` |
| `line-height` | 行高过小 | `line-height: 1.6` – `1.75` |
| `line-length` | 每行太长 | `max-width: 36em` |
| `word-split` | 韩文单词被拆行 | `word-break: keep-all; overflow-wrap: anywhere` |
| `truncated` | 省略号或行数限制隐藏文字 | 若完整文字可在其他位置查看，可保留有意省略；否则应换行。 |
| `tap-target` | 触控区域小于建议值 | `min-height: 44px` / `padding` |
| `input-zoom` | iOS 可能放大输入框 | `font-size: 16px` |
| `font-size` | 字号太小 | 16px / 14px / 12px |
| `contrast` | 文字对比度不足 | 4.5:1 / 3:1 |

中文和日文长段落不宜使用 keep-all。数字是工具默认值，并非全部是通用标准。

[CLREQ](https://www.w3.org/TR/clreq/) · [JLREQ](https://www.w3.org/TR/jlreq/) · [KLREQ](https://www.w3.org/TR/klreq/) · [WCAG](https://www.w3.org/TR/WCAG22/#contrast-minimum) · [English](fixes.md)
