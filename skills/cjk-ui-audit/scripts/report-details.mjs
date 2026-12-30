// Localize the human-readable report while leaving the JSON schema and rule IDs unchanged.
const patterns = [
  [/^page scrolls sideways: content (\d+)px, viewport (\d+)px$/, '頁面可水平捲動：內容 $1px，視窗 $2px', '页面可水平滚动：内容 $1px，视口 $2px', 'ページが横スクロールします：内容 $1px、表示領域 $2px', '페이지가 가로로 스크롤됩니다: 콘텐츠 $1px, 뷰포트 $2px'],
  [/^text is (\d+)px wider than its box$/, '文字比容器寬 $1px', '文字比容器宽 $1px', '文字がボックスより $1px 幅広です', '글자가 상자보다 $1px 넓습니다'],
  [/^text is (\d+)px taller than its box$/, '文字比容器高 $1px', '文字比容器高 $1px', '文字がボックスより $1px 高いです', '글자가 상자보다 $1px 높습니다'],
  [/^text runs from (-?\d+)px to (-?\d+)px, viewport (\d+)px$/, '文字範圍 $1px 至 $2px，視窗 $3px', '文字范围 $1px 至 $2px，视口 $3px', '文字の範囲 $1px〜$2px、表示領域 $3px', '글자 범위 $1px~$2px, 뷰포트 $3px'],
  [/^last of (\d+) lines is only "([\s\S]*)"$/, '共 $1 行，最後一行只有「$2」', '共 $1 行，最后一行只有「$2」', '$1 行のうち最終行に「$2」しかありません', '$1줄 중 마지막 줄에 「$2」만 있습니다'],
  [/^line (\d+) starts with "([\s\S]*)"$/, '第 $1 行以「$2」開頭', '第 $1 行以「$2」开头', '$1 行目が「$2」で始まっています', '$1번째 줄이 「$2」로 시작합니다'],
  [/^line (\d+) ends with "([\s\S]*)"$/, '第 $1 行以「$2」結尾', '第 $1 行以「$2」结尾', '$1 行目が「$2」で終わっています', '$1번째 줄이 「$2」로 끝납니다'],
  [/^"([\s\S]*)" is split across lines$/, '「$1」被拆成兩行', '「$1」被拆成两行', '「$1」が行をまたいで分割されています', '「$1」이 두 줄로 끊겼습니다'],
  [/^line-height ([\d.]+), recommended ([\d.]+) or more$/, '行高 $1，建議至少 $2', '行高 $1，建议至少 $2', '行高 $1、推奨値 $2 以上', '줄 높이 $1, 권장 $2 이상'],
  [/^about (\d+) full-width characters per line, recommended (\d+) or fewer$/, '每行約 $1 個全形字元，建議不超過 $2 個', '每行约 $1 个全角字符，建议不超过 $2 个', '1行あたり全角約 $1 文字、推奨 $2 文字以下', '한 줄에 전각 약 $1자, 권장 $2자 이하'],
  [/^([\d.]+)px, recommended ([\d.]+)px or more$/, '$1px，建議至少 $2px', '$1px，建议至少 $2px', '$1px、推奨 $2px 以上', '$1px, 권장 $2px 이상'],
  [/^([\d.]+):1, needs ([\d.]+):1$/, '$1:1，需要 $2:1', '$1:1，需要 $2:1', '$1:1、必要な比率 $2:1', '$1:1, 필요한 대비 $2:1'],
  [/^([\d.]+)px input text makes iOS Safari zoom in, use 16px or more$/, '$1px 的輸入文字會讓 iOS Safari 放大，請使用至少 16px', '$1px 的输入文字会使 iOS Safari 放大，请使用至少 16px', '$1px の入力文字は iOS Safari で拡大されます。16px 以上を使用してください', '$1px 입력 글자는 iOS Safari에서 확대됩니다. 16px 이상을 사용하세요'],
  [/^(\d+)×(\d+)px, recommended (\d+)×(\d+)px$/, '$1×$2px，建議 $3×$4px', '$1×$2px，建议 $3×$4px', '$1×$2px、推奨 $3×$4px', '$1×$2px, 권장 $3×$4px'],
];
export function localizeDetail(detail, lang) {
  const idx = ['zh-TW', 'zh-CN', 'ja', 'ko'].indexOf(lang) + 1;
  if (!idx || typeof detail !== 'string') return detail;
  for (const pattern of patterns) if (pattern[0].test(detail)) return detail.replace(pattern[0], pattern[idx]);
  return detail;
}
