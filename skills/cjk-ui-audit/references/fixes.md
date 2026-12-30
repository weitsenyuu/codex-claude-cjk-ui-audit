# What each rule means and how to fix it

Errors break reading. Warnings are recommendations; the numbers can be changed in the config file.

| Rule | Meaning | Usual fix |
| --- | --- | --- |
| `overflow` | Text or the page runs past the side of the screen | Replace fixed `width` with `max-width: 100%`. Add `min-width: 0` to flex and grid children. Let rows wrap with `flex-wrap: wrap` |
| `clipped` | Text is cut by `overflow: hidden` | Replace `height` with `min-height`. Remove `white-space: nowrap`, or let the box grow with its text |
| `orphan` | The last line holds one character | `text-wrap: pretty` for paragraphs, `text-wrap: balance` for headings and short labels |
| `kinsoku` | A line starts with 、。）or similar, or ends with an opening bracket | Remove `word-break: break-all` and `line-break: anywhere`. Use `line-break: strict` for Japanese if needed |
| `line-height` | Lines of CJK text are cramped | 1.6 to 1.75 for body text, 1.25 to 1.35 for headings |
| `line-length` | Lines are too long to follow | `max-width: 36em` on the text block |
| `word-split` | A Korean word is split between lines | `word-break: keep-all; overflow-wrap: anywhere` on Korean text |
| `truncated` | An ellipsis or line clamp hides text | Fine if the full text is reachable; otherwise let it wrap |
| `tap-target` | A control is under 44×44px on touch widths | Add padding, or `min-height: 44px` |
| `input-zoom` | iOS Safari zooms in on inputs under 16px | `font-size: 16px` or more on inputs |
| `font-size` | Text is under 12px | 16px for body, 14px for secondary text, 12px for labels only |
| `contrast` | Text is too faint on a plain background | 4.5:1, or 3:1 for large text |

`word-break: keep-all` on Chinese or Japanese stops breaks between characters, so long text can overflow. Keep it to short headings and always pair it with `overflow-wrap: anywhere`.

## Where the numbers come from

- Line start and end rules follow the common part of [Requirements for Chinese Text Layout](https://www.w3.org/TR/clreq/) and [Requirements for Japanese Text Layout](https://www.w3.org/TR/jlreq/). The full rules are longer, and publishers differ.
- Korean line breaking options are described in [Requirements for Hangul Text Layout and Typography](https://www.w3.org/TR/klreq/).
- Contrast follows [WCAG 2.2](https://www.w3.org/TR/WCAG22/#contrast-minimum).
- 44px is Apple's long-standing minimum touch size. WCAG 2.2 level AA asks for at least 24px.
- CJK line height and line length are this project's working defaults, not an official standard.
