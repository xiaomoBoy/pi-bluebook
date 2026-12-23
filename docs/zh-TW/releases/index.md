---
title: Pi 版本更新記錄
description: 按版本號、年份、變更型別和主題檢索 Pi Coding Agent 的完整官方更新記錄。
aside: false
lastUpdated: false
---

<span class="library-status">RELEASE ARCHIVE · 官方版本記錄快照</span>

# Pi 版本更新記錄

查某個功能從哪一版出現、一次升級改了什麼，或者某個報錯是否已經修復，不必再從幾千行更新日誌裡逐段翻找。

本頁把 Pi Coding Agent 官方 `CHANGELOG.md` 整理成可檢索檔案。**版本號、釋出日期和英文變更明細均來自官方記錄**；中文只用於檢索標籤、分類和六個關鍵節點說明，不把推測補成官方事實。官方 Changelog 目前從 `0.10.0` 開始，本頁不虛構更早版本的更新內容。

## 最新：Pi 1.11.0

2026 年 12 月 21 日釋出的 Pi 1.11.0 已收錄到下方檔案。[Pi 1.5–1.11 更新要點](/zh-TW/releases/pi-1-11)按主題合併整理了 1.5.0 至 1.11.0 十一個版本：CLI 日常工作流、[Radius](/zh-TW/guide/radius) 會員與 Google AI Ultra 訂閱、快取與 MCP/Codemode 演進，以及升級前必查的 10 項破壞性變更。

如果從更早的 1.x 版本跨版升級，可依次對照[Pi 1.2–1.4 更新要點](/zh-TW/releases/pi-1-4)（設定 `$schema`、`before_agent_start` 與壓縮摘要變化）以及[Pi 1.1.0 更新要點](/zh-TW/releases/pi-1-1)（預設工具加減寫法與 Azure 改名）。

## Pi 1.0 專題

2026 年 10 月 1 日釋出的 Pi 1.0.0 已收錄到下方完整檔案。可先讀[中文更新要點](/zh-TW/releases/pi-1-0)，再讀[官方釋出文章譯文](/zh-TW/translations/pi-1-0)。同期及近期推出的生態專篇另見：[Pi Durable 入門專篇](/zh-TW/guide/pi-durable) · [Radius 選學專篇](/zh-TW/guide/radius) · [Pi Roam 選學專篇](/zh-TW/guide/pi-roam)。

<PiReleaseExplorer />

## 資料邊界與維護方式

- 事實源：[Pi Coding Agent 官方 Changelog](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/CHANGELOG.md)。每條版本記錄都可以回到對應官方原文核對。
- 頁面儲存經過核驗的本地快照，網站構建不依賴瀏覽器臨時請求 GitHub；斷網時仍能查詢已經收錄的版本。
- 更新資料時執行 `npm run sync:pi-releases`，再同步繁體頁面並執行完整檢查。頁面會顯示本次快照的核驗日期。
- 官方英文記錄按上游倉庫許可使用；本頁的中文分類和關鍵節點說明屬於藍皮書整理內容。專案許可邊界見[內容許可](https://github.com/xiaomoBoy/pi-bluebook/blob/main/LICENSE-CONTENT.md)。

如果你準備升級 Pi，先閱讀[更新、退出登入與解除安裝](/zh-TW/guide/lifecycle-management)，記錄當前 `pi --version`，再對照這裡檢查目標版本的 Breaking Changes 和遷移說明。
