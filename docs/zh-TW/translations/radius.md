---
title: Radius
description: Earendil 官方文章《Radius》的完整中文譯文，宣佈 Radius 走出 Alpha 並推出會員計劃，詳解 Pi 原生推理服務 Radius Inference、定價與贈送額度、組織管理以及實際用例。
prev:
  text: Cloudflare 上的 Pi Durable
  link: /zh-TW/translations/pi-durable-on-cloudflare
next:
  text: 釋出 Pi Roam 與種子輪融資
  link: /zh-TW/translations/announcing-roam-and-seed
---

<span class="library-status">Earendil 官方授權中文譯文 · 17</span>

# Radius

::: info 繁體轉換版說明
本頁為簡中授權譯文之繁體轉換版。英文原文版權歸 Earendil 所有，中文譯文及轉換部分按 CC BY 4.0 發布。如有歧義，請以英文原文為準。
:::

> - **原文標題**　*Radius*
> - **作者**　Earendil `<rfc@earendil.com>`
> - **釋出日期**　2026-12-10
> - **原文地址**　[earendil.com/posts/radius](https://earendil.com/posts/radius/)
> - **授權說明**　經 Earendil 授權改編與翻譯（*Adapted and translated with permission from Earendil.*）
> - **譯文許可**　[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hant)

今天，Earendil 很高興宣佈 [Radius](https://radius.earendil.com) 正式走出 Alpha 測試階段，並推出 Radius [會員計劃](https://radius.earendil.com/pricing)。

Radius 為 Pi 提供延伸能力，第一步從推理服務開始。即日起，Pi 使用者可以按每月 $15 到 $195 的檔位成為 Radius 會員，在 Pi 中使用由 Earendil 精選的前沿閉源與開源語言模型、影象模型和決策模型。Radius 會員每消費 $5，即可額外獲贈 $1 免費額度。

## 什麼是 Radius？

在回答這個問題之前，先稍微聊聊 Pi 可能會有幫助。在 Earendil，我們打造 Pi 的目標是讓它成為一個人人都能自由改造的開放代理框架（Agent Harness），而保障 Pi 使用者的選擇自由正是其中至關重要的一環。Pi 使用者可以自由選擇並定製自己的推理服務商、模型、工具、上下文和擴充。

不過，我們也在 Earendil 越來越多地看到一些能為 Pi 使用者帶來雙贏的擴充方向。其中一部分，比如 Codemode 和 MCP，更適合直接內建到開源的 Pi 當中；而另一部分——比如 Pi 原生推理服務、產物（artifact）儲存或遠端裝置管理——需要真金白銀的運維成本才能持續運轉。為了可持續地提供這類服務，Earendil 將透過 Radius 對外銷售它們。

Pi 一向以高價效比著稱。總體而言，我們的目標是持續壓低“每完成一項成功任務的成本”。實現這一目標，一部分靠 Radius 的工程能力：挑選合適的模型與提供商，並把它們的高效效能發揮出來；另一部分則靠規模效應：把不同產品中 Pi 使用者的需求匯聚在一起，就能拿到更優的價格，再把省下來的成本回饋給 Radius 會員。

這就是 Radius：它用可選的付費產品與服務來延伸 Pi，目的是讓 Pi 的使用體驗更好、執行效率更高。

## Radius Inference

我們打造的第一款 Radius 產品是 Radius Inference。它是一款獨具特色的推理引擎，因為它天生就“懂” Pi。它把 Pi 的高度可塑性延伸到了推理層，讓使用者可以直接在 Pi 介面裡建立虛擬模型、設定路由規則、檢視用量分析並設定預算。

當你在 Pi 中將 Radius 選為推理服務商時，就能用上一份精選的語言、決策與影象模型清單，它們背後的服務提供商全部由 Earendil 工程團隊逐一挑選。Radius 還在 Pi 中自帶專屬的 MCP 伺服器，直接接入 Radius API，從而把網頁搜尋（由 Parallel 提供支援）、產物管理以及管理員控制等能力無縫帶入你的 Pi 工作階段。

過去幾個月裡，我們一直在 Alpha 階段打磨和測試 Radius Inference；今天，它正式面向所有使用者全面開放。感謝每一位抽出時間向我們回饋意見的朋友。Radius Inference 是在 OpenRouter 的協助下構建的，我們與 OpenRouter 緊密合作，力求為 Pi 使用者帶來出色的體驗。

## Radius 的計費與付費方式

此前，使用者一直是透過按量預充值（Pay-As-You-Go，簡稱 PAYG）的方式為 Radius 付費。今天，我們正式推出 Radius 會員計劃：每消費 $5，即可獲贈 $1 免費額度。Radius 會員按月提供 $15 至 $195 的不同檔位。例如，$15 的會員方案每月附贈 $3 免費額度，合計可用 $18。免費額度的條款與數量可能會隨情況調整。

Radius 會員計劃面向日常深度使用 Pi 的使用者。還有不少使用者正在用 Pi 和 Pi Durable 構建 Agent 應用，這類場景下 PAYG 往往更為合適。Radius 提供了服務使用者帳戶（service account）和 API Key 來最佳化這類開發與執行體驗。PAYG 使用者同樣享有免費額度回饋：透過 PAYG 在 Radius 上每消費 $1,000，即可獲贈 $100 免費額度。

你可以自由混用會員訂閱與 PAYG，在會員額度與贈送額度用完後隨時充值續用。

我們深知，許多使用者已經把各大模型實驗室及其他服務商提供的豐厚訂閱方案用得得心應手。我們也在持續努力，確保這些訂閱在 Pi 中都能流暢使用——就在昨天，我們還上線了讓 Google AI Ultra 訂閱額度直接在 Pi 中可用的整合。Radius 會員計劃旨在提供另一種形態的訂閱：它在前沿模型與開源技術棧之間為你保留最大程度的選擇空間，同時依然帶來實實在在的有效省費。

## 組織與團隊管理

Radius 從一開始就同時面向個人與組織設計。個人使用者可以建立“個人（Personal）”組織，也可以把同事、家人或朋友加入共享的 Radius 組織。Radius 的許多功能以及 Radius API，都是圍繞組織的日常管理需求來設計的。

## Radius 實踐示例

### 團隊透過 Radius 為成員設定 Pi

每位團隊成員按各自所需檔位開通 Radius 訂閱。工程團隊在此之上共享一份總預算，內部執行的各個 Agent 也各自擁有獨立預算，管理員可以一目瞭然地檢視併為它們的開銷設限。團隊還可以為所有人設定一個名為 `default` 的虛擬模型，並在後台隨時切換實際驅動它的模型——比如 Opus 5.5、Gemini 4 Neon 或 GPT 5.6 Sol。成員們無需改動自己的 Pi 設定：他們照常選用 `default`，就能自動用上後台切換後的模型。Radius 規則還能替上下文“瘦身”：遇到大型變更時，`git diff` 往往會吐出成千上萬行模型根本用不上的內容；自定義規則可以在內容送達模型前先行裁剪，讓模型讀得更少，團隊花得也更少。

### 用 Radius 驅動基於 Pi Durable 構建的 Agent

Triagent 是 Earendil 基於 Pi Durable 構建的一個內部 Agent，用來協助分流 Pi 的 GitHub Issue。它在 Radius 中擁有自己的專屬服務使用者帳戶，並設定了每日預算上限。這樣一來，我們隨時清楚它花了多少錢；即便有人一下子刷出一大堆 Issue 讓它忙個不停，預算上限也會在開銷失控之前及時剎住車。

## 結語

Radius 才剛剛起步，推理服務只是第一層。我們正在全力打造更多用 Radius 延伸 Pi 的方式。路線圖上的下一站，是讓 Pi 變得更持久、更便於遠端使用、也更適合多人協作的基礎設施。敬請期待。

點此[加入 Radius](https://radius.earendil.com/pricing)。

想了解更多關於 Radius 的資訊，請存取 [radius.earendil.com](https://radius.earendil.com)，或查閱位於 [docs.earendil.com/radius](https://docs.earendil.com/radius) 的 Radius 文件。

::: info 譯者說明
本文為 Earendil 官方文章的完整中文譯文。文中的價格檔位、贈送額度規則及模型名稱均對應原文釋出日期（2026-12-10）時的說明。中文譯文及適配部分經授權按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hant) 釋出；英文原文版權歸 Earendil 所有。如有歧義，請以[英文原文](https://earendil.com/posts/radius/)為準。
:::

## 繼續閱讀

- [選學專篇：Radius 推理、會員、BYOK 與 MCP](/zh-TW/guide/radius)
- [英文原文：Radius](https://earendil.com/posts/radius/)
- [上一篇：Cloudflare 上的 Pi Durable](/zh-TW/translations/pi-durable-on-cloudflare)
- [下一篇：釋出 Pi Roam 與種子輪融資](/zh-TW/translations/announcing-roam-and-seed)
- [返回：官方授權譯文目錄](/zh-TW/translations/)
