---
title: Cloudflare 上的 Pi Durable
description: Earendil Engineering 官方文章《Pi Durable on Cloudflare》的完整中文譯文，詳解如何基於 Cloudflare Durable Objects、嵌入式 SQLite、WebSocket 休眠與 Alarm 鬧鐘機制構建多人實時、支援定時任務與子代理檢索的持久化聊天 Agent。
prev:
  text: 主題千千萬，這一個屬於你
  link: /zh-TW/translations/system-theme
next:
  text: Radius
  link: /zh-TW/translations/radius
---

<span class="library-status">Earendil 官方授權中文譯文 · 16</span>

# Cloudflare 上的 Pi Durable

::: info 繁體轉換版說明
本頁為簡中授權譯文之繁體轉換版。英文原文版權歸 Earendil 所有，中文譯文及轉換部分按 CC BY 4.0 發布。如有歧義，請以英文原文為準。
:::

> - **原文標題**　*Pi Durable on Cloudflare*
> - **作者**　Earendil Engineering `<rfc@earendil.com>`
> - **釋出日期**　2026-10-16
> - **原文地址**　[earendil.com/posts/pi-durable-on-cloudflare](https://earendil.com/posts/pi-durable-on-cloudflare/)
> - **授權說明**　經 Earendil 授權改編與翻譯（*Adapted and translated with permission from Earendil.*）
> - **譯文許可**　[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hant)

許多 AI Agent 的工作方式都是響應使用者請求或其他外部事件，幹完手頭的活，然後進入漫長的空閒期。為它們全天候開著一臺常駐機器不僅浪費算力，費用也會很快居高不下。

Pi Durable 是專為長期執行 Agent 設計的代理框架（Agent Harness）。你可以閱讀[這篇釋出公告](/zh-TW/translations/pi-durable)，瞭解它的核心概念與儲存模型。而 Cloudflare Durable Objects 提供的正是有狀態物件：空閒時自動關閉，當有請求、WebSocket 訊息或鬧鐘（alarm）到達時再重新啟動。

在這篇文章裡，我們會構建一個聊天 Agent：把每個工作階段存放在各自的 Durable Object 中，在單個工作階段內管理多段對話，能夠平穩度過休眠，在預定時間自動喚醒執行定時工作，並藉助子代理（Subagent）跨對話檢索歷史記錄。

介面方面我們會走一點九十年代復古風，但既然已經是 2026 年了，我們把它做成多人協作的：多位參與者可以同時連接到同一個聊天工作階段。

![基於 Pi Durable 構建的多人聊天 Agent 演示截圖](/images/translations/pi-durable-on-cloudflare/multiplayer-poster.webp)

*基於 Pi Durable 構建的多人聊天 Agent：對話事件與應用自定義的線上狀態更新共用同一條 WebSocket 連接。圖示為原文演示影片封面截圖，可在[原文頁面](https://earendil.com/posts/pi-durable-on-cloudflare/)線上觀看，或直接[檢視 MP4 原影片](https://earendil.com/static/posts/pi-durable-on-cloudflare/multiplayer.mp4)。*

## 每個 Durable Object 對應一個 Pi 工作階段

一個 Pi Durable 代理框架的作用域就是一個工作階段（session）。這天然對應到一個按工作階段 ID 定址的 Durable Object 例項：它底層基於 SQLite 的儲存負責持久化工作階段資料，Durable Object 可以在空閒時休眠，而它的鬧鐘機制則能在有待處理工作時將其喚醒。

```text
React client
    │ PartySocket
    ▼
Worker
    │ route by session ID
    ▼
SQLite-backed Durable Object instance
    ├── Hibernatable WebSockets
    ├── embedded SQLite database
    │       └── conversations and tasks
    └── Pi Durable Harness ──▶ Model provider
```

Worker 會生成一個工作階段 ID，並返回一個可供分享的 URL，客戶端透過 WebSocket 連接到該地址。所有開啟同一個工作階段 URL 的人都會連到同一個物件例項；而不同的工作階段 ID 則路由到彼此狀態隔離的不同物件。

## 將 Pi 工作階段資料持久化到 Durable Object 儲存

Pi Durable 對工作階段存在哪裡不做任何預設。如果內建的記憶體、JSONL 或 SQLite 儲存不完全符合你的需求，你可以自帶儲存後端。其中 SQLite 實現定義了一套與執行時無關的非同步資料庫介面，不僅自帶 Node.js 介面卡，也自帶 Cloudflare Durable Objects 介面卡——透過 `ctx.storage.sql` 接入同步儲存 `SqlStorage` API。

```ts
await openDurableObjectSqliteStorage(ctx.storage)
```

如果你的實現需要自己編寫 SQLite 介面卡，或者對接其他儲存後端，可以用 Pi Durable 提供的一致性測試套件（conformance suite）來驗證其行為是否正確。它相容任何支援 Vitest 或 Jest 介面的測試執行器。對於 Durable Object，可以搭配 [Cloudflare Workers Vitest 整合](https://developers.cloudflare.com/workers/testing/vitest-integration/)使用：

```ts
registerStorageConformance(
  { describe, expect, it },
  "Cloudflare Durable Object SQLite",
  async (use) => {
    const stub = env.SESSIONS.get(env.SESSIONS.newUniqueId());
    await runInDurableObject(stub, async (_instance, state) => {
      await use(await openDurableObjectSqliteStorage(state.storage));
    });
  },
);
```

## 在 Durable Object 啟動時開啟 Pi

代理框架會隨著 `Session` Durable Object 一同初始化。每次物件啟動時，Cloudflare 都會執行建構函式：包括首次建立時，以及在休眠或被逐出後、有新請求、鬧鐘或 WebSocket 訊息到達而再次啟動時。在初始化完成之前，所有外部事件都會被暫緩處理。

```ts
export class Session extends DurableObject<Env> {
  #harness!: Harness;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    void ctx.blockConcurrencyWhile(() => this.#initialize());
  }

  async #initialize(): Promise<void> {
    const storage = await openDurableObjectSqliteStorage(this.ctx.storage);
    const chatOptions = createChatHarnessOptions((timestamp) =>
      this.#setAlarmNoLaterThan(timestamp),
    );
    const harness = await Harness.open(
      storage,
      {
        ...chatOptions,
        onReport: (error) => reportError("Harness background task failed", error),
      },
      BACKGROUND_CONTEXT,
    );

    // A storage error closes the harness. Reset the object so the next event reopens it.
    void harness.closed.then((end) => {
      if (end.reason === "failed") this.ctx.abort("Harness failed");
    });

    try {
      this.#harness = harness;
      await this.#restoreEventStreams();
      await this.#refreshAlarm();
    } catch (error) {
      await harness.close(BACKGROUND_CONTEXT);
      throw error;
    }
  }
}
```

這是整合代理框架所需的最簡程式碼。完整實現還會向客戶端實時流式推送任務活動狀態，並在建立子代理對話時通知它們。

## 在同一個共享工作階段中執行多段對話

工作階段是持久化的邊界，但並不意味著它只是一份龐大的單一轉錄記錄。聊天參與者可以在同一個工作階段裡建立多段彼此獨立的對話，也可以從某條已提交的使用者或助手記錄處分叉出新對話。

![在同一工作階段中建立獨立對話與分叉對話的演示截圖](/images/translations/pi-durable-on-cloudflare/fork-poster.webp)

*一個工作階段可以包含多段獨立對話，以及在選定訊息處共享歷史記錄的分叉對話。圖示為原文演示影片封面截圖，可在[原文頁面](https://earendil.com/posts/pi-durable-on-cloudflare/)線上觀看，或直接[檢視 MP4 原影片](https://earendil.com/static/posts/pi-durable-on-cloudflare/fork.mp4)。*

為了避免重複建立（例如在 WebSocket 斷線重連後），代理框架會在建立對話的同一次原子提交中，用請求 ID 儲存一份回執（receipt）：

```ts
const conversationId = await this.#harness.commit(async (tx) => {
  const doc = await tx.doc(ConversationCommandReceipts, requestId, null);
  if (doc.receipt !== undefined) return doc.receipt.conversationId;

  const conversation = await tx.createConversation({ ownership: { kind: "ownerless" } });
  doc.receipt = { command: "conversation.create", conversationId: conversation.id };
  return conversation.id;
}, BACKGROUND_CONTEXT);
```

建立分叉對話的做法非常相似，區別僅在於新對話會繼承父對話截至選定記錄之前的歷史：

```ts
const fork = await tx.forkConversation(parentConversationId, entryId, {
  ownership: { kind: "ownerless" },
});
```

當聊天參與者傳送訊息時，工作階段會為訊息附上顯示名稱，並將其作為後續提示（follow-up）提交：

```ts
const conversation = await this.#harness.conversation(conversationId, BACKGROUND_CONTEXT);
await conversation?.submit(
  {
    type: "input",
    content: attributedPrompt(username, content),
    requestId,
    whenBusy: "followUp",
  },
  BACKGROUND_CONTEXT,
);
```

如果有多人在模型或工具正在執行時同時發來訊息，這些訊息會進入 Pi 的持久化收件箱，並按順序逐一得到回覆。

### 流式推送持久化對話狀態

對於每一個已連接的客戶端，工作階段都會為它當前選中的對話開啟 Pi 的事件流。事件流先下發一份原子快照，隨後持續推送已提交的轉錄記錄變更、流式輸出、工具呼叫、上下文壓縮、重置以及收件箱變化等事件。

```ts
const stream = await watchEvents(
  this.#harness,
  conversationId,
  BACKGROUND_CONTEXT,
);

socket.serializeAttachment({ username, conversationId });
socket.send(JSON.stringify({
  type: "conversation.events",
  conversationId,
  events: [stream.snapshot],
}));

stream.start((events) => {
  socket.send(JSON.stringify({
    type: "conversation.events",
    conversationId,
    events,
  }));
});
```

React 客戶端根據這些事件更新當前選中對話的狀態，同時利用另一份獨立的工作階段快照來填充側邊欄。

## 休眠後恢復，並在需要工作時喚醒

把訊息持久化存下來，只是永續性的一部分。應用還必須能夠重建實時檢視、恢復被中斷的 Pi 任務，並在未來的截止時間準時醒來。

物件進入休眠時，Cloudflare 會替它保持 WebSocket 連接不斷開。每條 Socket 上都儲存著參與者的使用者名稱以及當前選中的對話，因此物件被喚醒後，就能重新開啟對應的 Pi 事件流。如果連接不幸斷開，客戶端會用同一個請求 ID 重發尚未收到服務端確認的訊息，確保任何操作都不會被執行兩次。

恢復實時檢視之後，工作階段會檢查已持久化的任務集合：將尚未到期的未來截止時間對映到 Durable Object 的鬧鐘上；對於可以立即執行的任務，呼叫 `waitForTask()` 啟動 Pi 的排程器並等待其結束，隨後重新計算下一次鬧鐘時間。

### 將 Pi 的截止時間對映到 Durable Object 鬧鐘

這個 Agent 配備了一個 `schedule` 工具，好讓它能在稍後採取行動——比如過兩分鐘再去查一下天氣。在幕後，這會轉化為一個持久化的 Pi 任務，一直休眠到截止時間到來。

![定時任務持久化並透過 Durable Object 鬧鐘喚醒執行的演示截圖](/images/translations/pi-durable-on-cloudflare/schedule-poster.webp)

*定時指令會被持久化儲存，並在之後透過 Durable Object 鬧鐘恢復執行。圖示為原文演示影片封面截圖，可在[原文頁面](https://earendil.com/posts/pi-durable-on-cloudflare/)線上觀看，或直接[檢視 MP4 原影片](https://earendil.com/static/posts/pi-durable-on-cloudflare/schedule.mp4)。*

Pi 可以同時跟蹤任意多個截止時間，但一個 Durable Object 只有一個鬧鐘。如果新排期的任務截止時間更早，就會把鬧鐘向前撥動。每次物件被喚醒時，它都會根據 Pi 中現存的任務重新構建鬧鐘。對於仍在進行中的工作，系統會設定一個較短的恢復鬧鐘，這樣即便物件中途被逐出，也會很快回來把工作收尾：

```ts
override async alarm(): Promise<void> {
  await this.#refreshAlarm();
}

#refreshAlarm(): Promise<void> {
  return this.#serializeAlarmUpdate(async () => {
    const { tasks } = await this.#harness.inspect(BACKGROUND_CONTEXT);
    const now = Date.now();
    let nextAlarm: number | undefined;
    const tasksToResume: TaskId[] = [];

    for (const task of tasks) {
      if (task.state.kind === "blocked") continue;
      const scheduled = scheduledDeadline(task);
      const waitsForFuture =
        scheduled !== undefined && scheduled > now && !task.record.abortRequested;
      const deadline = waitsForFuture ? scheduled : now + RECOVERY_ALARM_DELAY_MS;
      nextAlarm = nextAlarm === undefined ? deadline : Math.min(nextAlarm, deadline);
      if (!waitsForFuture) tasksToResume.push(task.record.id);
    }

    await this.#replaceAlarm(nextAlarm);
    // waitForTask starts the scheduler, so persist its recovery alarm first.
    for (const taskId of tasksToResume) this.#refreshAlarmWhenTaskSettles(taskId);
  });
}
```

由於鬧鐘保證的是至少執行一次（at-least-once），處理函式必須具備冪等性。`#refreshAlarm()` 每次都會完全依據已儲存的任務重新推算狀態，而穩定的定時請求 ID 則能防止同一條指令被重複提交。

## 使用持久化子代理檢索對話歷史

當同一個工作階段裡同時存在多段對話時，參與者很可能會問起超出當前選中對話上下文的事情。與其把所有轉錄記錄統統塞進父對話，`search_history` 工具選擇把檢索任務委託給一個子代理。在 Pi Durable 中，子代理本質上就是一段普通的對話，歸屬於建立它的那個工具任務。

這個子代理會檢索所有頂層對話中的使用者訊息和助手訊息，也包括髮起檢索的這段對話裡更早的訊息。它不能檢索自己的對話，也不能檢索先前檢索所生成的訊息，從而避免檢索摘要反過來成為日後檢索的證據來源。

```text
Parent conversation
    │ search_history(question)
    ▼
Durable tool task
    │ owns
    ▼
Child conversation
    │ search_conversations
    ▼
Final answer returned to parent
```

![子代理跨對話檢索歷史記錄的演示截圖](/images/translations/pi-durable-on-cloudflare/search-poster.webp)

*子代理擁有自己獨立的對話，並在同一個工作階段內的所有其他對話中進行檢索。圖示為原文演示影片封面截圖，可在[原文頁面](https://earendil.com/posts/pi-durable-on-cloudflare/)線上觀看，或直接[檢視 MP4 原影片](https://earendil.com/static/posts/pi-durable-on-cloudflare/search.mp4)。*

這個工具被標記為可安全重跑（replay-safe），因此如果 Durable Object 在呼叫途中被逐出，Pi 會在下次啟動時重新執行它，而不是直接向模型報錯說呼叫中斷了：

```ts
const childId = await api.commit(async (tx) => {
  // Reuse the original child if this tool task is replayed.
  const existing = (
    await tx.scanConversations(
      { ownerTaskId: api.taskId },
      1,
    )
  ).items[0];

  if (existing !== undefined) return existing.id;

  const child = await tx.createConversation({
    ownership: {
      kind: "task",
      taskId: api.taskId,
    },
  });

  await configure(tx, child.id, {
    extensions: [conversationSearchExtension],
    tools: [searchConversationsTool],
  });

  return child.id;
}, context);

// Let the interface link from the parent tool call to its subagent.
await api.details({ conversationId: childId }, context);

const child = await api.conversation(childId, context);
if (child === undefined) {
  throw new Error(`Search conversation ${childId} is missing`);
}

const submission = await child.submit(
  {
    type: "input",
    content:
      `Answer this question using search_conversations: ${question}\n\n` +
      "Try a few relevant terms. Reply briefly, cite conversation IDs, " +
      "and say so if nothing relevant was found.",
    requestId: `search-history:${api.taskId}`,
  },
  context,
);

const settled = await submission.wait(context);
if (settled.status !== "done" || settled.type !== "input") {
  throw new Error(`History search did not answer: ${settled.status}`);
}

const answer = await api.commit(
  (tx) => tx.entry(AssistantEntry, settled.answer),
  context,
);

return {
  output: [{
    type: "text",
    text: messageText(answer?.model?.[0]),
  }],
  details: { conversationId: childId },
};
```

歸屬關係賦予了子對話一個持久身份。即使工具被中途打斷並重放，它也能重新找到當初那個任務建立出來的子對話，接著往下執行。

`search_conversations` 是交給這個子代理的唯一工具；在這份示例實現中，它刻意只做了簡單的子串匹配。原始匹配片段和中間的工具呼叫全都隔離在子代理對話內部，父對話只會收到最終整理好的回答。

## 本地執行

你需要 Node.js 22.19 或更高版本、pnpm 11，以及一個 OpenAI API Key。克隆示例倉庫、安裝依賴並複製示例環境變數檔案：

```sh
git clone https://github.com/earendil-works/pi-durable-cloudflare.git
cd pi-durable-cloudflare
pnpm install
cp .dev.vars.example .dev.vars
OPENAI_API_KEY=your-key
pnpm dev
```

建立一個工作階段，在另一個瀏覽器視窗中開啟它的 URL，然後試試下面這組步驟：

1. 在第一段對話中說：“We decided to use PostgreSQL for the event store.”（我們決定用 PostgreSQL 作為事件儲存。）
2. 建立另一段對話。
3. 提問：“What did we decide about the event store?”（關於事件儲存，我們之前做了什麼決定？）
4. 從側邊欄開啟檢索子代理，檢視它執行過的搜尋過程。
5. 讓 Agent 在兩分鐘後查詢天氣，然後關掉瀏覽器，等超過預定時間後再重新開啟頁面。

請注意，這個演示專案特意沒有加入身份認證。

## 使用 Pi Durable 構建應用

這個示例有意保持小巧，但它完整展示了 Pi Durable 的核心能力：持久化工作階段、可插拔儲存、長期執行與定時任務，以及子代理。

現在就可以基於 Pi Durable 開始構建你自己的 Agent。我們非常期待聽到你的想法，也想看看你會拿它做出什麼東西。

- [示例倉庫（`earendil-works/pi-durable-cloudflare`）](https://github.com/earendil-works/pi-durable-cloudflare)
- [Pi Durable 釋出介紹](/zh-TW/translations/pi-durable)
- [Cloudflare Durable Objects](https://developers.cloudflare.com/durable-objects/)
- [Durable Object Alarms（鬧鐘）](https://developers.cloudflare.com/durable-objects/api/alarms/)
- [WebSocket Hibernation（WebSocket 休眠）](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)

::: info 譯者說明
本文為 Earendil Engineering 原文的完整中文譯文，保留全部程式碼示例、架構圖及英文程式碼註釋。原文中的四段 MP4 演示影片在本頁以官方高畫質封面截圖配譯文圖注展示，並提供原文頁面與原影片直鏈供隨時觀看。中文譯文及適配部分經授權按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hant) 釋出；英文原文版權歸 Earendil 所有。如有歧義，請以[英文原文](https://earendil.com/posts/pi-durable-on-cloudflare/)為準。
:::

## 繼續閱讀

- [英文原文：Pi Durable on Cloudflare](https://earendil.com/posts/pi-durable-on-cloudflare/)
- [上一篇：主題千千萬，這一個屬於你](/zh-TW/translations/system-theme)
- [下一篇：Radius](/zh-TW/translations/radius)
- [返回：官方授權譯文目錄](/zh-TW/translations/)
