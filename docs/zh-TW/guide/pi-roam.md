---
title: Pi Roam：從終端機走向多人協作的 Agent OS（Public Alpha）
description: 理解開源多人協作 Agent 平台 Pi Roam 的定位、Chord 與 Pi Durable 架構、環境門檻、無沙箱安全紅線、本地安裝與停機驗證，以及 Radius Roaming 與自建代理邊界。
prev:
  text: 選學 · Pi Durable 持久化框架
  link: /zh-TW/guide/pi-durable
next:
  text: 14. 權限、隔離與驗收
  link: /zh-TW/guide/safety
---

<span class="library-status">選學專篇 · PI ROAM（PUBLIC ALPHA）</span>

# Pi Roam：從終端機走向多人協作的 Agent OS（Public Alpha）

你在終端機裡用 Pi CLI 改完一個模組，現在想把這段 Agent 工作階段直接發條連結，拉同事進來一起追查問題；或者合上電腦出門後，想在手機瀏覽器裡接續剛才的任務；甚至想讓 Agent 不只輸出程式碼，而是順手在頁面裡建一個看板或 3D 預覽工具，供大家實時操作。

2026 年 12 月 21 日，Earendil 開源釋出了 **Pi Roam（Public Alpha）**——一個執行在你自有硬體上、以 Web 為載體、原生支援多人協作與外掛程式自構建的 Agent 作業系統。**Pi Roam 並不替代 Pi CLI**，二者共享極簡與可塑的底層理念，但在形態、門檻和安全邊界上完全不同。讀完本篇，你不需要立刻安裝就能建立清晰認知；若要在隔離環境中嚐鮮，也能走通“本地啟動 → 只讀驗證 → 徹底停機”的最小閉環。

::: warning 公開 Alpha 狀態、執行門檻與核驗範圍（2026-12-23）
- **版本定位**：Pi Roam 於 **2026-12-21** 釋出 Public Alpha，仍在快速演進；**官方明確說明它不替代 Pi CLI**，且目前尚無成熟的終端機介面（TUI）。
- **獨立執行門檻**：透過 npm 或原始碼方式執行要求 **`Node.js >=26.15.1`**（高於 Pi CLI 的 `22.19.0`；官方 `install.sh` 指令碼會自帶固定版 Node）；存取它的瀏覽器必須支援 **Navigation API**（**Chrome 102+ / Safari 26.2+ / Firefox 147+**）。
- **平台現狀**：macOS 桌面端（`Pi Roam.app`）僅支援 **macOS 26.2+ & Apple Silicon**；Windows 伺服器處於實驗階段（`install.ps1` 僅支援首次安裝、暫無升級與解除安裝、不支援 SSH 主機、Vault 金鑰以明文靠使用者目錄 ACL 保護；Windows 桌面端仍在開發中）；Linux / iOS / Android 目前透過瀏覽器或 PWA 使用。
- **核驗透明宣告**：本篇依據 2026-12-21 官方釋出文章及 `earendil-works/pi` 倉庫 `apps/roam` 原始碼與文件（核驗於 **2026-12-23**）整理，用於建立架構認知、安全邊界與最小本地路徑，**未標為藍皮書實機壓測案例**；動手前請以 [`pi.dev/roam`](https://pi.dev/roam) 當日說明為準。
:::

::: danger 安全紅線：尚無執行沙箱，多人共享會放大本地 Shell 風險
- **無內建沙箱**：Pi Roam 當前**沒有內建執行沙箱**，Agent 在工作機器上擁有與當前系統使用者完全相同的 Shell 與檔案權限（與 Pi CLI 相同的 yolo 模式）。
- **最容易誤解的邊界**：Roam 的 Roles/Ticks（`Viewer` / `Participant` / `Editor` / `Admin`）**只控制 Roam 內部的 Things 物件權限，不能限制 Agent 在宿主機 Shell 裡執行什麼命令**。
- **共享即放大暴露面**：多人分享連結（含“無需使用者帳戶直接加入”）意味著協作者的提示詞，或共同開啟的不可信倉庫，都可能觸發宿主機 Shell 執行。**Alpha 階段只應在獨立測試機、虛擬機器、容器或隔離低權限帳戶中試用**，遠離存有 SSH 私鑰、`~/.pi/agent/auth.json` 與生產資料的主力機。
- **關掉瀏覽器標籤頁 ≠ 停止服務**：關閉網頁後，`pi-roam` 後台程序仍在宿主機繼續執行。試完務必回到終端機，用 `pi-roam stop` 與 `pi-roam status` 確認服務徹底停止。
:::

## 四條路線怎麼選：Pi CLI、VPS/tmux、Pi Durable 與 Pi Roam

在 Pi 產品家族中，底層模型通訊庫是 **Pi AI**，向上生長出兩條持久與互動路線。先對照下面四類方案，判斷自己此刻是否真的需要 Pi Roam：

| 路線 | 互動介面 | 多人協作 | 崩潰恢復 | 外掛程式自擴充 | 隔離現狀 | 適合誰 |
| --- | --- | --- | --- | --- | --- | --- |
| **Pi CLI（本地終端機）** | 原生終端機 TUI | 單人本機 | 手動續聊 + `progress.md` | 擴充功能（Extension） / 技能（Skill） / Prompt | 無內建沙箱，需自配容器或 Gondolin | 日常本地寫程式碼、改文件的絕大多數學習者 |
| **Pi CLI + VPS / tmux** | 遠端 SSH 終端機 | 僅靠共享終端機，體驗簡陋 | 斷線可重連；程序崩潰不自動續跑 | 同 Pi CLI | 靠遠端主機 / 容器 / 專用帳戶 | 需要連續跑數小時長任務的單人工作流 |
| **[Pi Durable](/zh-TW/guide/pi-durable)（開發框架）** | 無預設 UI（程式碼庫） | 需開發者自行組合 | 任務檢查點自動恢復 + Durable Codemode 掛起恢復 | 程式碼層熱替換擴充 | 無內建沙箱，執行環境由應用定義 | 構建長期線上 Bot 或自有 Agent 產品的開發者 |
| **Pi Roam（多人 Web Agent OS）** | Web 瀏覽器 / PWA / 輕量桌面殼 | 原生多人實時同步、連結直達 | 內建 Pi Durable，自動續跑並保持快取親和 | 全外掛程式化，Agent 可現場編寫並熱上線外掛程式 | **Alpha 尚無沙箱**；角色不限制宿主機 Shell | 想在隔離環境探索多人協作、跨端存取與自建 Agent 應用的進階使用者 |

如果你仍在主線 14 課中打磨個人終端機工作流，繼續用 Pi CLI 和檢查點方法就是最穩的選擇；只有當你確實需要跨裝置 Web 互動、多人同屏協作或自建工具介面時，再評估 Pi Roam。

## 核心架構：四個部件撐起“本地可控、可自建”的底座

和 [Pi Durable 專篇](/zh-TW/guide/pi-durable) 一樣，理解 Pi Roam 不需要啃完整套原始碼，抓住四個核心部件就能看清它的能力與邊界。

<strong>1. Pi Durable（持久執行引擎）</strong>：負責工作階段持久化與崩潰續跑。任務在推進時儲存檢查點，支援 Durable Codemode 在等待長操作時掛起與恢復，並儘量保持跨重啟的 Prompt Cache 親和性，減少程序重啟後反覆重傳長上下文的開銷。

<strong>2. Chord（`@earendil-works/chord`，分散式物件執行時）</strong>：連接 Roam 的主 Server 程序、每個工作階段獨立的 Worker 程序，以及瀏覽器端的 `/chord` WebSocket 連接。它透過版本化 Schema 契約、事務增量（JSON Delta）、SQLite 持久化儲存、Principals 身份標識與外掛程式熱過載機制，保證多人同時檢視和操作同一工作階段時，底層狀態不損壞、物件變更實時同步。

<strong>3. Things & Places 與全外掛程式化自構建</strong>：工作空間按 `Global → Project → Session` 形成三層繼承結構（Places 承載各類 Things 物件），並由 Roles/Ticks 管理物件級存取。Roam 的核心刻意保持極小，官方預設打包了 **43 個內建外掛程式**——連開箱即用的 `coding` 程式設計應用本身、`markdown-documents`、`canvas`、執行在沙箱 iframe 裡的 `html-widgets`、由 `pi-env` 保活的 `terminals` 以及 `vcs`/`git` 都是外掛程式。

<strong>4. 開放 Web 協議 + 可選聯網層</strong>：桌面端只是同一套網頁的輕量封裝；每個專案、工作階段和物件都有獨立 URL，可直接發給協作者開啟，不經過應用商店抽成或封鎖。最關鍵的是主權邊界——**對話資料、憑據與實際執行始終留在你掌控的硬體上**，遠端連通與推理服務（如 Radius）屬於可選、可替換的外部擴充層。

### 認清最關鍵的兩條工程邊界

**邊界一：Roles/Ticks 管的是 Roam 物件，不是宿主機 Shell。**

| 控制層 | 管得住什麼 | 管不住什麼 |
| --- | --- | --- |
| **Roles/Ticks**（`Viewer` / `Participant` / `Editor` / `Admin`） | 成員對 `Global → Project → Session` 內 Things 物件的檢視、發言、編輯與管理權 | **無法限制 Agent 在工作機器 Shell 裡執行任意命令或讀寫宿主檔案** |
| **作業系統隔離**（容器 / 虛擬機器 / 獨立測試機 / 低權限帳戶） | 宿主機檔案、SSH 金鑰、主力 `~/.pi/agent/auth.json` 與生產網路存取面 | 不替代 Roam 內部的多人物件權限分配，需要與 Roles/Ticks 配合使用 |

**邊界二：自建外掛程式應走“生成 → 檢查與測試 → 熱應用”閉環，而不是直接盲信。**

Agent 在 Roam 中擴充功能時，走的是可核驗的工程迴路，整個過程無需重啟伺服器：

```text
pi-roam plugin new（建立外掛程式腳手架）
  → 編寫外掛程式碼與測試
  → pi-roam plugin check / 執行測試（靜態與行為校驗）
  → pi-roam apply（校驗並熱上線，不停機生效）
```

### 執行拓撲與介面示例

<div class="concept-diagram"><img src="/images/diagrams/pi-roam-radius-architecture.svg" alt="Pi Roam 與 Radius 執行拓撲：本地資料與執行保留在自有裝置，Radius 作為可選可替換的推理、MCP 與遠端連通層" loading="lazy"></div>

*圖解：手機閱讀時可左右滑動圖片，或[開啟原圖](/images/diagrams/pi-roam-radius-architecture.svg)放大檢視。*

![Pi Roam 官方介面示例：Agent 自建的 3D 列印切片預覽外掛程式](/images/translations/pi-roam/pi-roam-demo.webp)

*圖源：Earendil 官方文章《[Pi 開始漫遊](/zh-TW/translations/pi-roam)》（經授權使用）。右側的 3D 模型預覽與尺寸調節滑塊，正是 Agent 在工作階段中現場構建出來的外掛程式介面。*

## 真實資料與設定目錄：切勿與 Pi CLI 混淆

排查設定、做備份或徹底清理時，不要把 Pi Roam 的目錄與 Pi CLI 的 `~/.pi/agent/` 混為一談。在已安裝環境中，先用 `pi-roam paths` 檢視當前例項的真實落盤路徑：

| 類別 | 路徑規則 | 說明 |
| --- | --- | --- |
| 例項設定目錄 | `~/.config/pi/server/<name>` | 服務設定、綁定引數與存取憑據後設資料 |
| 共享外掛程式目錄 | `~/.config/pi/plugins/` | 跨例項複用的自定義或已安裝外掛程式 |
| 例項資料目錄（macOS） | `~/Library/Application Support/Pi/pis/<name>` | SQLite 物件庫、工作階段與執行狀態 |
| 例項資料目錄（Linux） | `~/.local/share/pi/pis/<name>` | 遵循 XDG 規範的持久化資料目錄 |

**權限過寬拒啟保護**：Pi Roam 在啟動時會檢查敏感設定與金鑰目錄的權限；如果目錄或檔案對同組或其他系統使用者可讀（權限過寬），服務會**直接拒絕啟動**。遇到這類報錯不要盲目放寬權限（如 `chmod 777`），而應收緊到僅當前使用者可讀寫（常見 Unix 做法為目錄 `700`、金鑰檔案 `600`）。

## 動手前先過「環境與安全四重門」與最小本地路徑

如果你只打算建立概念認知，可以直接跳到[遠端存取兩條路](#remote-access)。只有當你決定在**隔離環境**裡親自驗證時，再按下面四重門逐項放行：

1. **宿主機隔離門**：確認當前處於獨立測試機、虛擬機器、容器或隔離低權限帳戶，不含主力 SSH 私鑰、`~/.pi/agent/auth.json` 和生產資料。
2. **執行時門檻門**：若走 npm/原始碼路線，先核對 `node --version` 達到 **`>=26.15.1`**；若走官方 `install.sh` 一鍵指令碼，則使用其自帶的固定版 Node。
3. **系統與瀏覽器門**：確認瀏覽器為 **Chrome 102+ / Safari 26.2+ / Firefox 147+**（支援 Navigation API）；macOS 桌面端確認滿足 **macOS 26.2+ & Apple Silicon**。
4. **先本地、不對外門**：首次執行只監聽預設 `127.0.0.1:8799`，先不開反向代理，也不生成外部分享連結。

### 官方安裝入口（按環境選一種）

- **macOS 桌面端（Apple Silicon，macOS 26.2+）**：前往 [`pi.dev/roam/download?platform=mac`](https://pi.dev/roam/download?platform=mac) 下載 `Pi Roam.app`。
- **macOS / Linux 一鍵安裝指令碼**（自帶固定版 Node）：

```bash
curl -fsSL https://pi.dev/roam/install.sh | sh
```

::: tip 獨立安裝包已知限制（`ERNDL-1375`）
`install.sh` 提供的獨立安裝包自帶固定版 Node，但**未內建 `npm`**。若後續需要載入 `npm:` 來源的外掛程式，請確保系統 `PATH` 中已存在可用的 `npm`。
:::

- **Windows 實驗指令碼**（僅支援首次安裝、暫無升級/解除安裝、不支援 SSH 主機、Vault 金鑰以明文靠使用者目錄 ACL 保護；Windows 桌面端開發中）：

```powershell
powershell -c "irm https://pi.dev/roam/install.ps1 | iex"
```

- **本機已有 `Node >=26.15.1` 的 npm 方式**：也可以直接安裝 `@earendil-works/pi-roam` 包執行。

### 高頻命令速查

| 命令 | 作用 |
| --- | --- |
| `pi-roam` | 啟動本地服務（預設 `127.0.0.1:8799`）並列印本地 owner 一次性連結 |
| `pi-roam status` / `pi-roam stop` / `pi-roam restart` | 檢視後台服務狀態、停止後台程序、重啟服務 |
| `pi-roam apply` | 校驗並熱生效設定或新外掛程式，無需重啟伺服器 |
| `pi-roam paths` / `pi-roam config check` | 列印真實路徑 / 檢查設定檔案合法性 |
| `pi-roam plugin list\|on\|off\|new\|check` | 列出、啟停、建立腳手架與檢查外掛程式 |
| `pi-roam login --link` / `pi-roam login --radius` | 生成本地登入連結 / 綁定 Radius 使用者帳戶啟用漫遊 |
| `pi-roam logout` / `pi-roam restore` | 登出遠端認證 / 從備份恢復例項資料 |

### 四步最小本地體驗閉環（不對外分享）

以下命令均在**隔離環境的普通終端機**執行：

1. **準備獨立空目錄並自檢路徑**：新增一個只放測試文字檔案的練習目錄，執行 `pi-roam paths` 和 `pi-roam config check`，確認設定與資料位置清晰且無報錯。
2. **本地啟動並開啟 `127.0.0.1:8799`**：執行 `pi-roam`。確認輸出只綁定在 `127.0.0.1:8799`，複製終端機列印的本地 owner 一次性連結到受支援瀏覽器開啟，完成模型憑據設定。
3. **做一次只讀互動並驗證重新整理恢復**：在練習目錄中新增工作階段，只讓 Agent 讀取測試文字並給出結構化摘要（不執行寫操作或外部指令碼）。重新整理瀏覽器頁面，觀察歷史記錄、專案 URL 與物件狀態是否完整保留。
4. **停機並用命令驗證程序徹底退出**：關閉瀏覽器標籤頁後回到終端機執行：

```bash
pi-roam stop
pi-roam status
```

不要憑“網頁打不開了”做猜測，必須看到 `pi-roam status` 明確回報服務已停止，才算收尾完成。

::: details 選做：不傳送訊息，驗證社群外掛程式是否生效

終端機顯示外掛程式已載入，瀏覽器裡的快捷鍵也能用嗎？用社群外掛程式 [Conversation Toolkit](https://github.com/jerrywu001/pi-roam-plugins/tree/main/packages/conversation-nav) 暫存並取回一段草稿，就能驗證這一點。

本例只在上述隔離環境中操作，要求 Pi 服務端能呼叫 npm。若已停機，先按第 2 步重啟服務。閱讀[官方外掛程式指南](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/writing-plugins.md)並檢查外掛程式原始碼後，在終端機執行以下命令。安裝時核對外掛程式名為 `wuchao.conversation-nav` 再確認。

```bash
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit@0.1.0
pi-roam plugin list --json
```

1. 在第二條命令的輸出裡找到 `wuchao.conversation-nav`，檢查 `state` 是否為 `loaded`。
2. 開啟測試工作階段，在空輸入框裡輸入「練習草稿 42」，不要傳送。按 `Ctrl+S`（Mac 也用 Control），輸入框應清空並提示已暫存。
3. 保持輸入框為空，再按一次 `Ctrl+S`。原文應回到輸入框，聊天記錄裡沒有新增訊息。若快捷鍵無效，先檢查外掛程式狀態，再點進工作階段輸入框重試。

如果是為本次練習新裝的外掛程式，可清空測試草稿後在終端機移除它：

```bash
pi-roam plugin remove npm:@wc57242263/pi-roam-conversation-toolkit
```

再查一次外掛程式清單，確認該條目已消失。最後按上文第 4 步停機。本例核驗於 2026-12-24，使用 Pi Roam 1.11.0 和外掛程式 0.1.0。
:::

### 常見卡點怎麼停下來

| 現象 | 下一步 |
| --- | --- |
| 瀏覽器白屏或提示介面不支援 | 核對瀏覽器版本是否支援 **Navigation API**（Chrome 102+ / Safari 26.2+ / Firefox 147+） |
| 啟動提示目錄或檔案權限過寬而拒啟 | 按提示收緊 `~/.config/pi/server/<name>` 及敏感檔案權限至僅當前使用者可讀寫，切勿放寬權限 |
| 透過 `install.sh` 安裝後載入 `npm:` 外掛程式失敗 | 對應已知限制 `ERNDL-1375`，確認系統 `PATH` 中有可用的 `npm` |
| npm/原始碼啟動報 Node 版本不相容 | 升級到 `Node.js >=26.15.1`，或改用自帶固定版 Node 的 `install.sh` |
| 關閉網頁後再次啟動衝突或擔心殘留程序 | 執行 `pi-roam status` 檢視宿主機程序，再用 `pi-roam stop` 徹底停止 |

## 遠端存取兩條路：自建反向代理 vs Radius Roaming {#remote-access}

無論選哪一條路，Pi Roam 的資料與程式碼執行依然留在你自己的硬體上；二者的區別在於誰來負責公網連通、TLS 終結與成員入口：

| 對比維度 | 零綁定自建反向代理 | Radius Roaming（Public Alpha 免費） |
| --- | --- | --- |
| 網路前提 | 需自有網域、TLS 證書與可達代理入口 | 本地 Pi 主動建出站 WebSocket，免開公網入站埠 |
| 傳輸與協議 | 代理終結 TLS 並轉發 WebSocket `/chord`；後端段為明文 | 經由 Radius 通道穿透 NAT / 家寬，資料仍留本機 |
| 存取控制 | 由自有閘道器策略 + Roam 本地授權管理 | Rule 1（本地主權名單）+ Rule 2（通道 + 本地 token 雙重校驗） |
| 適合誰 | 有自建運維能力、追求零外部託管依賴的團隊 | 想免折騰埠證書、隨時手機存取或發連結協作的使用者 |

### 路線一：零綁定自建反向代理

- 啟動時顯式指定監聽地址與對外網域，例如 `--host 0.0.0.0 --public-host pi.example.com`。
- 在前方部署 Caddy 或 nginx 終結 HTTPS/TLS，並確保把 WebSocket 路徑 **`/chord`** 完整反代到後端例項。
- **關鍵邊界**：反向代理到 Pi Roam 程序之間是**明文流量**，絕不能把 `8799` 埠直接裸露在公網；代理與 Pi 之間必須走本機迴環、私網、WireGuard 或 SSH 隧道，並用防火牆封堵直連埠。

### 路線二：Radius Roaming（Public Alpha 期間對免費 Radius 使用者帳戶免費）

- 在終端機執行 `pi-roam login --radius`（裝置碼或二維碼登入），或在 Web 端進入 `Global → Radius` 綁定。
- **出站連通、資料留本地**：你的本地 Pi 會主動向外建立一條出站 WebSocket（無需公網入站埠），對話、檔案與命令執行始終留在你的機器上。
- **雙層存取控制規則**：
  - **Rule 1（本地決策主權）**：哪些人有權進入由本地 Pi 的存取名單決定；在本地撤權後，遠端存取立即失效。
  - **Rule 2（通道 + 本地雙重校驗）**：連接必須同時透過 Radius 通道身份認證與本地 Pi 簽發的 token 驗證。
- **零註冊加入與可插拔能力**：收到邀請連結的協作者可以點選“無需使用者帳戶繼續”直接加入；除了 Roaming 通道外，**Radius Models**（模型推理）、**Radius MCP**（搜尋與工具）以及 **Radius Machines**（透過 `pi-env` 連接遠端執行機）均可按需單獨開關，互不捆綁。隨時可以開啟 [`radius.earendil.com/account/devices`](https://radius.earendil.com/account/devices) 檢視已綁定裝置或一鍵吊銷。

### 開啟多人分享前必查 4 條安全清單

1. **宿主已隔離**：執行 Pi Roam 的機器、虛擬機器或容器內，沒有主力 SSH 私鑰、主力 `~/.pi/agent/auth.json`、瀏覽器密碼庫或生產環境金鑰。
2. **僅邀可託付 Shell 權限的人**：在官方沙箱上線前，發出協作連結等同於允許對方經由 Agent 觸達這臺測試機的 Shell。
3. **牢記角色權限不攔 Shell**：給協作者設 `Viewer` / `Participant` 只能控制 Roam 內部物件讀寫，不能阻止宿主機 Shell 命令執行。
4. **先演練緊急止損**：開啟外部分享前先實際走一遍 `pi-roam stop` 與 `pi-roam logout`，並把 [`radius.earendil.com/account/devices`](https://radius.earendil.com/account/devices) 存為應急吊銷入口。

## 從 14 課 Pi CLI 遷移到 Pi Roam 的不變原則

互動從命令行換成了多人網頁應用，但你在主線課程裡練出來的四條底層習慣一條都不能松：

- **目錄與環境隔離不變**：測試目錄與真實資料物理分開，且清楚區分 Pi CLI（`~/.pi/agent/`）與 Pi Roam 的資料路徑。
- **外部證據驗收不變**：不要因為頁面裡出現了漂亮的圖表或自定義看板就輕信 Agent 總結，依然要核對真實檔案、Git diff 與測試結果。
- **自建外掛程式先檢再上不變**：Agent 生成的新外掛程式本質上是執行在系統裡的程式碼；先讀原始碼、跑通 `pi-roam plugin check` 和測試，確認邊界後再執行 `pi-roam apply`。
- **停機與預算止損不變**：後台服務必須顯式確認停止；多人共享工作階段時模型消耗可能成倍放大，務必在模型商或 Radius 後台先設預算上限。

## 雙軌驗收清單

### 軌道 A：零安裝認知與紅線驗收（推薦優先完成）

- 能用自己的話說清 Pi CLI、VPS/tmux、Pi Durable 與 Pi Roam 的分工，以及為何 Pi Roam 不替代 Pi CLI。
- 能明確區分 `Roles/Ticks` 物件權限與作業系統沙箱，並說出“關掉網頁 ≠ 停止服務”的核查命令。
- 能判斷何時應停留在本地 `127.0.0.1`、何時選零綁定反向代理（含 `/chord` 與明文防護），以及 Radius Roaming 的 Rule 1 / Rule 2 邊界。

### 軌道 B：隔離環境最小本地閉環驗收（僅限已完成隔離的讀者）

- 已在獨立測試機、虛擬機器或容器中確認執行門檻，並用 `pi-roam paths` 與 `pi-roam config check` 完成自檢。
- 已在預設 `127.0.0.1:8799` 啟動服務，透過本地 owner 連結完成一次只讀互動並觀察重新整理恢復。
- 已回到終端機執行 `pi-roam stop` 與 `pi-roam status`，以命令輸出確認宿主機程序徹底退出。

## 來源與下一步

如果你打算把 Pi CLI 或 Pi Roam 放到遠端機器、多人場景或陌生倉庫中執行，**下一步請先完成第 14 課 [權限、隔離與驗收](/zh-TW/guide/safety)**（含容器化與 Gondolin 微虛擬機器隔離路線），再回頭評估遠端部署。

- **站內延伸**：[14. 權限、隔離與驗收](/zh-TW/guide/safety) · [選學 · Pi Durable 持久化框架](/zh-TW/guide/pi-durable) · [選學 · Radius 推理與漫遊服務](/zh-TW/guide/radius)
- **官方授權譯文**：[Pi 開始漫遊](/zh-TW/translations/pi-roam) · [釋出 Pi Roam 與種子輪融資](/zh-TW/translations/announcing-roam-and-seed)
- **官方一手資料**：[Pi Roam 官方主頁](https://pi.dev/roam) · [`earendil-works/pi` 倉庫 `apps/roam`](https://github.com/earendil-works/pi/tree/main/apps/roam) · [Radius Roaming 文件（`roaming.md`）](https://radius.earendil.com/docs/roaming.md)
