---
title: Pi 開始漫遊
description: Earendil 官方文章《Pi Goes Roaming》的完整中文譯文，介紹 Pi Roam 公開 Alpha、Pi 產品家族、自擴充外掛程式架構以及基於開放 Web 協議的設計理念。
prev:
  text: 釋出 Pi Roam 與種子輪融資
  link: /zh-TW/translations/announcing-roam-and-seed
next:
  text: 展望未來
  link: /zh-TW/translations/looking-ahead
---

<span class="library-status">Earendil 官方授權中文譯文 · 19</span>

# Pi 開始漫遊

::: info 繁體轉換版說明
本頁為簡中授權譯文之繁體轉換版。英文原文版權歸 Earendil 所有，中文譯文及轉換部分按 CC BY 4.0 發布。如有歧義，請以英文原文為準。
:::

> - **原文標題**　*Pi Goes Roaming*
> - **作者**　Earendil `<rfc@earendil.com>`
> - **釋出日期**　2026-12-21
> - **原文地址**　[earendil.com/posts/pi-roam](https://earendil.com/posts/pi-roam/)
> - **授權說明**　經 Earendil 授權改編與翻譯（*Adapted and translated with permission from Earendil.*）
> - **譯文許可**　[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hant)

今天，我們正式釋出 Pi Roam 公開 Alpha 版。它與 Pi 程式設計 Agent CLI 構建在相同的根基之上，卻提供了截然不同的產品體驗。

你可以把 Pi Roam 看作一個面向 Agent 的小型作業系統。你把它執行在自己掌控的機器上。它自帶一款用於連接的桌面應用，但你也可以直接透過網頁瀏覽器存取它，還能邀請其他人一同加入。

開箱即用時，它是一個程式設計 Agent，但其中的一切都構建在外掛程式之上——包括這個程式設計 Agent 應用本身。Agent 可以自行編寫這些外掛程式，而這種體驗沒有邊界。外掛程式可以是任何東西：問題追蹤器、日曆、閱讀清單、植物養護記錄，或者任何你能想到的應用。

![開啟了一個工作階段的 Pi Roam 桌面應用：中間是對話區，Agent 正將一塊 Pi 標誌模型磚調整為 4 × 4 cm；右側則是該模型磚的 3D 模型預覽，並配有尺寸、高度和底板的調節滑塊](/images/translations/pi-roam/pi-roam-demo.webp)

*Agent 在 Roam 中構建的一款 3D 列印外掛程式。圖片隨 Earendil 原文授權使用。*

## Pi 產品家族

你大概已經熟悉 Pi CLI 了。它以極簡、節省 Token 以及能被你塑造成自己的工具而廣為人知、深受喜愛。Roam 延續了這些理念，並將它們帶入面向多人協作與 Web 環境的體驗之中。

今天的 Pi 產品家族包括以下成員：

- **Pi AI**：用於與推理服務商通訊的底層 TypeScript 庫。
- **Pi Durable**：以庫的形式提供的代理框架（Agent Harness），用於構建能夠從崩潰中恢復的 Agent，任何人都可以在此之上繼續構建。
- **Pi CLI**：你所熟悉的終端機程式設計 Agent。
- **Pi Roam**：我們全新的 Agent 平台，構建於 Durable 與 Chord 之上。

Roam 並不會取代 Pi CLI。目前兩者之間還不能完全一一對應，Roam 也尚未提供足夠好用的終端機介面，不過這也是我們日後希望補齊的方向。

## 為什麼打造 Roam

我們相信，Agent 互動將成為未來絕大多數應用的基石，而我們希望藉助 Roam 探索這片領域。Roam 是一個用於構建和託管這些 Agent 應用的場所，它建立在以下根基之上：

**你的資料由你掌控。** Roam 執行在你自己掌控的機器上。你的對話、文件與憑據都存放在這臺機器裡，而不是別人家的雲端。Agent 在你選定的機器上工作，我們則在幕後透過 Radius 為這一過程提供便利。

**不止於單人使用。** Roam 從底層核心就是面向多人協作而設計的。你可以把同事拉進某次程式設計工作階段，甚至整個專案。你可以在對話中提及具體的人和事物，Agent 知道該如何處理。每位觀看同一工作階段的人都能實時看到相同的內容——包括現場構建出來的應用——同時仍然保留各自對介面的獨立控制權。不同成員可以擁有細粒度的角色，存取權限和介面都可以針對特定使用者進行定製。

**不止於寫程式碼。** 我們都已經見識過 Agent 在程式設計上的威力，但我們希望 Roam 成為超越程式設計的各類互動之家。Roam 旨在成為一座小小的花園，逐漸融入併成為你日常生活中重要的一部分。

## Pi Roam 能夠自我構建

和 Pi 一樣，Roam 對自身有著足夠深入的理解，能夠不斷擴充自己。你可以在工作階段中讓它打造一個看板（Kanban），而這個看板隨後就能成為編排和排程 Roam 的一種方式。

Roam 的架構設計讓代理框架能夠建立在堅實的基礎之上——即便你不斷改動上層的東西，底層依然穩固可靠。例如，在多人共同參與時，確保資料不會損壞，存取控制始終得到嚴格執行。就連內建的程式設計應用，也是基於實現這些保障的內部 Chord 系統編寫的。這意味著 Roam 本身只是一個精巧的底座，絕大部分功能都由這些外掛程式構成。你完全可以停用所有預設外掛程式，從零開始，把 Roam 塑造成連我們都未曾設想過的樣子。

## 為什麼選擇 Web

當下有一種趨勢，是把 Agent 工具做成原生應用。我們刻意選擇了相反的道路，將 Roam 構建在開放的 Web 協議之上；因此，我們的桌面應用只是對同一套網頁的輕量封裝。

- **無需安裝應用即可使用。** 對我們來說很重要的一點是，只要開啟瀏覽器就能直接進入。我們同樣確保你邀請的人也能如此：把連結發給他們，幾秒鐘內就能加入，甚至不需要註冊使用者帳戶。
- **處處可用。** 同一套頁面既能執行在桌面電腦上，也能執行在手機上，行為差異微乎其微。
- **萬物皆可連結。** 一切都有自己的地址，這意味著你可以把某個工作階段或物件的連結直接貼上到聊天裡，任何擁有相應權限的人點開就能直達。
- **它是開放的。** 在你與分享物件之間，沒有任何應用商店或中間商橫亙其中。我們提供 Radius 作為省心的輔助服務，但你完全可以全程自行部署和執行。

## 公開 Alpha 階段說明

Roam 目前處於 Alpha 階段，我們也清楚還有不少功能尚未就緒。我們有一長串計劃陸續推出的特性，包括沙箱隔離、備份儲存、定時任務等等。

- **沙箱隔離。** 我們目前尚未提供沙箱功能。Agent 執行時擁有所在機器的完整存取權限，也就是你在 CLI 中熟悉的“yolo 模式”。角色權限決定了 Agent 能對 Roam 內部的事物做什麼，而不能限制它在 Shell 中做什麼。沙箱功能即將到來。
- **Windows。** Windows 構建版本目前仍處於實驗階段，進度落後於 Mac 應用。
- **Linux。** 目前還沒有桌面應用，但你可以直接使用 Web 應用。

## 與你共建

最重要的是，Pi Roam 生來就是為了由你塑造。我們並不知道大家會用它玩出哪些花樣，但我們非常期待看到這些用法，也會全力以赴讓它們為你運轉得更好。歡迎寫信至 [`feedback@earendil.com`](mailto:feedback@earendil.com)，或者在 Discord、X 上找到我們——又或者，在維也納某家咖啡館裡偶遇我們。

::: info 譯者說明
本文為 Earendil 原文的完整中文譯文，原文配圖隨文章授權使用。文中的功能狀態與平台支援情況對應原文釋出日期。中文譯文及適配部分經授權按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hant) 釋出；如有歧義，請以[英文原文](https://earendil.com/posts/pi-roam/)為準。
:::

## 繼續閱讀

- [選學專篇：Pi Roam 多人協作 Agent OS（Public Alpha）](/zh-TW/guide/pi-roam)
- [延伸專篇：Radius 推理、會員、BYOK 與 MCP](/zh-TW/guide/radius)
- [英文原文：Pi Goes Roaming](https://earendil.com/posts/pi-roam/)
- [上一篇：釋出 Pi Roam 與種子輪融資](/zh-TW/translations/announcing-roam-and-seed)
- [下一篇：展望未來](/zh-TW/translations/looking-ahead)
