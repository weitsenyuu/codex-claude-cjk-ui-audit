# CJK UI Audit：中日韓介面檢查工具

[繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [English](README.md)

**找出只在某些螢幕寬度才會出現的中文、日文、韓文跑版。**

[**打開互動介紹頁**](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=zh-TW) · Node.js 指令工具 · Agent Skill · MIT

[![同一個訂單頁從 320px 檢查到 480px：320 到 376px 按鈕的字被切掉，416 到 424px 最後一行只剩一個字，修好後 0 個錯誤。](docs/demo.zh-TW.gif)](https://weitsenyuu.github.io/codex-claude-cjk-ui-audit/?lang=zh-TW)

它用真的瀏覽器打開你的網頁，從 320px 的手機一路檢查到桌機寬度，告訴你哪裡壞了、在哪些寬度會壞。全部在你的電腦上執行，不呼叫 AI 模型，也不會把資料傳出去。

例如範例頁裡有個孤字只在 416 到 424px 之間出現，只測 390px 永遠看不到。

![同一個訂單頁檢查前後的對照：之前有被切掉的分頁按鈕和付款按鈕、行首的逗號、太淡太小的字，之後沒有問題。](docs/before-after.png)

## 開始使用

需要 Node.js 20 以上，專案裡要有 Playwright。

```
npm install -D playwright
npx playwright install chromium
npx skills add weitsenyuu/codex-claude-cjk-ui-audit
```

然後跟你的 AI 說：「用 cjk-ui-audit 檢查 http://localhost:3000，把找到的問題修好。」

不透過 AI 也可以，下載這個專案後執行：

```
node skills/cjk-ui-audit/scripts/cjk_ui_audit.mjs http://localhost:3000 --out cjk-ui-report --lang zh-TW
```

## 會檢查什麼

- **錯誤：** 水平溢出、文字被切掉（包含被外層切掉）、最後一行只剩一個字、標點避頭尾。
- **警告：** 中日韓文字行高太擠、一行太長、韓文單字被拆行、點擊範圍太小、字太小、對比不足、輸入框在 iOS 會放大。
- 用刪節號刻意截斷的文字會另外列成警告。

每一種怎麼修，見[修正方法](skills/cjk-ui-audit/references/fixes.zh-TW.md)。

## 選項

- `--widths 320-480:4`：指定檢查寬度。
- `--config <file>`：設定多個頁面與點擊步驟。
- `--out <folder>`：輸出 JSON 報告及標記截圖。
- `--lang en|zh-TW|zh-CN|ja|ko`：選擇終端報告語言（預設英文）；JSON、規則代碼與瀏覽器原始錯誤保持不變。
- `--strict`：有警告也回傳失敗。

結束碼：0 無錯誤、1 有錯誤、2 無法檢查。

## 限制

- 它量的是版面，不懂意思。換行通過檢查，還是可能把人名拆開，所以要看截圖。
- 不檢查直排、圖片裡的字、canvas、iframe 和封閉的 shadow root。
- 字型會影響換行，Linux 上的結果可能和 iPhone 不同。
- 目前是 v0.1 預覽版，測過和還沒測的都寫在 [TESTING.md](TESTING.md)。

MIT 授權 · 維護者 [weitsenyuu](https://github.com/weitsenyuu) · [相關專案](CREDITS.md) · 獨立的社群工具，與 OpenAI、Anthropic 無關。
