# CJK UI Audit: 한국어·중국어·일본어 UI 검사 도구

[繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [English](README.md)

**특정 화면 너비에서만 발생하는 글자 잘림과 레이아웃 오류를 찾아냅니다.**

[**인터랙티브 데모**](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=ko) · Node.js CLI · Agent Skill · MIT

[![중국어 문장이 390px에서는 괜찮지만 416px에서 마지막 글자가 다음 줄로 떨어져 빨갛게 변합니다. 이어서 57개 너비의 문제 지도, 너비를 바꾸며 하는 검사, 수정된 줄이 나옵니다.](docs/demo.gif)](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=ko)

실제 브라우저로 320px 모바일 화면부터 데스크톱 너비까지 검사해 문제 위치와 발생 너비를 확인합니다. 로컬에서 실행하며 AI 모델을 호출하거나 페이지를 외부로 전송하지 않습니다. 번체 중국어 예시에서는 416~424px에서만 마지막 줄에 글자가 홀로 남으므로 390px만 검사하면 놓칩니다.

![CJK UI Audit](docs/before-after.png)

## 빠른 시작

Node.js 20 이상과 프로젝트에 설치된 Playwright가 필요합니다.

```sh
npm install -D playwright
npx playwright install chromium
npx skills add weitsenyuu/codex-claude-cjk-ui-audit
```

AI에게 “cjk-ui-audit로 http://localhost:3000을 검사하고 발견한 문제를 수정해 줘”라고 요청하세요.

에이전트 없이 저장소를 복제한 뒤 직접 실행할 수도 있습니다.

```sh
node skills/cjk-ui-audit/scripts/cjk_ui_audit.mjs http://localhost:3000 --out cjk-ui-report --lang ko
```

## 검사 항목

- 오류: 가로 넘침, 글자 잘림(상위 요소의 잘림 포함), 마지막 줄에 홀로 남은 글자, 줄 시작·끝 문장부호 오류.
- 경고: 좁은 줄 간격, 너무 긴 줄, 한국어 단어 중간 줄바꿈, 작은 터치 영역·글자, 낮은 대비, iOS 입력란 확대. 의도적인 말줄임은 별도 경고로 표시합니다.

[수정 방법](skills/cjk-ui-audit/references/fixes.ko.md)

## 옵션

너비 지정 `--widths 320-480:4`, 여러 페이지와 클릭 단계 설정 `--config <file>`, JSON 보고서와 표시된 스크린샷 저장 `--out <folder>`, 터미널 보고서 언어 선택 `--lang en|zh-TW|zh-CN|ja|ko`(기본 영어), 경고도 실패로 처리 `--strict`. JSON, 규칙 ID 및 브라우저 오류 원문은 유지됩니다. 종료 코드: 0 오류 없음, 1 오류 발견, 2 검사 불가.

## 제한 사항

레이아웃을 측정할 뿐 의미를 이해하지 않습니다. 규칙을 통과해도 이름이 분리될 수 있으니 스크린샷을 검토하세요. 세로쓰기, 이미지 속 글자, canvas, iframe, 닫힌 shadow root는 제외됩니다. 글꼴에 따라 줄바꿈 결과가 달라질 수 있습니다. v0.1 미리보기 버전이며 일본어·한국어 원어민 검토는 아직 진행하지 않았습니다.

[테스트 범위](TESTING.md) · [GitHub](https://github.com/weitsenyuu/codex-claude-cjk-ui-audit) · [CREDITS](CREDITS.md)

MIT 라이선스 · 독립 커뮤니티 도구이며 OpenAI 및 Anthropic과 무관합니다.
