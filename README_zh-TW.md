# Pi 學習藍皮書｜Pi Coding Agent 中文學習路線

一本面向中文初學者的非官方 Pi Coding Agent（極簡終端機 Coding Harness）學習手冊。從安裝、登入和第一個可驗收任務開始，逐步掌握工作階段（Session）、上下文（Context）、技能（Skill）、擴充功能（Extension）、子代理（Subagent）與長期 Agent 工作流。

[![Quality checks](https://github.com/xiaomoBoy/pi-bluebook/actions/workflows/quality.yml/badge.svg)](https://github.com/xiaomoBoy/pi-bluebook/actions/workflows/quality.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-276d89.svg)](LICENSE)

<img src=".github/assets/pi-bluebook-tour.gif" alt="Pi Coding Agent 中文學習藍皮書網站瀏覽示範" width="900">

[線上閱讀](https://pi.xiaomovps.com/zh-TW/) · [直接開始操作](https://pi.xiaomovps.com/zh-TW/guide/start-here) · [系統閱讀](https://pi.xiaomovps.com/zh-TW/guide/introduction) · [免費電子報](https://xiaomovps.substack.com) · [回報問題](https://github.com/xiaomoBoy/pi-bluebook/issues) · [簡體中文版](README.md)

## 這是什麼

- **真實學習路線**：不從功能清單開始，而是先完成一件可以親自檢查結果的小任務，再逐步進入工作階段、上下文、擴充功能和長期工作流。
- **面向中文初學者**：同時提供 macOS 與 Windows Git Bash 路徑，命令、Pi 內部操作和任務文字分開說明。
- **強調獨立驗收**：每一課按“場景 → 概念 → 實作 → 驗收”展開，不把 Agent 自述“完成了”當作完成。
- **持續核驗更新**：版本、認證、模型和命令等易變資訊會標註核驗日期，並以 [Pi 官方文件](https://pi.dev/docs/latest) 和 [官方原始碼](https://github.com/earendil-works/pi) 為準。

## 繁體中文版說明

這是簡體中文版之外的追加版本，原有內容不受影響。網站導航列可切換「簡體中文 / 繁體中文」，繁中內容位於 `/zh-TW/` 路徑。

- 名詞採用臺灣常用說法（參照 IICM 電腦名詞譯名臺灣用語），專有名詞首次出現時中英並列，例如工作階段（Session）、代理框架（Agent Harness）。
- `docs/translations/` 的二十篇授權譯文為簡中譯文之繁體轉換版，授權聲明與出處完整保留。
- 上游更新簡中原文後可執行 `npm run sync:zh-tw` 同步頁面、練習材料與導航，名詞覆蓋層（`scripts/zh-tw-glossary.json`，以[樂詞網](https://terms.naer.edu.tw/)電子計算機名詞為準）會自動套用，無需重跑人工校稿；`npm run check:terms` 會擋下已淘汰用字復發。

## 當前內容與學習路徑

2026 開放學習版的讀者對象、閱讀順序、基本主張和內容邊界已經確定；網站採用 **Web 優先持續更新**方式校訂錯字、失效命令、連結與核驗日期（當前基線：**Pi 1.11.0**）。全書以 **Pi CLI（Pi Coding Agent）** 為核心，同時為 Pi Family 四產品家族（Pi AI / Pi Durable / Pi CLI / Pi Roam）提供清晰路標。

| 順序 | 章節 | 你會完成什麼 |
| --- | --- | --- |
| 導論 | [為什麼要讀這本 Pi 藍皮書](docs/zh-TW/guide/introduction.md) | 理解 Pi 的位置、Pi Family 邊界、中文初學者的真實門檻和本版主張 |
| 長期判斷 | [從 98 條推文留下的十條判斷](docs/zh-TW/guide/lasting-principles.md) | 區分原始學習檔案與截至本版仍然成立的判斷 |
| 凡例 | [2026 開放學習版說明](docs/zh-TW/guide/edition-2026.md) | 明確平台路徑、核驗截止、維護規則和版權邊界 |
| 序章 | [Pi 作者 Mario Zechner](docs/zh-TW/guide/mario-zechner.md) | 沿完整時間線理解 libGDX、RoboVM、Pi 與 Earendil 之間的關聯 |
| 模組一 · 1 | [安裝前檢查](docs/zh-TW/guide/before-install.md) | 開啟終端機，準備練習目錄，檢查 Node.js 和 npm |
| 模組一 · 2 | [安裝並啟動 Pi](docs/zh-TW/guide/install-pi.md) | 安裝 Pi，確認可用，並學會啟動與退出 |
| Windows 路徑 | [Windows 中文安裝路徑](docs/zh-TW/guide/windows-setup.md) | 用官方安裝器或 Git Bash 準備環境、安裝 Pi，並接入第 3 課 |
| 模組一 · 3 | [登入與模型設定](docs/zh-TW/guide/connect-model.md) | 連接可用服務（含 `pi auth`、訂閱方案與 Radius 說明），選擇模型並收到真實回覆 |
| 模組一 · 4 | [從練習目錄開始](docs/zh-TW/guide/ready-to-work.md) | 確認當前目錄、`system` 主題和基礎設定，完成進入任務前的檢查 |
| 安裝後維護 | [更新、退出登入與解除安裝](docs/zh-TW/guide/lifecycle-management.md) | 管理 Pi 版本、認證、包（Package）和本地資料 |
| 版本檔案 | [Pi 版本更新記錄](docs/zh-TW/releases/index.md) | 按版本號、年份、變更類型和主題檢索完整官方 Changelog（同步至 `1.11.0`） |
| 模組二 · 5 | [第一次任務](docs/zh-TW/guide/first-task.md) | 把虛構會議記錄整理成行動清單，獨立核對輸入與輸出 |
| 模組二 · 6 | [檔案與工作目錄](docs/zh-TW/guide/files-and-context.md) | 用工作目錄與 `@` 路徑補全建立清晰上下文起點 |
| 模組二 · 7 | [工作階段的儲存與續寫](docs/zh-TW/guide/sessions.md) | 學會工作階段命名、續寫、分支與目錄變更恢復 |
| 模組三 · 8 | [上下文與壓縮](docs/zh-TW/guide/context-and-compaction.md) | 理解長對話、壓縮摘要、壓縮橫幅與磁碟檢查點 |
| 模組三 · 9 | [提示快取入門](docs/zh-TW/guide/prompt-caching.md) | 理解前綴複用、空閒預熱與成本邊界 |
| 模組四 · 10 | [技能、擴充功能與包](docs/zh-TW/guide/skills-extensions-packages.md) | 區分技能（Skill）、擴充功能（Extension）與包，了解內建 MCP / Codemode 路標 |
| 模組四 · 11 | [擴充功能的需求與驗收](docs/zh-TW/guide/first-extension.md) | 從真實痛點設計最小擴充功能並用確定性輸出驗收 |
| 模組四 · 12 | [子代理如何分工](docs/zh-TW/guide/subagents.md) | 拆分上下文、做獨立審閱並對比社群子代理擴充功能 |
| Agent Loop 原理 | [從一條 Prompt 到完整 Agent Loop](docs/zh-TW/guide/how-pi-works.md) | 把工作階段、上下文、工具、技能、模型呼叫與壓縮串成完整流程 |
| 模組五 · 13 | [長時間任務與 VPS](docs/zh-TW/guide/vps-and-long-running.md) | 處理長時間任務，建立進度檢查點與遠端工作階段恢復 |
| 模組五 · 14 | [權限、隔離與驗收](docs/zh-TW/guide/safety.md) | 建立權限邊界、工具白名單、容器/Gondolin 隔離與驗收意識 |
| 選學 · Radius | [Radius 推理、會員與 MCP](docs/zh-TW/guide/radius.md) | 理解可選推理閘道、BYOK、計費護欄、自動設定 MCP 與 `/share` 去識別化邊界 |
| 選學 · Durable | [Pi Durable 入門專篇](docs/zh-TW/guide/pi-durable.md) | 理解處理程序崩潰恢復、Durable Codemode 與 Pi Roam 的底座定位 |
| 選學 · Pi Roam | [Pi Roam 多人協作 OS](docs/zh-TW/guide/pi-roam.md) | 理解 Pi Durable + Chord 架構、環境門檻、公測期無沙箱紅線與最小本地路徑 |
| 實作案例 | [案例庫](docs/zh-TW/cases/index.md) | 7 個單項實驗 + 2 個遷移練習 + 1 個畢業專案 + 1 個 [Pi Durable 斷點恢復](docs/zh-TW/cases/durable-assistant.md) 選學案例 |
| 參考手冊 | [主題索引](docs/zh-TW/reference/index.md) | 按問題查詢 FAQ、故障排查、熱詞表與 [Pi、OMP 與 Selesai 分支比較](docs/zh-TW/reference/pi-forks.md) |
| 外掛程式推薦 | [選擇地圖](docs/zh-TW/plugins/index.md) | 整理外掛程式選型標尺、可核驗來源與 Pi 1.x 相容風險邊界 |
| 小墨同學札記 | [寫在藍皮書之外](docs/zh-TW/journey/index.md) | 保留個人串讀、MCP/Codemode 導讀與已定稿的 98 條推文檔案 |
| Earendil 官方授權譯文 | [譯文專區](docs/zh-TW/translations/index.md) | 經 Earendil 授權釋出的二十篇 Pi、代理框架（Agent Harness）、MCP、Pi 1.0、Durable、Radius 與 Pi Roam 完整中文譯文 |

另有[內容整理](docs/zh-TW/cases/content-workflow.md)和[小型程式修復](docs/zh-TW/cases/code-repair.md)兩項遷移練習，幫助讀者把驗收方法用到不同任務。

已經能夠啟動 Pi 並獲得回覆的讀者，可以先檢查第 4 課的前置條件，再進入第一次任務。主線以 macOS 為基礎，Windows 使用者可通過獨立中文路徑完成安裝，再使用 Windows Terminal + Git Bash 繼續後續課程。

主線驗收聚焦於確定性的終端機與檔案輸出；Windows 實機介面截圖歡迎透過社群 Issue 補充。新的個人實踐只有在來源和操作重新核驗後才會進入本版。

## 本地執行網站

本倉庫使用 VitePress。預覽和修改網站不需要安裝 Pi，也不需要模型使用者帳戶或 API Key。

先準備 Git、Node.js 和 npm。倉庫的 [.nvmrc](.nvmrc) 指定 Node.js 22；這裡是網站開發環境，與課程中 Pi 自身的執行要求分別說明。

```bash
git clone https://github.com/xiaomoBoy/pi-bluebook.git
cd pi-bluebook
npm ci
npm run docs:dev
```

開啟終端機顯示的本地地址即可預覽；修改 `docs/` 下的檔案後，頁面會自動更新。停止預覽時，在該終端機按 `Ctrl+C`。只維護網站或預覽內容不需要 Python；同步繁體版本時，先執行 `python3 -m pip install -r requirements-dev.txt`，再執行 `npm run sync:zh-tw`，名詞已由詞表自動收斂，`npm run check:translations` 與 `npm run check:terms` 通過即代表與詞表一致，CI 也會執行這些檢查；人工只需複核授權譯文說明與關鍵頁面排版。

檢查正式構建並預覽構建結果：

```bash
npm run docs:check
npm run docs:preview
```

`docs:check` 會依次檢查內容資源引用和雙語結構、完成正式建置，再核對 SEO、頁面錨點與搜尋產物。構建結果生成在 `docs/.vitepress/dist/`，無需提交到倉庫。

## 目錄結構

```text
pi-bluebook/
├── docs/
│   ├── index.md                 # 網站首頁（簡中）
│   ├── zh-TW/                   # 繁體中文版（與簡中 1:1 鏡像）
│   │   ├── index.md             # 繁中首頁
│   │   ├── guide/               # 繁中課程
│   │   ├── cases/               # 繁中實作案例
│   │   └── ...                  # 其餘欄目同簡中結構
│   ├── guide/                   # 按學習順序編寫的課程（簡中）
│   ├── cases/                   # 與課程模組對應的可復現實作（簡中）
│   ├── reference/               # 按主題查詢的參考手冊
│   ├── plugins/                 # 從推文實踐整理的外掛程式選擇與核驗清單
│   ├── releases/                # 可檢索的 Pi 官方版本更新檔案
│   ├── journey/                 # 藍皮書之外的個人札記
│   ├── translations/            # Earendil 官方授權中文譯文
│   ├── tweets/                  # 推文與實踐資料索引
│   ├── public/
│   │   ├── examples/            # 可下載的練習材料（簡中）
│   │   ├── examples-tw/         # 可下載的練習材料（繁中）
│   │   └── images/              # 教學圖片（兩版共用）
│   └── .vitepress/
│       ├── config.mts           # 雙語站點、SEO、搜尋與頁尾
│       ├── config/              # 簡中來源導航與生成的繁中導航
│       └── theme/styles/        # 按職責拆分的頁面樣式
├── scripts/
│   ├── convert-zh-tw.py         # 簡轉繁管線（OpenCC＋名詞表）
│   ├── zh-tw-glossary.json      # 繁中名詞表
│   ├── check-content.mjs        # 內容、圖片與導航引用檢查
│   └── check-seo.mjs            # 建置 SEO 檢查（雙語）
├── MAINTENANCE.md              # 工程結構與維護入口
├── requirements-dev.txt        # 繁中轉換工具依賴
├── README_zh-TW.md             # 本文件（繁體中文版說明）
├── CONTRIBUTING.md             # 回饋與貢獻說明
├── EDITORIAL_WORKFLOW.md        # 文章審閱、核驗與釋出流程
├── LICENSE                     # 網站程式碼許可
└── LICENSE-CONTENT.md           # 原創內容許可
```

## 一起完善這本書

歡迎指出看不懂的步驟、失效命令、缺少的材料或錯誤連結，也歡迎補充有來源的實踐記錄和修正文案。你不需要會寫程式碼才能貢獻：在 [Issues](https://github.com/xiaomoBoy/pi-bluebook/issues) 寫清所讀章節、卡住的位置和實際現象即可。繁體中文版特有的名詞問題，請註明出自繁中頁面。

提交修改前請閱讀 [貢獻指南](CONTRIBUTING_zh-TW.md)。文章從原始材料到釋出的分工與驗收方式見 [文章工作流](EDITORIAL_WORKFLOW.md)。

這本書由小墨同學整理；寫作緣起與交流入口見[關於作者](https://pi.xiaomovps.com/zh-TW/about)。

## 作者的其他專案

- **[Pi Durable Assistant](https://github.com/xiaomoBoy/pi-durable-assistant)**：基於 Pi Durable 做的可自行架設個人 Agent，處理程序重啟後能接著執行任務，附網頁介面、子 Agent 和排程計畫。
- **[Pi Durable Edge](https://github.com/xiaomoBoy/pi-durable-edge)**：上面這個 Agent 的 Cloudflare 版，不用買伺服器（實驗版）。
- **[傳家寶 VPS 即時監控](https://www.legacyvps.com/scanidc/)**：需要 24 小時雲端自託管 Agent 時的海外 VPS 即時現貨、線路篩選與優惠碼速查。
- 更多開源工具見 [GitHub 主頁](https://github.com/xiaomoBoy)。

## 許可證

本倉庫的網站程式碼、原創書稿、推文整理稿和原創圖片統一採用 [MIT License](LICENSE)。
你可以使用、修改和分發，也可以用於商業用途；分發本專案的全部或重要部分時，需要
保留原版權宣告和許可證。具體說明見[內容許可](LICENSE-CONTENT_zh-TW.md)。

- `docs/translations/` 中二十篇 Earendil 官方授權譯文及適配部分採用 [CC BY 4.0](LICENSE-CONTENT_zh-TW.md)，英文原文版權歸 Earendil 所有。
- 第三方商標、截圖、引用和其他第三方素材不自動包含在原創內容許可中，其權利歸各自權利人所有；素材旁的單獨說明優先。

具體權利和條件以許可檔案為準。

## 非官方宣告

本專案為社群學習專案，與 Pi 官方無隸屬或授權關係。Pi 的安裝方式、認證支援和版本行為可能變化；課程中的動態說明應結合所標註的核驗日期及 [Pi 官方文件](https://pi.dev/docs/latest/quickstart) 閱讀。
