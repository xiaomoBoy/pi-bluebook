---
title: Radius：Pi 原生推理、會員與 MCP 接入指南
description: 理解 Earendil 官方可選服務 Radius 的定位、會員與按量計費、虛擬模型、重寫與路由規則、Radius MCP、BYOK、組織預算及零鎖定退出路徑。
prev:
  text: 3. 登入與模型設定
  link: /zh-TW/guide/connect-model
next:
  text: 選學 · Pi Durable 持久化框架
  link: /zh-TW/guide/pi-durable
---

<span class="library-status">選學專篇 · RADIUS</span>

# Radius：Pi 原生推理、會員與 MCP 接入指南

在 Pi `1.11.0` 中輸入 `/login`，選單最上方會出現帶 `✦` 標記的 `Radius`，選中後第一項就是 `Sign in with Radius`。很多初學者看到這裡會先停下來問一句：用 Pi 必須註冊 Radius 嗎？

**不需要。** Pi CLI 本體是 MIT 協議開源、模型中立的本地代理框架（Agent Harness）；Radius 是 Pi 開發公司 Earendil 提供的**可選付費商業服務**，用來承接需要持續運維成本的延伸能力——包括多模型推理閘道器、產物託管、團隊預算管控，以及為 Pi Roam 提供遠端連通。

**哪些人可以直接跳過本頁：**

- 你已經擁有可用的官方按量 API Key，或已持有 Pi 支援的 [10 類主流訂閱](/zh-TW/guide/connect-model)之一；
- 你以個人本地終端機開發為主，暫時不需要服務端統一路由、請求裁剪或團隊預算治理。

滿足以上兩點，直接回到[從練習目錄開始](/zh-TW/guide/ready-to-work)繼續主線課程即可；日後需要評估多模型閘道器或團隊接入時再回來查閱。

::: info 編輯中立與核驗範圍 · 2026-12-23（Pi `1.11.0`）
- **獨立與零利益關係**：Radius 是 Earendil（PBC）的可選付費產品，不是學習或使用 Pi 的必要條件。藍皮書與 Earendil / Radius 沒有任何贊助、返傭、推薦分成或商業合作；本頁全部外部連結直連官方頁面（[docs.earendil.com/radius/latest](https://docs.earendil.com/radius/latest) 與 [radius.earendil.com](https://radius.earendil.com/)）。
- **透明核驗分界**：CLI 行為與本地命令（`pi auth login/logout/check`、`pi mcp list`、頁尾 `(sub)` / `(payg)` 狀態列標識邏輯）均在 `Pi 1.11.0` 環境核驗；付費會員檔位、控制檯規則、計費條款與 Radius MCP 付費工具則整理自 `2026-12-23` 時的官方 Radius 文件。藍皮書未購買付費會員，也不做商業價效比橫評。
:::

## 四條模型接入路線對比

判斷要不要引入 Radius，最穩妥的方法是把它放回 Pi 的四條接入路線裡一起比較：

| 路線 | 憑據與計費方式 | 適合誰 | 引入便利與需要留意的邊界 |
| --- | --- | --- | --- |
| 自有官方 API Key | 各廠商按量計費（DeepSeek、Anthropic、OpenAI、Google 等） | 想按實際用量結算、直連上游廠商、減少中間層的個人與團隊 | 鏈路最短、合規責任清晰；多廠商切換與預算上限需自行在各後台分別管理 |
| 10 類受支援訂閱 | 訂閱使用者帳戶授權或方案專用 Key（見[登入與模型設定](/zh-TW/guide/connect-model)） | 已購買對應程式設計或 AI 方案、想複用既有額度的讀者 | 上手省事；需逐項核對額度上限、超額規則以及資料留存條款 |
| Radius（會員 / PAYG / BYOK） | Earendil 個人會員、組織按量預充值，或自帶廠商 Key（BYOK） | 希望統一呼叫多類模型、需要團隊虛擬模型、請求裁剪、預算限額或託管 MCP 的使用者 | 帶來統一閘道器、路由/重寫與組織治理；**代價**是在 Pi 與底層模型之間多了一層託管閘道器與 OpenRouter 基礎設施，企業需先稽核隱私與留存條款，且贈送額度比例可能隨條款調整 |
| 本地模型（`llama.cpp`） | 自有硬體推理，無雲端按 Token 計費 | 強調離線執行、完全不出本機或實驗開源權重的場景 | 資料完全留在本地；受限於視訊記憶體與算力，複雜程式設計任務的模型品質與速度取決於硬體 |

選型沒有標準答案：只需要一把直連 API Key 時，增加一層商業閘道器只會平添外部依賴；需要跨模型統一治理、請求脫敏裁剪或團隊預算剎車的場景，Radius 才值得評估。

## 核心能力速覽

Radius 當前以推理層為起點，把部分團隊與長鏈路能力延伸到 Pi 之外的託管控制面。下面只講清關鍵機制與邊界，不展開完整 API 開發教學。

### 1. Radius Inference 與 5 類模型目錄

Radius Inference 與 **OpenRouter** 合作構建，面向 Pi 原生介面協議（`pi-messages`、`pi-decision`、`pi-image`），目錄涵蓋 5 類模型：

1. **專有語言模型**：由 Earendil 篩選的主流前沿閉源對話與程式設計模型。
2. **開源權重模型**：付費呼叫路徑預設啟用 **ZDR（零資料留存）**。
3. **免費模型 `recursive/flint`**：面向低門檻體驗的免費語言模型。**重要邊界：`recursive/flint` 的對話資料會用於模型訓練且非 ZDR**，不要向它傳送保密原始碼、客戶資料或私有憑據。
4. **決策模型**：如 `jev`、`clef`、`gpt-6-luna-decisions` 等輕量分類/判定模型，在 Pi 中透過 Codemode 的 `models.classify()` 呼叫。
5. **影象模型**：在 Pi 中透過 Codemode 的 `models.generateImages()` 呼叫。

在 `Pi 1.11.0` 中，當你使用 Radius 且既未恢復舊工作階段、也未在本地儲存固定預設模型時，Pi 會查詢 Radius 為當前帳戶推薦的預設模型；如果離線或查詢不可用，則回退到 `deepseek-v4.1-flash`。

### 2. BYOK（自帶金鑰）

持有有效個人會員或組織 PAYG 帳戶的使用者，可以在 Radius 控制檯的 **模型服務商（Provider）** 頁面接入自己原有的 Anthropic、OpenAI、Google 或相容廠商 API Key。

- **費用邊界**：Radius 對 BYOK 轉發**零收費**，實際推理帳單仍直接由你的底層模型廠商結算。
- **保留能力**：即便走自有 Key，你依然可以在這一層繼續使用 Radius 的虛擬模型、Rewrite/Routing Rules 與 Insights 用量分析。

### 3. 虛擬模型、Rewrite Rules 與 Routing Rules

::: warning 重要遷移說明：`balanced` 已於 Pi `1.9.1` 退役
早期資料中常見的內建虛擬模型 `balanced` 已於 **`Pi 1.9.1`（2026-12-10）** 正式退役，請勿再在設定或指令碼中引用它。現在應由個人或組織在 Radius 後台自行建立自定義虛擬模型（例如團隊共用的 `default`），隨時調整背後的真實模型而不必讓每位成員修改本機設定。

同時要區分兩類虛擬模型：**Radius 虛擬模型**在服務端解析並可在組織內共享；而 Pi 本地擴充透過 `pi.registerVirtualModel()` 註冊的是客戶端虛擬模型，僅在當前本機擴充環境生效。
:::

發往 Radius 虛擬模型的每次請求都會順序經過 **5 步流水線**：

1. **權限校驗**：核對當前成員或服務帳戶的存取權限、組織隱私策略與預算狀態。
2. **`Maximum thinking level` 封頂**：若策略設定了最高思考檔位，超出的檔位會被自動壓回上限。
3. **Rewrite Rules（上下文裁剪與脫敏）**：在內容送往底層模型前先做清洗。Radius 內建 **3 條針對 `bash` 輸出的壓縮規則**——`compact_git_diff`、`compact_git_status`、`compact_grep`，用來裁掉冗長的無用輸出；如果某條命令必須保留完整原文，可在命令前加 `RADIUS_NO_PROCESS=1` 臨時跳過。也支援編寫自定義 JS 沙箱規則進行欄位脫敏或裁剪。該階段採用 **fail-closed（失敗關閉，返回 HTTP 503）** 設計：規則異常時寧可中止請求，也絕不靜默繞過把未脫敏內容發給模型。
4. **Routing Rules（路由決策）**：決定請求落到哪個物理模型，支援 `Static`（靜態對映）、`Decision` / `classify_route`（呼叫輕量決策模型按任務特徵分流）以及自定義 JS 沙箱規則。
5. **物理模型執行**：將處理後的請求轉發給目標底層模型或對應的 BYOK 廠商憑據。

### 4. Radius MCP（`https://radius.pi.dev/mcp`）

執行 `pi auth login radius` 完成認證時，Pi 會自動把 Radius 託管 MCP 伺服器（`https://radius.pi.dev/mcp`）寫入本機的 `~/.pi/agent/mcp.json`。它把四類能力帶入工作階段：

- **Parallel 網頁搜尋**：預設關閉，需由組織管理員在後台開啟。其中 **Fast** 檔對有效會員免費，但**不滿足 ZDR**；**Fast ZDR** 與 **Advanced ZDR** 按次計費並滿足零資料留存，涉及敏感查詢前務必分清檔位。
- **Artifacts（產物託管）**：託管 HTML、Markdown、Mermaid 圖表、CSV、asciinema 錄屏以及匯出的 Pi 工作階段頁面；可見性分為 `Private`、`Org`、`Public` 三級，預設保留 **90 天**、最長可設為 **365 天**。
- **Insights（用量洞察）**：每小時重新整理一次的成本、Token 與模型使用分佈統計。
- **組織控制面**：允許有相應權限的成員直接透過工具查詢或管理部分組織設定。

### 5. 工作階段分享（`/share`）與 Radius Roaming

- **工作階段分享目標**：Pi 的 `/share` 命令受設定項 `sessionShareDestination` 控制，可選 `auto`、`gist` 或 `radius`，決定將只讀工作階段發往 GitHub Gist 還是 Radius 託管。**切勿分享任何包含 API Key、內部令牌、隱私資訊或敏感本地路徑的工作階段。**
- **Radius Roaming**：為多人協作環境 [Pi Roam](/zh-TW/guide/pi-roam) 提供免公網入站埠的遠端存取與工作階段分享通道（Public Alpha 階段免費）。關於架構邊界與安全限制，請直接閱讀[選學 · Pi Roam](/zh-TW/guide/pi-roam)。

## 執行架構：本地執行與可選 Radius 層

理解下面這張圖，就能看清為什麼“用不用 Radius”不會改變 Pi 的本質：你的專案檔案、終端機命令執行和本地工作階段（Session）始終留在你控制的裝置上；Radius 只是外接的推理閘道器、託管 MCP 與遠端連通層，隨時可以拔掉或替換成其他模型服務商。

<div class="concept-diagram"><img src="/images/diagrams/pi-roam-radius-architecture.svg" alt="Pi Roam 與 Radius 執行拓撲：本地資料與執行保留在自有裝置，Radius 作為可選可替換的推理、MCP 與遠端連通層" loading="lazy"></div>

*圖解：程式碼、工具執行與本地工作階段留在自有裝置，Radius 作為可選可替換的推理、MCP 與遠端連通層。手機閱讀時可左右滑動，或[開啟原圖](/images/diagrams/pi-roam-radius-architecture.svg)放大檢視。*

## 計費機制、狀態列可見性與隱私邊界

以下計費檔位、手續費與贈送機制核驗於 **`2026-12-23`**，**僅用於理解計費結構，不構成固定長期價格承諾**；任何付款或充值操作前，請先直接核對 [radius.earendil.com](https://radius.earendil.com/) 當期頁面條款。

### 個人會員（Memberships）與組織按量付費（PAYG）

| 維度 | 個人會員（Memberships） | 組織按量付費（PAYG） |
| --- | --- | --- |
| 歸屬與共享 | 嚴格個人專屬，不可跨成員共享，也不支援綁定 Service Account | 歸屬組織，團隊成員與後台服務帳戶可共用預付餘額 |
| 結算與手續費 | 按月訂閱，無額外支付手續費；當月未用完額度**按月重置、不結轉** | 模型按底層原價計費（零加價）；透過 Stripe 充值收取 **4.5% + $0.30** 手續費 |
| 檔位與贈送參考（`2026-12-23`） | 4 檔示例：Light $15 / Pro $35 / Heavy $95 / Max $195；當前每 $5 贈 $1 免費額度（條款與比例可能調整） | 每消耗 $1,000 已購 PAYG 額度獲贈 $100 免費額度（贈送額度有效期 1 年，以官方當期條款為準） |
| 預算管控與自動化 | 不受組織 Budget 限制；面向個人日常互動使用 | 支援按全組織或分組設定 **5 小時 / 日 / 周 / 月 Budgets**，並支援 **Service Accounts** |

**Service Accounts（服務帳戶）** 專門用於自動化流水線或基於 Pi Durable 長期執行的後台 Agent：它沒有網頁控制檯登入權限，擁有獨立的 API Key 與成本核算，且不會因為某位同事離職而失效；配合組織按小時/按日 Budget，可在指令碼迴圈失控前自動剎車。

### `Pi 1.11.0` 的費用可見性護欄

- **實時計費池標識**：Pi 會讀取響應頭 `x-radius-credit-pool`，在底部狀態列的預估費用旁實時顯示 **`(sub)`**（當前消耗個人會員額度）或 **`(payg)`**（當前消耗組織按量餘額）。
- **切入 PAYG 即時告警**：同一模型在對話中途若因會員額度耗盡切入 PAYG 計費池，Pi 會在切換瞬間立即彈出告警，不等本輪流式輸出結束。
- **手動固定模型習慣**：開啟 `/model` 選中目標模型後按 **`Ctrl+S`** 儲存為本地預設模型，可以避免後續啟動因推薦預設模型變化而產生預期之外的費率波動。

### 隱私、模型訓練與 ZDR 邊界

- **平台不訓練宣告**：Radius 官方宣告自身**絕不使用使用者對話內容訓練模型**。
- **逐模型核查與一鍵 ZDR 過濾**：Radius 的 **Model Catalog** 對每個底層模型逐一標明是否用於訓練及是否支援 ZDR。組織管理員可在控制檯的 **Privacy** 頁面一鍵開啟限制，僅允許呼叫 ZDR 模型——開啟後也會同步攔截非 ZDR 路徑（包括免費模型 `recursive/flint`）。

## 實作路徑：只讀檢查 → 可選接入 → 隨時退出回退

下面嚴格區分執行位置：帶 `pi` 字首的命令輸入在**普通終端機**；斜槓開頭的 `/login`、`/model`、`/mcp`、`/logout` 輸入在 **Pi 底部編輯區**。

### 1. 不註冊、不付費先做只讀檢查（普通終端機）

在決定是否註冊之前，先檢查本機當前狀態；這兩條命令只讀不寫，不會發起付費呼叫：

```bash
pi auth check --provider radius
pi mcp list
```

未接入 Radius 時，`pi auth check --provider radius` 會輸出 `not_ready`（退出碼為 `1`）；`pi mcp list` 用來核對當前是否登記了 `radius` MCP 伺服器。

### 2. 可選接入（僅當你決定試用時執行）

根據環境任選一種入口即可，不要在命令行歷史、專案檔案或截圖中暴露任何真實金鑰：

- **普通終端機登入**（推薦，自動完成 OAuth 並把 `https://radius.pi.dev/mcp` 寫入 `~/.pi/agent/mcp.json`；SSH 或無桌面瀏覽器環境加 `--no-browser`）：

```bash
pi auth login radius
```

- **Pi 互動內登入**：在 Pi 底部編輯區輸入 `/login`，選擇頂部的 `✦ Radius` → `Sign in with Radius`。
- **自動化 / 服務帳戶**：透過環境變數 `RADIUS_API_KEY` 注入憑據。

### 3. 核對模型、計費標識與一次無工具連通測試（Pi 編輯區）

登入返回 Pi 後，按順序完成三項確認：

1. 輸入 `/model` 選擇明確模型，必要時按 `Ctrl+S` 儲存為預設，並檢查底部狀態列已出現模型名與 `(sub)` 或 `(payg)` 標識。
2. 輸入 `/mcp` 核對 `radius` 服務連接狀態及當前開放的工具清單。
3. 提交一句無工具連通測試，確認沒有額外檔案或命令操作：

```text
只回復“Radius 已連接”。不要讀取、建立、修改檔案，也不要執行命令。
```

### 4. 隨時退出與零鎖定回退

離開 Radius 不需要解除安裝 Pi，也不會影響本機已儲存的任何歷史工作階段（完整生命週期管理見[安裝以後：更新、退出登入與解除安裝](/zh-TW/guide/lifecycle-management)）。

先在**普通終端機**登出憑據並複核狀態（也可先在 Pi 內輸入 `/logout` 選擇 Radius）：

```bash
pi auth logout radius
pi auth check --provider radius
```

確認第二條命令重新返回 `not_ready`。接著處理自動寫入的 Radius MCP：

- **單次啟動臨時關閉所有 MCP**：執行 `pi --no-mcp`。
- **徹底移除 Radius MCP 條目**：開啟 `~/.pi/agent/mcp.json`，刪除 `radius` 對應設定並儲存，再執行 `pi mcp list` 確認清單中不再包含它。

隨後使用 `/login` 或 `pi auth login <provider>` 切回自有官方 API Key、受支援訂閱或本地 `llama.cpp`，原有專案目錄與歷史工作階段即可繼續使用。

## 本篇雙軌驗收

### 軌道 A · 零付費決策與狀態識別驗收（不註冊 Radius 也可完成）

- [ ] 我能清楚區分 Pi CLI（MIT 開源本體）與 Radius（Earendil 可選付費延伸服務），知道不註冊也能完成整本藍皮書。
- [ ] 我能對照四條路線說明自己的選型依據，並記住了 `recursive/flint` 與 Parallel Fast 非 ZDR、以及 `balanced` 已在 `Pi 1.9.1` 退役。
- [ ] 我已在普通終端機執行 `pi auth check --provider radius`，能讀懂 `not_ready` 輸出，也知道狀態列 `(sub)` 與 `(payg)` 的含義。

### 軌道 B · 可選實作與零鎖定退出驗收（面向實際試用者）

- [ ] 我已對照官網當期條款核驗費用，登入並在 `/model` 固定了目標模型，確認了底部狀態列的 `(sub)` / `(payg)` 標識。
- [ ] 我已用 `/mcp` 核對 Radius MCP 狀態，並完成了一次無工具連通測試。
- [ ] 我已確認或演練了零鎖定回退：`pi auth logout radius` 後複查回到 `not_ready`，並知道如何透過 `--no-mcp` 或編輯 `~/.pi/agent/mcp.json` 移除 Radius MCP 並切回其他模型服務商。

## 來源與下一步

- **回到主線**：[3. 登入與模型設定](/zh-TW/guide/connect-model) · [4. 從練習目錄開始](/zh-TW/guide/ready-to-work) · [安裝以後：更新、退出登入與解除安裝](/zh-TW/guide/lifecycle-management)
- **關聯選學與文件**：[選學 · Pi Roam](/zh-TW/guide/pi-roam) · [官方授權譯文：Radius](/zh-TW/translations/radius) · [Pi 1.5–1.11 更新要點](/zh-TW/releases/pi-1-11) · [FAQ：登入清單頂部的 Radius 是什麼？](/zh-TW/reference/faq#what-is-radius)
- **Earendil 官方頁面**：[Radius 官方文件（docs.earendil.com/radius/latest）](https://docs.earendil.com/radius/latest) · [Radius 官網與當期價格（radius.earendil.com）](https://radius.earendil.com/)
