# 규칙과 수정 방법

| 규칙 | 의미 | 일반적인 수정 |
| --- | --- | --- |
| `overflow` | 글자나 페이지가 화면 밖으로 넘침 | `max-width: 100%; min-width: 0; flex-wrap: wrap` |
| `clipped` | 상자가 글자를 잘라냄 | `min-height` / `white-space: normal` |
| `orphan` | 마지막 줄에 한 글자만 남음 | `text-wrap: pretty` / `text-wrap: balance` |
| `kinsoku` | 줄 시작·끝 문장부호 오류 | `word-break: normal; line-break: strict` |
| `line-height` | 줄 간격 부족 | `line-height: 1.6` – `1.75` |
| `line-length` | 한 줄이 너무 김 | `max-width: 36em` |
| `word-split` | 한국어 단어 중간 줄바꿈 | `word-break: keep-all; overflow-wrap: anywhere` |
| `truncated` | 말줄임표 등으로 글자가 숨겨짐 | 전체 내용을 다른 곳에서 읽을 수 있으면 말줄임을 유지해도 됩니다. 그렇지 않으면 줄바꿈을 허용하세요. |
| `tap-target` | 터치 영역이 권장 크기보다 작음 | `min-height: 44px` / `padding` |
| `input-zoom` | iOS 입력란 확대 | `font-size: 16px` |
| `font-size` | 글자가 작음 | 16px / 14px / 12px |
| `contrast` | 명암 대비 부족 | 4.5:1 / 3:1 |

중국어·일본어 긴 문단에 keep-all을 사용하면 넘칠 수 있습니다. 수치는 도구 기본값이며 모두 공식 표준은 아닙니다.

[CLREQ](https://www.w3.org/TR/clreq/) · [JLREQ](https://www.w3.org/TR/jlreq/) · [KLREQ](https://www.w3.org/TR/klreq/) · [WCAG](https://www.w3.org/TR/WCAG22/#contrast-minimum) · [English](fixes.md)
