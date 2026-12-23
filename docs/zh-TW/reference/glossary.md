---
title: AI 與 Agent 熱詞表
description: 用人話解釋 Pi 學習中反覆出現的 31 個 AI、Agent 與 Pi 1.x 核心概念，並連接到對應課程和 FAQ。
prev:
  text: Pi 故障排查手冊
  link: /zh-TW/reference/troubleshooting
next:
  text: 檔案與工作目錄
  link: /zh-TW/guide/files-and-context
---

<span class="library-status">GLOSSARY · 遇到術語時查這裡</span>

# AI 與 Agent 熱詞表

這不是一份追求“大而全”的 AI 百科。本頁只解釋 Pi 藍皮書正文、Pi `1.x` 家族演進與學習記錄中反覆出現、會直接影響使用判斷的 31 個詞。

每個詞先給一句人話解釋，再說明它在 Pi 裡意味著什麼。需要操作時，繼續進入對應課程；帶有版本和產品邊界的說明核驗於 **2026-12-23 · Pi 1.11.0**。

## 快速查詢

| 認識 Pi 與家族 | 理解工作階段與安全 | 模型、計費與執行 | 工具與擴充 |
| --- | --- | --- | --- |
| [Pi](#pi) | [上下文（Context）](#上下文) | [Agent Loop](#agent-loop) | [Tool / Tool Call](#tool-tool-call) |
| [Pi Coding Agent](#pi-coding-agent) | [上下文 Window](#context-window) | [System Prompt](#system-prompt) | [Tool Lazy Loading](#tool-lazy-loading) |
| [Coding Agent](#coding-agent) | [工作階段（Session）](#工作階段) | [Token](#token) | [MCP](#mcp) |
| [代理框架（Agent Harness）](#agent-harness) | [工作階段 Tree](#session-tree) | [Prompt Cache](#prompt-cache) | [Codemode](#codemode) |
| [Agent Runtime](#agent-runtime) | [壓縮（Compaction）](#壓縮) | [Cache Hit](#cache-hit) | [技能（Skill）](#技能) |
| [Pi Durable](#pi-durable) | [專案信賴（Project Trust）](#project-trust) | [模型服務商（Provider）](#模型服務商) | [擴充功能（Extension）](#擴充功能) |
| [Pi Roam](#pi-roam) | [Gondolin](#gondolin) | [Virtual Model](#virtual-model) | [包（Package）](#包) |
| [Chord](#chord) | | [Radius](#radius) | [子代理（Subagent）](#子代理) |

## Pi {#pi}

**人話解釋：** Pi 是極簡代理框架專案與四產品家族的總稱。普通使用者日常開啟的 Pi CLI（Pi Coding Agent）是它的終端機應用，把模型、工具、工作階段和工作目錄連接起來，讓模型能處理真實任務。

**在 Pi 裡意味著什麼：** Pi 既是包含 Pi AI、Pi Durable、Pi CLI 與 Pi Roam 的整個官方生態名字，也是日常對終端機產品的簡稱。說“開啟 Pi”“讓 Pi 改檔案”時，通常是執行 `pi` 命令使用 Pi CLI（Pi Coding Agent）；說到底層 `pi-agent-core` 時，指的是被應用呼叫的 Agent 執行庫。Pi 不是模型，也不自帶模型額度；它需要連接模型服務商提供的模型。

**相關：** [Pi Coding Agent](#pi-coding-agent) · [代理框架](#agent-harness) · [Pi 到底是什麼？](/zh-TW/reference/faq#what-is-pi)

## Pi Coding Agent {#pi-coding-agent}

**人話解釋：** Pi Coding Agent（在官方四產品家族中也稱 **Pi CLI**）是建立在 Pi 底層元件之上的完整終端機應用，也是本書讓你安裝和啟動的那一層。

**在 Pi 裡意味著什麼：** npm 包 `@earendil-works/pi-coding-agent` 與官方安裝器提供 `pi` 命令；它依賴 `pi-agent-core`、`pi-ai`、`pi-tui` 等底層元件，並帶有內建工具、工作階段、MCP/Codemode 與擴充載入能力。平時大家會簡稱它為“Pi”或“Pi CLI”，但不能把這個可安裝的應用與單獨的 Agent Core 包畫等號；可選的技能、擴充功能也不是應用本體。它仍然是代理框架，不是負責推理的模型。[官方包清單](https://github.com/earendil-works/pi#all-packages)

**相關：** [Pi](#pi) · [Coding Agent](#coding-agent) · [Pi 和 Pi Coding Agent 有什麼區別？](/zh-TW/reference/faq#pi-vs-pi-coding-agent)

## Coding Agent {#coding-agent}

**人話解釋：** Coding Agent 是一類以程式碼和檔案任務為主要工作物件的 Agent。它能讀取專案、修改檔案、執行命令，並根據結果繼續調整。

**在 Pi 裡意味著什麼：** “Coding”不代表只能寫程式。整理 Markdown、檢查設定、生成表格或執行構建，也可能屬於它的工作範圍。關鍵區別是它能呼叫真實工具影響工作目錄，而不只是給出一段聊天答案。因此，權限控制和結果驗收比普通問答更重要。

**相關：** [代理框架](#agent-harness) · [Tool / Tool Call](#tool-tool-call) · [Pi 和 Claude Code、Codex 有什麼區別？](/zh-TW/reference/faq#pi-vs-other-agents)

## 代理框架 {#agent-harness}

**人話解釋：** 代理框架是包在模型外面的執行系統。它負責準備指令和上下文、提供工具、儲存工作階段，並讓模型和工具在一個迴圈裡協作。

**在 Pi 裡意味著什麼：** 模型決定“下一步想做什麼”，代理框架決定模型能看到什麼工具、工具怎樣執行、結果如何送回，以及對話怎樣儲存。同一個模型放進不同代理框架，可能因為系統提示、工具設計和上下文組織不同而表現不同。Pi 的核心定位正是一個可由使用者改造的極簡代理框架。

<div class="concept-diagram"><img src="/images/diagrams/pi-harness-overview.svg" alt="Pi 作為代理框架，連接使用者目標、模型、工具、專案檔案和工作階段。" loading="lazy"></div>

*圖解：代理框架是模型外面負責組織工作的那一層。手機閱讀時可左右滑動，或[開啟原圖](/images/diagrams/pi-harness-overview.svg)放大檢視。*

**相關：** [Agent Loop](#agent-loop) · [System Prompt](#system-prompt) · [什麼是代理框架？](/zh-TW/translations/what-is-a-harness)

## Agent Runtime {#agent-runtime}

**人話解釋：** Agent Runtime 是讓 Agent 實際執行的環境與生命週期層，關注任務狀態、執行過程、恢復方式以及怎樣被其他程式長期呼叫。

**在 Pi 裡意味著什麼：** Pi 具備工作階段、RPC、SDK 和可擴充事件等 Runtime 組成部分，但“Agent Runtime”不是當前官方文件中的一個獨立成品功能名稱。藍皮書使用這個詞，是為了理解 Pi 如何從一次終端機互動延伸到可嵌入、可恢復的長期工作方式，不代表啟動 `pi` 就自動獲得後台常駐、定時任務或無人值守安全保障。

**相關：** [工作階段](#工作階段) · [Agent Loop](#agent-loop) · [VPS 與長任務](/zh-TW/guide/vps-and-long-running)

## Agent Loop {#agent-loop}

**人話解釋：** Agent Loop 是“理解目標 → 選擇動作 → 呼叫工具 → 讀取結果 → 決定下一步”的迴圈。任務完成、遇到錯誤或需要人做決定時，迴圈才會停下。

**在 Pi 裡意味著什麼：** 當 Pi 讀取檔案後又繼續搜尋、修改並執行檢查，這些連續動作就是迴圈的一部分。模型並不是一次規劃好全部過程；每次工具結果都會成為下一步判斷的新輸入。迴圈能帶來自主執行，也可能反覆試錯，所以任務需要明確停止條件和可獨立檢查的結果。

**相關：** [代理框架](#agent-harness) · [Tool / Tool Call](#tool-tool-call) · [安全與驗收](/zh-TW/guide/safety)

## System Prompt {#system-prompt}

**人話解釋：** System Prompt 是每輪請求中放在較高優先順序位置的基礎說明，用來告訴模型當前角色、可用工具和通用行為要求。

**在 Pi 裡意味著什麼：** Pi 刻意保持預設 System Prompt 較短，並允許透過設定和擴充功能調整。專案裡的 `AGENTS.md`、`CLAUDE.md` 等上下文檔案會繼續補充專案要求，但它們不是作業系統權限。System Prompt 變長或頻繁變化，也會增加上下文佔用並影響提示快取字首。

**相關：** [上下文](#上下文) · [Prompt Cache](#prompt-cache) · [專案信賴不是沙箱](/zh-TW/guide/safety)

## Token {#token}

**人話解釋：** Token 是模型處理輸入和生成輸出時使用的計量單位。它不等同於漢字或單詞，一個詞、符號或程式碼片段可能被拆成不同數量的 Token。

**在 Pi 裡意味著什麼：** System Prompt、工具說明、對話、檔案內容和工具結果都會佔用輸入 Token，模型回覆則產生輸出 Token。Token 會影響上下文容量、速度和可能的 API 成本，但“用得少”不等於任務品質高。判斷結果仍要回到檔案、測試和真實業務狀態。

**相關：** [上下文 Window](#context-window) · [Prompt Cache](#prompt-cache) · [為什麼說 Pi 比較省 Token？](/zh-TW/reference/faq#why-pi-uses-fewer-tokens)

## 上下文 {#上下文}

**人話解釋：** 上下文是模型在當前這一輪真正收到、能夠用來判斷的輸入集合，包括系統說明、選中的工作階段歷史、檔案內容和工具結果。

**在 Pi 裡意味著什麼：** 工作階段可以儲存完整的樹狀歷史，但當前模型只會收到從工作階段樹中構造出的有效路徑，以及代理框架本輪加入的其他材料。磁碟上存在某個檔案，不代表模型已經讀過；很久以前說過一句話，也不代表它仍在當前上下文中。重要約束應落到可重新讀取的檔案。

**相關：** [工作階段](#工作階段) · [上下文 Window](#context-window) · [上下文和工作階段有什麼區別？](/zh-TW/reference/faq#context-vs-session)

## 上下文 Window {#context-window}

**人話解釋：** 上下文 Window 是模型單次請求能處理的最大上下文範圍。System Prompt、歷史訊息、工具說明、工具結果和預留回覆空間都要從這份容量裡分配。

**在 Pi 裡意味著什麼：** 長任務不斷加入網頁、日誌和檔案後，會越來越接近視窗上限。視窗大不代表可以無限堆材料；無關內容仍會增加處理時間並干擾判斷。接近上限時，Pi 可以進行壓縮，但真正不能丟的目標、決定和進度應先寫入檔案。

<div class="concept-diagram"><img src="/images/diagrams/context-session-compaction.svg" alt="工作階段、專案檔案與壓縮摘要被 Pi 組裝成當前上下文，再傳送給模型。" loading="lazy"></div>

*圖解：磁碟上儲存的歷史，不等於這一輪模型收到的全部輸入。手機閱讀時可左右滑動，或[開啟原圖](/images/diagrams/context-session-compaction.svg)放大檢視。*

**相關：** [上下文](#上下文) · [壓縮](#壓縮) · [上下文 Window 滿了會怎樣？](/zh-TW/reference/faq#context-window-full)

## 工作階段 {#工作階段}

**人話解釋：** 工作階段是 Pi 自動儲存的一次工作階段。它記錄訊息、模型變化、工具呼叫、壓縮摘要和分支結構，讓你以後能夠繼續或回看任務。

**在 Pi 裡意味著什麼：** 工作階段預設按工作目錄儲存在本地 JSONL 檔案中，可以透過 `/resume`、`pi -c` 等入口繼續。它儲存的是工作階段歷史，不是專案檔案的版本備份，也不是保證跨專案生效的長期記憶。檔案被改壞時，仍要依靠 Git、備份或原始材料恢復。

**相關：** [工作階段 Tree](#session-tree) · [上下文](#上下文) · [工作階段與續寫](/zh-TW/guide/sessions)

## 工作階段 Tree {#session-tree}

**人話解釋：** 工作階段 Tree 是 Pi 在同一份工作階段檔案裡儲存多條對話路線的樹狀結構。回到舊節點繼續提問，會長出新分支，而不是覆蓋原來的路線。

**在 Pi 裡意味著什麼：** `/tree` 用來檢視和切換同一工作階段內的節點；`/fork` 與 `/clone` 則會建立新的工作階段檔案。當前上下文只沿選中的有效路徑構造，不會同時把所有失敗分支都發給模型。離開分支時還可以生成摘要，保留其中值得帶走的資訊。

**相關：** [工作階段](#工作階段) · [上下文](#上下文) · [Pi 工作階段官方說明](https://pi.dev/docs/latest/sessions)

## 壓縮 {#壓縮}

**人話解釋：** 壓縮是在上下文變長時，用摘要替代一部分較早訊息、同時保留近期原始內容的機制，從而騰出繼續工作的空間。

**在 Pi 裡意味著什麼：** Pi 會在接近模型視窗限制時自動壓縮，也可以透過 `/compact` 手動觸發。壓縮改變的是後續傳送給模型的上下文表示，不會撤銷已經寫入磁碟的檔案；摘要也可能遺漏細節。壓縮前先儲存目標、範圍、完成項和下一步，壓縮後再從檔案核對。

**相關：** [上下文 Window](#context-window) · [工作階段](#工作階段) · [上下文與壓縮](/zh-TW/guide/context-and-compaction)

## Prompt Cache {#prompt-cache}

**人話解釋：** Prompt Cache 是模型服務對重複提示字首的複用機制。連續請求前半部分保持一致時，服務商可能不必每次從頭處理全部輸入。

**在 Pi 裡意味著什麼：** 穩定的 System Prompt、工具定義和追加式工作階段有利於複用字首；切換模型、改變工具、改走分支或執行壓縮，都可能改變可複用部分。是否支援、保留多久、怎樣計費由模型服務商和模型決定，Pi 只能展示它收到的用量資訊。

**相關：** [Cache Hit](#cache-hit) · [System Prompt](#system-prompt) · [提示快取入門](/zh-TW/guide/prompt-caching)

## Cache Hit {#cache-hit}

**人話解釋：** Cache Hit 表示當前請求有一部分輸入成功複用了已有快取。它描述“重複計算省下了多少”，不是給回答品質打的分數。

**在 Pi 裡意味著什麼：** 高命中可能降低延遲或輸入成本，但輸出仍可能漏項；低命中也可能只是剛換模型、剛壓縮或快取已過期。不同模型服務商返回的快取欄位並不統一，介面沒有顯示命中資料也不必然是故障。任務是否完成仍應檢查真實產物。

**相關：** [Prompt Cache](#prompt-cache) · [Token](#token) · [為什麼快取命中率比較高？](/zh-TW/reference/faq#why-cache-hit-is-high)

## Tool / Tool Call {#tool-tool-call}

**人話解釋：** Tool 是代理框架提供給模型的外部能力，例如讀取檔案或執行命令；Tool Call 是模型在某一步選擇並呼叫這個能力的動作。

**在 Pi 裡意味著什麼：** Pi 當前內建 `read`、`bash`、`edit`、`write`、`grep`、`find`、`ls` 等工具，不同系統和設定下的啟用情況可能不同，擴充功能也能註冊新工具。工具說明會進入上下文，呼叫結果會送回 Agent Loop。工具越多不一定越好，權限和選擇複雜度也會隨之增加。

**相關：** [Agent Loop](#agent-loop) · [擴充功能](#擴充功能) · [Pi 為什麼保持少量核心工具？](/zh-TW/reference/faq#why-few-tools)

## 技能 {#技能}

**人話解釋：** 技能是按需載入的專項能力包，用說明、指令碼、參考資料和資源教 Agent 怎樣完成一類任務。

**在 Pi 裡意味著什麼：** Pi 啟動時通常只把技能的名稱和描述放入上下文，任務匹配後再讀取完整 `SKILL.md`，這叫漸進式披露。技能適合固化已經跑通的工作流程，但它不是權限隔離層；技能也可能帶指令碼，或引導 Agent 執行有副作用的操作，使用前仍要審查來源。

**相關：** [擴充功能](#擴充功能) · [包](#包) · [技能、擴充功能與包](/zh-TW/guide/skills-extensions-packages)

## 擴充功能 {#擴充功能}

**人話解釋：** 擴充功能是載入到 Pi 程序中的 TypeScript 擴充程式碼，可以新增工具、命令、介面和事件處理，也能改變部分執行行為。

**在 Pi 裡意味著什麼：** 當文字說明不足以實現目標，例如需要攔截危險命令、增加自定義工具或儲存擴充狀態，才適合考慮擴充功能。它以啟動 Pi 的當前使用者權限執行，能夠執行任意程式碼；專案級擴充功能受專案信賴的載入決定影響，但被載入後並不會進入沙箱。

**相關：** [技能](#技能) · [包](#包) · [Pi 擴充功能官方說明](https://pi.dev/docs/latest/extensions)

## 包 {#包}

**人話解釋：** Pi 包是分發容器，可以把擴充功能、技能、提示模板和主題組合起來，透過 npm 或 Git 安裝和共享。

**在 Pi 裡意味著什麼：** 包解決的是“怎樣配送一組資源”，不是新的能力層級，也不是安全容器。安裝一個包後，實際載入的可能是可執行擴充功能，也可能是會影響 Agent 行為的技能。新手應先確認真實需求、檢查來源與包含內容，再一次只啟用一個最接近問題的資源。

<div class="concept-diagram"><img src="/images/diagrams/skill-extension-package.svg" alt="技能負責方法，擴充功能負責執行能力，包負責打包和分發。" loading="lazy"></div>

*圖解：三者不是能力等級，包也不是安全容器。手機閱讀時可左右滑動，或[開啟原圖](/images/diagrams/skill-extension-package.svg)放大檢視。*

**相關：** [技能](#技能) · [擴充功能](#擴充功能) · [外掛程式推薦](/zh-TW/plugins/)

## 子代理 {#子代理}

**人話解釋：** 子代理是主代理（Main Agent）為一個邊界清楚的子任務啟動或委派的輔助 Agent，通常擁有獨立上下文，並把結果交回主代理合併。

**在 Pi 裡意味著什麼：** Pi 核心當前不內建子代理功能；可以用獨立工作階段練習分工，也可以透過擴充功能或第三方包實現自動委派。多個 Agent 會增加模型呼叫、交接和衝突處理成本。只有子任務能夠獨立完成、交付格式清楚並有統一驗收人時，並行才真正有價值。

**相關：** [上下文](#上下文) · [Agent Loop](#agent-loop) · [子代理如何分工](/zh-TW/guide/subagents)

## 模型服務商（模型服務商） {#模型服務商}

**人話解釋：** 實際提供大模型推理介面、認證和計費的服務商，例如 Anthropic、OpenAI、DeepSeek、Google、OpenRouter，或執行在你本機硬體上的 `llama.cpp` 介面。

**在 Pi 裡意味著什麼：** Pi 本體是開源代理框架，不自帶模型也不送額度；必須透過 `/login`、`pi auth login`、環境變數或 `models.json` 接入至少一個模型服務商才能正常對話。不同模型服務商的計費方式、上下文上限、提示快取和速率限制互不相同，遇到認證失敗或 401/429 時要回到對應模型服務商帳戶核對。

**相關：** [Pi](#pi) · [Radius](#radius) · [登入與模型設定](/zh-TW/guide/connect-model) · [Pi 自帶模型嗎？](/zh-TW/reference/faq#does-pi-include-models)

## 專案信賴（專案信賴） {#project-trust}

**人話解釋：** Pi 進入某個專案目錄時，向你確認“是否信賴該專案並允許自動載入其中的專案級設定與擴充”的機制。

**在 Pi 裡意味著什麼：** 同意信賴後，Pi 才會載入當前專案 `.pi/` 目錄下的設定、擴充功能、技能、包與 `.pi/mcp.json`。**專案信賴不是沙箱**：拒絕信賴只決定不載入專案級資源，不會限制 Pi 內建工具的檔案與命令權限，也不預設阻止讀取 `AGENTS.md` / `CLAUDE.md`（需另加 `--no-context-files`）。處理不可信程式碼庫應使用容器或微虛擬機器隔離。

**相關：** [擴充功能](#擴充功能) · [Gondolin](#gondolin) · [專案信賴是不是沙箱？](/zh-TW/reference/faq#is-project-trust-a-sandbox) · [權限、隔離與驗收](/zh-TW/guide/safety)

## MCP（Model 上下文 Protocol） {#mcp}

**人話解釋：** 一套讓 Agent 用統一協議接入外部工具、介面與資料來源的開放標準。

**在 Pi 裡意味著什麼：** Pi 從 `0.99.0` 起內建支援 MCP，可透過 `pi mcp add` / `pi mcp list` / `pi mcp login` 和 `/mcp` 管理 `~/.pi/agent/mcp.json` 與 `.pi/mcp.json`。Pi `1.8.0` 提供 `mcp.schema.json` 校驗並自動協商 MCP `2026-07-28` 無狀態協議；`1.10.0` 起改為非阻塞啟動，慢速伺服器不再拖慢 Pi 開啟。即便支援已相當順手，仍建議先看技能或現有 CLI 能否解決，確需外部結構化介面時再接入。

**相關：** [Codemode](#codemode) · [Tool Lazy Loading](#tool-lazy-loading) · [技能和 MCP 應該怎麼選？](/zh-TW/reference/faq#skill-vs-mcp) · [“你說過不要 MCP！”](/zh-TW/translations/you-said-no-mcp)

## Codemode {#codemode}

**人話解釋：** 讓模型在輕量 JavaScript/WASM 沙箱裡寫一小段指令碼來編排多次工具呼叫，把迴圈、篩選和並行組合留在沙箱內部完成，不把大量中間資料灌進對話上下文。

**在 Pi 裡意味著什麼：** Codemode 執行在 **代理框架側**（QuickJS WASM 沙箱），狀態隨工作階段儲存而非散落在專案目錄中。設定 MCP 後自動載入，也可用 `--tools +codemode` 手動開啟。Pi `1.9.0` 起將 `codemode.inlineBudget` 預設設為 **`0`**，不再預先把大段工具簽名塞入提示詞，指令碼改用 `api()` 按需發現介面；`1.11.0` 還允許在 `models.json` 中為任意模型服務商宣告 `classifier` 與 `image` 型別模型供指令碼呼叫。

**相關：** [MCP](#mcp) · [Tool Lazy Loading](#tool-lazy-loading) · [Pi 為什麼又接納了 MCP](/zh-TW/journey/pi-mcp-codemode) · [Pi 1.5–1.11 更新要點](/zh-TW/releases/pi-1-11)

## Virtual Model（虛擬模型） {#virtual-model}

**人話解釋：** 給一個或多個底層真實模型起一個穩定的邏輯別名，讓個人或團隊在設定、指令碼和工作流裡引用這個名字，而不必把具體型號硬編碼到各處。

**在 Pi 裡意味著什麼：** 個人或團隊可以在設定或 Radius 控制檯中定義虛擬模型別名（例如定義團隊 `"default"` 別名指向當前主推模型，日後升級模型時只改一處對映），還可配合 **Routing（路由）與 Rewrite（上下文裁剪/改寫）規則** 按成本、條件或輸入規則動態分發請求。需要特別注意：**Radius 早期提供的內建 `balanced` 虛擬模型已在 Pi `1.9.1` 中退役**，不要再照搬舊教學裡的 `balanced` 寫法，應直接選定具體模型或使用自己維護的別名。

**相關：** [模型服務商](#模型服務商) · [Radius](#radius) · [Radius 選學專篇](/zh-TW/guide/radius) · [Pi 可以使用哪些模型？](/zh-TW/reference/faq#which-models) · [Pi 1.5–1.11 更新要點](/zh-TW/releases/pi-1-11)

## Tool Lazy Loading（工具延遲載入 / `tool_search`） {#tool-lazy-loading}

**人話解釋：** 不在開場就把幾十上百個工具的完整說明一次性塞進提示詞，而是等任務真正需要時，讓模型透過 `tool_search` 搜尋並按需載入對應工具。

**在 Pi 裡意味著什麼：** 接入多個 MCP 伺服器或大量擴充工具時，全量工具定義會迅速擠佔上下文 Window 並破壞提示快取字首。Pi 允許將工具設定為延遲載入，只向模型暴露輕量搜尋入口 `tool_search`，找到後再載入具體工具，且在 `/resume` 和 `/reload` 後保持已載入狀態。它與 Codemode 的 `api()` 動態發現共同支撐了 Pi“小預設上下文 + 按需擴充”的設計。

**相關：** [Tool / Tool Call](#tool-tool-call) · [MCP](#mcp) · [Codemode](#codemode) · [Pi 為什麼保持少量核心工具？](/zh-TW/reference/faq#why-few-tools)

## Pi Durable {#pi-durable}

**人話解釋：** 面向開發者的持久化 Agent 執行框架，把對話、工具呼叫和任務檢查點持續寫入儲存，程序崩潰或重啟後可以從斷點恢復。

**在 Pi 裡意味著什麼：** Pi Durable（`@earendil-works/pi-durable`）是官方四產品家族中的持久化執行層，支援記憶體、SQLite、JSONL 等後端及 Cloudflare 等雲端持久化部署；Pi `1.11.0` 新增的 **Durable Codemode Parking** 還支援讓等待外部呼叫的 Codemode 指令碼掛起並在恢復後繼續。它面向長期執行的 Agent 應用開發，也是 Pi Roam 的底座，**不替代終端機裡的 Pi CLI**。

**相關：** [Pi](#pi) · [Pi Roam](#pi-roam) · [Agent Runtime](#agent-runtime) · [Pi Durable 入門專篇](/zh-TW/guide/pi-durable)

## Pi Roam {#pi-roam}

**人話解釋：** Earendil 基於 Pi Durable 和實時同步引擎 Chord 構建的開源、Web 優先、支援多人協作的 Agentic OS。

**在 Pi 裡意味著什麼：** Pi Roam 於 2026 年 12 月 21 日開放 Public Alpha，主打瀏覽器存取、多人共同參與同一持久化工作階段、外掛程式自擴充與跨裝置接續，資料留在你掌控的機器上，當前公測版**不自帶宿主機執行時沙箱**。Earendil 官方明確表示 **Pi Roam 不會替代 Pi CLI**；對希望在本地建立可控工作流的初學者，依然應從 Pi CLI 入手。

**相關：** [Pi Durable](#pi-durable) · [Chord](#chord) · [Pi Coding Agent](#pi-coding-agent) · [Pi Roam 選學專篇](/zh-TW/guide/pi-roam) · [Pi CLI 和 Pi Roam 有什麼區別？](/zh-TW/reference/faq#pi-cli-vs-roam) · [Pi Roam 官方譯文](/zh-TW/translations/pi-roam)

## Chord {#chord}

**人話解釋：** Earendil 打造的跨程序分散式物件執行時與實時同步底座（`@earendil-works/chord`），讓多個程序、客戶端與外掛程式在不損壞狀態的前提下共享並實時同步結構化物件。

**在 Pi 裡意味著什麼：** Chord 同時支撐 **Pi Durable** 與 **Pi Roam** 的底層物件模型，核心機制包括：帶版本演進的 **Schema 契約**、事務式 **JSON Delta** 增量同步、持久化 **SQLite 儲存**、基於 **Principals 的細粒度存取控制清單（ACL）**，以及支援線上更新的**外掛程式熱過載**。正因底層有 Chord 託底，Pi Roam 才能允許 Agent 隨時編寫和修改上層外掛程式，同時保持多人併發讀寫的資料一致性與物件級權限邊界。

**相關：** [Pi Roam](#pi-roam) · [Pi Durable](#pi-durable) · [Pi Roam 選學專篇](/zh-TW/guide/pi-roam) · [Pi Roam 官方譯文](/zh-TW/translations/pi-roam)

## Radius {#radius}

**人話解釋：** Earendil 推出的可選付費服務，提供託管推理、會員額度、零手續費 BYOK、工作階段分享以及 Roaming / MCP 擴充能力。

**在 Pi 裡意味著什麼：** 在 `/login` 清單頂部可以看到 Radius 入口，也可在終端機執行 `pi auth login radius` 登入並自動設定 Radius MCP。登入後底部狀態列會顯示 `(sub)`（會員訂閱）或 `(payg)`（按量計費）以提示計費模式；除託管推理外，Radius 支援**零手續費 BYOK（自帶模型服務商 API Key）**，並可在控制檯設定**虛擬模型與 Routing / Rewrite 路由改寫規則**。**Radius 完全可選**：Pi 本體保持 MIT 開源與模型中立，不使用 Radius 同樣可以透過官方 API Key、本地模型或受支援的訂閱方案完整使用 Pi。

**相關：** [模型服務商](#模型服務商) · [Virtual Model](#virtual-model) · [Radius 選學專篇](/zh-TW/guide/radius) · [登入清單頂部的 Radius 是什麼？](/zh-TW/reference/faq#what-is-radius) · [Radius 官方譯文](/zh-TW/translations/radius)

## Gondolin {#gondolin}

**人話解釋：** 基於 Linux 微虛擬機器（microVM）的輕量級沙箱環境，用來把 Agent 的命令執行與檔案存取真正限制在獨立作業系統邊界內。

**在 Pi 裡意味著什麼：** Pi 在 `1.5.0` 移除了早期倉庫自帶的原生 `sandbox/` 示例，官方改推薦結合 **Gondolin** 等真正的系統級沙箱完成隔離。與只管“是否載入專案資源”的專案信賴或同程序權限外掛程式不同，Gondolin 為執行不可信專案、自動化指令碼和無人值守任務提供了作業系統層的硬隔離。

**相關：** [專案信賴](#project-trust) · [專案信賴是不是沙箱？](/zh-TW/reference/faq#is-project-trust-a-sandbox) · [權限、隔離與驗收](/zh-TW/guide/safety) · [Pi 1.5–1.11 更新要點](/zh-TW/releases/pi-1-11)

## 本頁依據與維護邊界

- [Pi 官方網站](https://pi.dev/)
- [Pi 使用說明](https://pi.dev/docs/latest/usage)
- [Pi 工作階段](https://pi.dev/docs/latest/sessions)
- [Pi 壓縮](https://pi.dev/docs/latest/compaction)
- [Pi 技能](https://pi.dev/docs/latest/skills)
- [Pi 擴充功能](https://pi.dev/docs/latest/extensions)
- [Pi 包](https://pi.dev/docs/latest/packages)
- [Pi Security](https://pi.dev/docs/latest/security)
- [Pi 1.5–1.11 更新要點](/zh-TW/releases/pi-1-11)
- [什麼是代理框架？](/zh-TW/translations/what-is-a-harness) · [Radius 官方譯文](/zh-TW/translations/radius) · [Pi Roam 官方譯文](/zh-TW/translations/pi-roam)
- [98 條推文學習目錄](/zh-TW/tweets/)

本頁不維護模型清單、價格或短期外掛程式狀態。正文與版本演進出現新概念時，先判斷它是否會反覆影響理解，再決定是否加入，不為了湊齊 AI 百科而盲目擴張。
