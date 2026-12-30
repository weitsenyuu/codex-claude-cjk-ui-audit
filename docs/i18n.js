// UI copy keyed by the existing English text. Keep one site and one audit engine.
const LOCALES = {'zh-TW':'繁體中文','zh-CN':'简体中文',ja:'日本語',ko:'한국어',en:'English'};
const COPY = {
'No problems at this width':['此宽度未发现问题','この幅では問題なし','이 너비에서는 문제가 없습니다'],
'Fixed':['已修复','修正後','수정 후'],
'Before':['修复前','修正前','수정 전'],
'Drag to change page':['拖动切换页面','ドラッグでページを移動','드래그해서 페이지 이동'],
'Opening':['开场','はじめに','소개'],
'Width map':['宽度地图','画面幅マップ','너비 지도'],
'Try it':['试一试','試してみる','직접 테스트'],
'Orphan':['孤字','孤立文字','외톨이 글자'],
'Punctuation':['标点','句読点','문장부호'],
'Clipped':['裁切','文字切れ','글자 잘림'],
'Korean':['韩文','韓国語','한국어'],
'Install':['安装','インストール','설치'],
'Limits':['限制','制限事項','제한 사항'],
'Copy':['复制','コピー','복사'],
'Pages':['页面','ページ','페이지'],
'Some text only<br>breaks at <em class="fall">416px.</em>':['有些文字，<br>只在 <em>416px</em> 时跑版。','<em>416px</em> でだけ<br>文字が崩れる。','<em>416px</em>에서만<br>깨지는 글자도 있습니다.'],
'Finds Chinese, Japanese and Korean layout bugs across screen widths. A skill for Codex and Claude Code.':['检查不同屏幕宽度下的中文、日文、韩文排版问题。适用于 Codex 和 Claude Code。','画面幅による中国語・日本語・韓国語の<span class="phrase">レイアウト崩れ</span>を検出。Codex と Claude Code 向けです。','화면 너비에 따라 발생하는 중국어·일본어·한국어 레이아웃 오류를 찾습니다. Codex와 Claude Code용 스킬입니다.'],
'Scroll':['向下滑动','スクロール','아래로 스크롤'],
'Looks fine.':['看起来没问题。','問題なさそうです。','문제가 없어 보입니다.'],
'Most checks stop at one phone width like this.':['通常只检查这一种手机宽度。','よくある検査は、この画面幅だけで終わります。','보통 이 한 가지 화면 너비만 검사합니다.'],
'“款。” is alone.':['繁体示例中的「款。」单独成行。','繁体字の例で「款。」だけが残りました。','번체 중국어 예시에서 「款。」만 남았습니다.'],
'Same words. The screen is only 26px wider.':['文字相同，屏幕只宽了 26px。','同じ文章でも、画面幅はわずか26px広くなっただけです。','같은 문장인데 화면이 26px 넓어졌을 뿐입니다.'],
'60 widths,<br>one run.':['60 种宽度，<br>一次检查。','60種類の幅を<br>一度に検査。','60가지 너비를<br>한 번에 검사.'],
'Coloured cells are broken widths, measured on your device just now. This shows 57 of them.':['彩色格子代表存在问题的宽度，由你的设备实时测量。这里显示其中 57 种。','色の付いたセルは問題のある画面幅です。この端末で計測した57種類を表示しています。','색이 있는 칸은 문제가 발생한 너비입니다. 이 기기에서 측정한 57가지 너비를 표시합니다.'],
'Your turn. Drag it.':['轮到你拖动滑块。','スライダーを動かしてみよう。','슬라이더를 움직여 보세요.'],
'Every step checks again. Red is an error, orange a warning.':['每次调整都会重新检查。红色是错误，橙色是警告。','幅を変えるたびに再検査。赤はエラー、オレンジは警告です。','너비를 바꿀 때마다 재검사합니다. 빨간색은 오류, 주황색은 경고입니다.'],
'Broken':['有问题的','修正前','수정 전'],
'The page being checked':['被检查的示例页面','検査対象のサンプルページ','검사 대상 예시 페이지'],
'Screen width':['屏幕宽度','画面幅','화면 너비'],
'Install. Ask your agent.':['安装后，让 AI 检查。','インストールして、AIに依頼。','설치하고 AI에게 요청하세요.'],
'1. Add a browser':['1. 在项目中安装浏览器','1. プロジェクトにブラウザーを追加','1. 프로젝트에 브라우저 설치'],
'2. Install the skill':['2. 安装 Skill','2. スキルをインストール','2. 스킬 설치'],
'3. Tell Codex or Claude Code':['3. 告诉 Codex 或 Claude Code','3. Codex または Claude Code に依頼','3. Codex 또는 Claude Code에 요청'],
'Audit http://localhost:3000 with cjk-ui-audit and fix it.':['用 cjk-ui-audit 检查 http://localhost:3000，并修复发现的问题。','cjk-ui-audit で http://localhost:3000 を検査し、見つかった問題を修正して。','cjk-ui-audit로 http://localhost:3000을 검사하고 발견한 문제를 수정해 줘.'],
'Needs Node.js 20 or later. It runs on your computer and sends your pages nowhere.':['需要 Node.js 20 以上。检查在本机运行，不会上传网页。','Node.js 20以上が必要です。ローカルで動作し、ページは外部に送信しません。','Node.js 20 이상이 필요합니다. 로컬에서 실행하며 페이지를 외부로 전송하지 않습니다.'],
'What it cannot do.':['它做不到的事。','できないこと。','할 수 없는 일.'],
'Meaning':['无法理解语义','意味の理解','의미 이해'],
'A break can pass and still split a name.':['换行符合规则，仍可能拆开人名。','規則に適合していても、人名が途中で分割されることがあります。','줄바꿈 규칙을 통과해도 이름이 잘릴 수 있습니다.'],
'Hidden text':['无法检查的文字','検査対象外','검사 제외 대상'],
'Images, vertical text and iframes are skipped.':['图片中的文字、竖排及 iframe 不在检查范围内。','画像内の文字、縦書き、iframe は対象外です。','이미지 속 글자, 세로쓰기, iframe은 검사하지 않습니다.'],
'Fonts':['字体影响结果','フォント','글꼴'],
'Lines can wrap differently on each system.':['不同系统的换行可能不同。','環境ごとに改行位置が変わることがあります。','시스템에 따라 줄바꿈 위치가 달라질 수 있습니다.'],
'A preview':['预览版','プレビュー版','미리보기 버전'],
'No native review of Japanese or Korean yet.':['日文、韩文尚未经过母语读者审阅。','日本語・韓国語はネイティブ話者による確認がまだです。','일본어·한국어 원어민 검토는 아직 진행하지 않았습니다.'],
'MIT License · Not affiliated with OpenAI or Anthropic':['MIT 许可证 · 与 OpenAI、Anthropic 无关联','MITライセンス · OpenAI・Anthropic とは無関係','MIT 라이선스 · OpenAI 및 Anthropic과 무관'],
'Copied':['已复制','コピーしました','복사됨'],
'Selected':['已选中','選択しました','선택됨'],
'Overflow':['水平溢出','横方向のはみ出し','가로 넘침'],
'Clipped text':['文字裁切','文字の欠け','글자 잘림'],
'Bad line start':['标点换行错误','禁則処理違反','문장부호 줄바꿈 오류'],
'Tight lines':['行距过小','行間が狭い','줄 간격 부족'],
'Word split':['韩文单词拆行','韓国語の単語分割','한국어 단어 끊김'],
'Small target':['点击区域太小','タップ領域が小さい','터치 영역이 작음'],
'Small text':['字号太小','文字が小さい','글자가 작음'],
'Low contrast':['对比度不足','コントラスト不足','명암 대비 부족'],
'Long lines':['单行太长','1行が長すぎる','한 줄이 너무 김'],
'Truncated':['有意截断','意図的な省略','의도적인 말줄임'],
'Input zoom':['输入框放大','入力欄の拡大','입력란 확대'],
'One character, left alone.':['最后一行只剩一个字。','一文字だけが最終行に残る。','마지막 줄에 한 글자만 남습니다.'],
'The eye jumps a whole line for one character.':['读者需要为一个字跳到下一行。','たった一文字のために視線を次の行へ移す必要があります。','한 글자를 읽기 위해 시선을 다음 줄로 옮겨야 합니다.'],
'Punctuation opens the line.':['标点出现在行首。','句読点が行頭に来る。','문장부호가 줄 맨 앞에 옵니다.'],
'Chinese and Japanese commas should never start a line.':['中日文逗号、句号通常不应出现在行首。','中国語・日本語の読点や句点は通常、行頭に置きません。','중국어·일본어의 쉼표와 마침표는 보통 줄의 맨 앞에 놓지 않습니다.'],
'The label gets cut off.':['按钮文字被裁切。','ボタンの文字が欠ける。','버튼 글자가 잘립니다.'],
'A box sized for English can lose the end of a Chinese label.':['适合英文的按钮可能容不下完整中文。','英語に合わせたボタンでは中国語の末尾が欠けることがあります。','영어에 맞춘 버튼에서는 중국어 문구가 잘릴 수 있습니다.'],
'A Korean word splits in two.':['韩文单词被拆成两半。','韓国語の単語が途中で分割される。','한국어 단어가 중간에서 끊깁니다.'],
'Korean puts spaces between words. Browsers may still break inside one.':['韩文用空格分词，但浏览器仍可能从词中间换行。','韓国語は分かち書きをしますが、ブラウザーは語の途中で改行する場合があります。','한국어는 띄어쓰기를 하지만 브라우저가 단어 중간에서 줄을 바꿀 수 있습니다.'],
'Language':['语言','言語','언어'],
'Example language':['示例语言','サンプルの言語','예시 언어'],
};
function normalizeLocale(value) {
  const v = String(value || '').toLowerCase();
  if (/^zh-(cn|sg|hans)(-|$)/.test(v)) return 'zh-CN';
  if (v === 'zh' || v.startsWith('zh-')) return 'zh-TW';
  if (/^ja(-|$)/.test(v)) return 'ja';
  if (/^ko(-|$)/.test(v)) return 'ko';
  if (/^en(-|$)/.test(v)) return 'en';
  return null;
}
function initialLocale() {
  const explicit = normalizeLocale(new URLSearchParams(location.search).get('lang'));
  return explicit || (navigator.languages || [navigator.language]).map(normalizeLocale).find(Boolean) || 'en';
}
