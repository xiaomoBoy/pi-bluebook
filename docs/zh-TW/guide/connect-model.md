---
title: 登入使用者帳戶，讓 Pi 能回答你
description: 完成首次認證，選擇可用模型，完成一次無檔案操作的連通測試。
prev:
  text: 安裝並啟動 Pi
  link: /zh-TW/guide/install-pi
next:
  text: 從練習目錄開始
  link: /zh-TW/guide/ready-to-work
---

<span class="library-status">MODULE 01 · STEP 03</span>

# 登入使用者帳戶，讓 Pi 能回答你

Pi 提供互動介面和檔案工具，真正生成回覆的是你選擇的模型服務。所以安裝完 Pi 後，還需要連接一個你已經可以使用的服務。

開始前，你需要已經擁有一種可用憑據：官方當前支援的訂閱登入，或對應模型服務已啟用的 API Key。只有聊天產品使用者帳戶、不含 API 使用額度的使用者帳戶，未必能在 Pi 中呼叫模型。訂閱登入可能開啟瀏覽器；API Key 路線通常由模型服務商按使用量計費。

::: warning 先確認費用，再登入
**訂閱不等於 API，能登入也不等於呼叫免費。** 不同模型服務商（Provider）的訂閱認證、方案額度、額外用量和 API 餘額規則不同；有些路線即使使用訂閱使用者帳戶授權，第三方代理框架（Agent Harness）中的呼叫仍可能進入單獨計費。不要根據聊天產品頁面上的“已訂閱”推斷 Pi 中的費用。
:::

::: info Windows 使用者
如果你剛完成 [Windows 中文安裝路徑](/zh-TW/guide/windows-setup)，本課和後續課程中的“普通終端機”都指 Git Bash。下面的 `~/Downloads/pi-practice` 請換成你已建立的 `~/pi-practice`；Pi 編輯區裡的 `/login`、`/model` 等命令不變。
:::

## 先選模型存取方式：官方 API、受支援訂閱與可選服務 {#先選模型存取方式-官方-api-與訂閱}

以下接入方式核驗於 **2026 年 12 月 23 日（Pi `1.11.0`）**。本書不維護會快速過期的模型實時價格表；付款或開通前，請以對應服務商當期官方頁面與 Pi 官方文件為準。

**中立說明：** 下列整理僅用於幫你分清接入路徑，與任何模型或訂閱服務商沒有贊助、返傭或利益關係；所有連結均指向官方文件，不含邀請連結。

### 1. 按量計費的官方 API

適合想先按實際用量付費、不想綁定包月方案的讀者。常見內建模型服務商包括 **DeepSeek**（`deepseek` / `DEEPSEEK_API_KEY`）、**Anthropic**、**OpenAI**、**Google Gemini**、**OpenRouter** 等，完整清單見 [Pi 官方模型服務商文件](https://pi.dev/docs/latest/providers)。這**不是包月訂閱**：呼叫按輸入、輸出 Token 和快取命中計費，首次測試前先到服務商後台確認餘額與費率。

### 2. Pi 官方支援的 10 類訂閱方案

Pi 從 `1.9.0` 起提供了獨立的官方訂閱指南（[`docs/subscriptions.md`](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/subscriptions.md)），覆蓋當前支援的 **10 類方案**，分為兩類接入方式：

- **使用者帳戶授權登入（Sign in）**：
  - **ChatGPT 方案 / OpenAI Codex**：支援透過 `/login openai` 選擇 Sign in with ChatGPT，或透過 `/login openai-codex` 接入 **OpenAI Codex**（`Pi 1.5.1` 起清單名恢復為 `OpenAI Codex`）。兩者受限於你的方案額度，不包含單獨計費的 OpenAI API 餘額。
  - **GitHub Copilot**（`/login github-copilot`）：按你的 Copilot 方案開放對應模型清單。
  - **Google AI Ultra**（`/login google-ai-ultra`）：支援在方案月度共享額度內使用 Gemini 系列模型（`Pi 1.11.0` 預設含 Gemini Helium 等）；注意 Google 登入每 **7 天**需重新授權一次，且遵循 Google 的 [Unpaid Services 條款](https://ai.google.dev/gemini-api/terms#unpaid-services)（可能記錄並審閱提示與回覆）。需要商業保密或按量付費時，改用 Gemini API Key。
  - **Kimi Code**（`/login kimi-coding`，支援使用者帳戶或方案 API Key）、**Meta Muse**（`/login meta`）、**SuperGrok / X Premium**（`/login xai`）。
- **方案專用 API Key**：
  - **OpenCode Go**（`/login opencode-go`，使用方案 Key，區別於按量付費的 OpenCode Zen）。
  - **Z.AI GLM Coding Plan**（`zai` 國際版 / `zai-coding-cn` 中國版）。
  - **Qwen Token Plan**（個人版/團隊版，區分國際與 `-cn` 中國區專用 Key）。
  - **Xiaomi MiMo Token Plan**（按區域區分 `ams` / `sgp` / `cn` 專用 Key）。

### 3. `/login` 頂部的 `✦ Radius` 與 `✦ OpenRouter`

在 Pi `1.11.0` 中執行 `/login` 或 `/logout`，清單最上方會出現帶 `✦` 標記的兩項：**`✦ Radius`** 和 **`✦ OpenRouter`**，其餘模型服務商按字母順序列在下方。

- **Radius** 是 Pi 開發團隊 Earendil 提供的可選付費推理閘道器與會員服務（支援統一多模型路由、組織管控與工作階段分享）。執行 `pi auth login radius` 登入後會自動設定官方 Radius MCP 伺服器；也支援自帶金鑰（BYOK，零額外加價）；`Pi 1.11.0` 在未儲存預設模型時會採用 Radius 推薦模型，底部狀態列會顯示 `(sub)` 或 `(payg)` 計費標識，切換按量信用額度時會彈出提示。完整接入步驟、計費護欄與中立邊界見[選學 · Radius 接入指南](/zh-TW/guide/radius)（背景見[Radius 官方譯文](/zh-TW/translations/radius)）。
- **重要邊界：Pi 本體依然完全中立，不綁定 Radius。** 你可以只用自己的 API Key、任何官方支援的訂閱或自定義模型服務商（如未內建的相容方案按 [Pi 自定義模型說明](https://pi.dev/docs/latest/models) 設定），完全不需要註冊或購買 Radius。

**怎麼選：** 已有上述 10 類訂閱之一且確認額度條款，直接用現有訂閱最省事；只想按實際用量小額試用，先看按量計費的官方 API（如 DeepSeek、Anthropic、OpenAI 或 OpenRouter）；如果方案未內建在 Pi 清單中，再看自定義模型服務商。任何方案的“額度空間”都**不等於無限呼叫**，開始前先確認限額與是否開啟超額計費。

## 1. 選擇一種登入方式

先用下面這張表決定自己走哪條路。不要因為清單中某個模型看起來更強，就臨時開通一項還沒理解的付費服務。

| 你已經擁有的存取方式 | 在 Pi 中的入口 | 開始前必須確認 |
| --- | --- | --- |
| Pi 官方當前列出的受支援訂閱 | Pi 內 `/login`（或普通終端機 `pi auth login <provider>`）選擇對應使用者帳戶授權 | 訂閱等級是否符合要求；Pi 中的呼叫使用方案額度、額外用量還是其他餘額 |
| 已訂閱並取得 API Key，或已有 API 餘額；Pi 內建該模型服務商 | Pi 內 `/login` 選擇 API Key，或終端機執行 `pi auth login <provider> --api-key` | Key 屬於哪個帳戶；計費方式、餘額或限額；怎樣撤銷 Key |
| 方案提供相容 API，但 Pi 未內建該模型服務商 | 先看 [Pi 自定義模型說明](https://pi.dev/docs/latest/models)；本課的登入選單沒有現成入口 | 方案是否開放 API、怎樣設定 Key、模型是否在方案內以及用量限制 |
| 只有普通聊天產品使用者帳戶 | 先不要繼續 | 該使用者帳戶是否真的包含 Pi 支援的模型存取方式 |
| 兩者都沒有或無法確認 | 先不要繼續 | 先閱讀模型服務商當前說明，不為完成教學盲目充值 |

在接入前，先完成三個檢查：

1. 說清自己使用的是“訂閱認證”還是“API Key”，不能只說“我有使用者帳戶”。
2. 在對應服務商帳戶中確認計費或額度狀態；付款頁和帳戶後台是唯一費用依據。
3. 把本課停止條件設為一次無檔案連通測試。沒有確認費用前，不開始長任務，也不連續切換多個模型試跑。

### 兩種認證入口：互動內 `/login` 與普通終端機 `pi auth`

初學者可以直接在啟動 Pi 後於編輯區輸入 `/login`。從 **Pi 1.5.1** 起，你也可以不進入互動介面，直接在**普通終端機**完成登入、退出和憑據狀態檢查：

```bash
pi auth login <provider>              # 瀏覽器或裝置碼授權登入（可加 --no-browser）
pi auth login <provider> --api-key    # 互動式儲存該 Provider 的 API Key
pi auth check --provider <provider>   # 檢查憑據狀態（輸出 ready / not_ready / invalid）
pi auth logout <provider>             # 移除 ~/.pi/agent/auth.json 中儲存的憑據
```

注意區分位置：上面帶 `pi auth` 的命令輸入在**普通終端機**；下面斜槓開頭的 `/login`、`/model` 輸入在 **Pi 底部的編輯區**。本課示例繼續演示最直觀的互動內 `/login`。

如果你上一課後已經退出 Pi，先在終端機重新進入練習目錄。

```bash
cd ~/Downloads/pi-practice
pwd
pi
```

如果你在第 1 課使用了其他練習目錄名，先把命令中的 `pi-practice` 替換掉。確認 `pwd` 以你實際的練習目錄名結尾。使用 Pi 內建模型服務商的讀者，進入 Pi 後輸入：

```text
/login
```

這條 `/login` 要輸入在 **Pi 底部的編輯區**，不是退回普通終端機後輸入。輸入完按 `Return`。選單出現後，用上下方向鍵移動選中項，按 `Return` 確認，按 `Esc` 返回上一層或取消。

![Pi 中開啟的真實登入方式選擇選單](/images/02-Pi-登录方式-实操图.png)

截圖記錄的是早期版本（Pi `0.80.10`），停在選擇入口，沒有繼續提交使用者帳戶或憑據。Pi `1.11.0` 的全屏選單頂部會以 `✦` 標出 `Radius` 與 `OpenRouter`，下方按字母列出其他模型服務商（包含 `OpenAI Codex` 與 `Google AI Ultra` 等）；前兩項使用者帳戶登入與 API Key 的選擇方式保持不變。藍色箭頭表示當前選中項；任何真實 Key、驗證碼和使用者帳戶資訊都不應進入教學截圖。

按介面提示選擇一條路線，並只完成剛才確認過的那一種。

- 已有受支援的訂閱，選擇對應服務，按瀏覽器授權流程完成登入。瀏覽器授權成功只能證明憑據已返回，不能證明後續呼叫不產生費用。
- 已有 API Key，選擇對應服務，只在 Pi 本機登入介面中輸入。API Key 是呼叫憑據，不是免費額度；實際費用和限制由該 Key 所屬帳戶決定。

如果任何步驟要求把 Key 寫進專案檔案、聊天輸入區、截圖或普通終端機命令歷史，按 `Esc` 取消，不繼續貼上。本課只接受 Pi 的本機認證入口或官方明確說明的環境設定方式。

某些登入方式會自動開啟瀏覽器。在瀏覽器中確認完成後，回到原來的終端機視窗。終端機中重新出現 Pi 的輸入區，才表示登入流程已經返回。不要因為瀏覽器顯示“成功”就關閉整個終端機。

官方當前支援的訂閱、API Key 和提供商規則會變化，請以 [Pi 模型服務商](https://pi.dev/docs/latest/providers) 為準，並繼續檢視所選服務商的計費說明。某個聊天產品使用者帳戶存在，不代表它一定包含 Pi 所需的模型存取權限。

::: danger 不要公開憑據
不要把真實 API Key 貼進聊天、教學、截圖或 GitHub 倉庫。如果懷疑金鑰已洩露，立即到服務商後台撤銷舊金鑰並建立新金鑰。
:::

## 2. 選擇當前使用者帳戶可用的模型

接入完成後，輸入：

```text
/model
```

用上下方向鍵移動，按 `Return` 選中模型。清單關閉並回到編輯區後，檢視底部狀態列，確認當前模型名已經顯示。

![Pi 中開啟的真實模型選擇器](/images/03-Pi-模型选择-实操图.png)

選擇器只顯示當前已設定模型服務商可用的模型。截圖中的清單會隨使用者帳戶和時間變化；綠色勾與藍色箭頭幫助確認當前項，選中後仍要回到底部狀態列複核模型名。

如果希望下次啟動繼續使用它，在模型選擇器中按 `Ctrl+S` 儲存為啟動預設值。不要把教學中的某個模型名稱當成唯一正確答案，模型的名稱、可用性和計費都會變化。

## 3. 做一次無檔案操作的連通測試

回到編輯區，提交這句話：

```text
只回復“Pi 已連接”。不要讀取、建立、修改檔案，也不要執行命令。
```

貼上到 Pi 底部編輯區後按 `Return`。介面可能會先顯示正在思考或等待網路，這時不要重複提交。等到模型真正返回文字，並且底部編輯區再次可輸入，才是這輪結束。

看到完整的“Pi 已連接”回覆才算透過。泛泛的歡迎語、只看到“登入成功”提示，都不能證明當前模型完成了這次真實呼叫。

如果 Pi 準備讀寫檔案或執行命令，按 `Esc` 中止。這次測試不需要任何工具。

::: warning 沒有收到回覆
- 看不到可用模型，內建模型服務商先回到 `/login` 檢查認證；自定義模型服務商先檢查模型設定。
- 選完模型但狀態列沒有變化，先取消當前操作，重新開啟 `/model` 核對；不要連續切換多個提供商。
- 測試請求長時間不返回，先按 `Esc` 停止這一輪，保留狀態列模型名和錯誤文字，再檢查網路與該服務狀態。
- 出現 `unauthorized`、餘額或額度錯誤，保留原始文字，檢查當前使用者帳戶權限。
- 瀏覽器授權後沒有回到 Pi，取消本次登入，確認瀏覽器中的使用者帳戶後再重試。
- 不知道錯誤在哪裡，從第一行錯誤到底部輸入區整段複製，但要先遮住 API Key、郵箱和私人路徑。
:::

## 本課驗收

- 能明確說出本次使用的是訂閱認證還是 API Key，並已檢視對應帳戶的額度或計費狀態。
- 已透過 `/login` 完成認證，或已設定一種可用的自定義模型服務商。
- 底部狀態列顯示當前模型。
- 測試準確回覆“Pi 已連接”，且沒有工具呼叫。

[下一課，在正確的目錄中準備工作 →](/zh-TW/guide/ready-to-work)

::: info 實機複查記錄 · 2026-12-23（Pi `1.11.0`）
- **2026-12-23（Pi `1.11.0`）**：在獨立沙箱目錄中實測 `pi auth --help` 與 `pi auth check --provider openai --json`（未設定憑據時返回 `not_ready`，退出碼 `1`），並對照本機安裝的 Pi `1.11.0` 官方文件（`providers.md`、`subscriptions.md` 與 `CHANGELOG.md`）核驗 10 類訂閱清單、`✦ Radius` / `✦ OpenRouter` 排序與 `(sub)` / `(payg)` 狀態列標識、`OpenAI Codex` 名稱恢復以及 `pi auth` 命令用法。
- **2026-10-28（Pi `1.4.0`）**：在獨立設定和練習目錄中開啟 `/login` 與 `/model` 選單，用已有 DeepSeek 環境憑據提交本課測試句並收到「Pi 已連接」（無工具呼叫）。本次未重複執行真實 OAuth 授權或付費模型呼叫。
:::

## 選學：Radius

如果你想了解 `✦ Radius` 的完整接入流程、BYOK 零加價規則、`(sub)` / `(payg)` 計費邊界、自動設定的 Radius MCP 與工作階段分享，可繼續閱讀[Radius：推理、會員、MCP 與共享接入](/zh-TW/guide/radius)。它是完全可選的延伸內容，不會影響主線任何課程。
