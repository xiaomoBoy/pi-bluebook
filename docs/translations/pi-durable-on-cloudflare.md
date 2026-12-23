---
title: Cloudflare 上的 Pi Durable
description: Earendil Engineering 官方文章《Pi Durable on Cloudflare》的完整中文译文，详解如何基于 Cloudflare Durable Objects、嵌入式 SQLite、WebSocket 休眠与 Alarm 闹钟机制构建多人实时、支持定时任务与子 Agent 检索的持久化聊天 Agent。
prev:
  text: 主题千千万，这一个属于你
  link: /translations/system-theme
next:
  text: Radius
  link: /translations/radius
---

<span class="library-status">Earendil 官方授权中文译文 · 16</span>

# Cloudflare 上的 Pi Durable

> - **原文标题**　*Pi Durable on Cloudflare*
> - **作者**　Earendil Engineering `<rfc@earendil.com>`
> - **发布日期**　2026-10-16
> - **原文地址**　[earendil.com/posts/pi-durable-on-cloudflare](https://earendil.com/posts/pi-durable-on-cloudflare/)
> - **授权说明**　经 Earendil 授权改编与翻译（*Adapted and translated with permission from Earendil.*）
> - **译文许可**　[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)

许多 AI Agent 的工作方式都是响应用户请求或其他外部事件，干完手头的活，然后进入漫长的空闲期。为它们全天候开着一台常驻机器不仅浪费算力，费用也会很快居高不下。

Pi Durable 是专为长期运行 Agent 设计的 Harness。你可以阅读[这篇发布公告](/translations/pi-durable)，了解它的核心概念与存储模型。而 Cloudflare Durable Objects 提供的正是有状态对象：空闲时自动关闭，当有请求、WebSocket 消息或闹钟（alarm）到达时再重新启动。

在这篇文章里，我们会构建一个聊天 Agent：把每个会话存放在各自的 Durable Object 中，在单个会话内管理多段对话，能够平稳度过休眠，在预定时间自动唤醒执行定时工作，并借助子 Agent 跨对话检索历史记录。

界面方面我们会走一点九十年代复古风，但既然已经是 2026 年了，我们把它做成多人协作的：多位参与者可以同时连接到同一个聊天会话。

![基于 Pi Durable 构建的多人聊天 Agent 演示截图](/images/translations/pi-durable-on-cloudflare/multiplayer-poster.webp)

*基于 Pi Durable 构建的多人聊天 Agent：对话事件与应用自定义的在线状态更新共用同一条 WebSocket 连接。图示为原文演示视频封面截图，可在[原文页面](https://earendil.com/posts/pi-durable-on-cloudflare/)在线观看，或直接[查看 MP4 原视频](https://earendil.com/static/posts/pi-durable-on-cloudflare/multiplayer.mp4)。*

## 每个 Durable Object 对应一个 Pi 会话

一个 Pi Durable Harness 的作用域就是一个会话（session）。这天然对应到一个按会话 ID 寻址的 Durable Object 实例：它底层基于 SQLite 的存储负责持久化会话数据，Durable Object 可以在空闲时休眠，而它的闹钟机制则能在有待处理工作时将其唤醒。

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

Worker 会生成一个会话 ID，并返回一个可供分享的 URL，客户端通过 WebSocket 连接到该地址。所有打开同一个会话 URL 的人都会连到同一个对象实例；而不同的会话 ID 则路由到彼此状态隔离的不同对象。

## 将 Pi 会话数据持久化到 Durable Object 存储

Pi Durable 对会话存在哪里不做任何预设。如果内置的内存、JSONL 或 SQLite 存储不完全符合你的需求，你可以自带存储后端。其中 SQLite 实现定义了一套与运行时无关的异步数据库接口，不仅自带 Node.js 适配器，也自带 Cloudflare Durable Objects 适配器——通过 `ctx.storage.sql` 接入同步存储 `SqlStorage` API。

```ts
await openDurableObjectSqliteStorage(ctx.storage)
```

如果你的实现需要自己编写 SQLite 适配器，或者对接其他存储后端，可以用 Pi Durable 提供的一致性测试套件（conformance suite）来验证其行为是否正确。它兼容任何支持 Vitest 或 Jest 接口的测试运行器。对于 Durable Object，可以搭配 [Cloudflare Workers Vitest 集成](https://developers.cloudflare.com/workers/testing/vitest-integration/)使用：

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

## 在 Durable Object 启动时打开 Pi

Harness 会随着 `Session` Durable Object 一同初始化。每次对象启动时，Cloudflare 都会执行构造函数：包括首次创建时，以及在休眠或被逐出后、有新请求、闹钟或 WebSocket 消息到达而再次启动时。在初始化完成之前，所有外部事件都会被暂缓处理。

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

这是集成 Harness 所需的最简代码。完整实现还会向客户端实时流式推送任务活动状态，并在创建子 Agent 对话时通知它们。

## 在同一个共享会话中运行多段对话

会话是持久化的边界，但并不意味着它只是一份庞大的单一转录记录。聊天参与者可以在同一个会话里创建多段彼此独立的对话，也可以从某条已提交的用户或助手记录处分叉出新对话。

![在同一会话中创建独立对话与分叉对话的演示截图](/images/translations/pi-durable-on-cloudflare/fork-poster.webp)

*一个会话可以包含多段独立对话，以及在选定消息处共享历史记录的分叉对话。图示为原文演示视频封面截图，可在[原文页面](https://earendil.com/posts/pi-durable-on-cloudflare/)在线观看，或直接[查看 MP4 原视频](https://earendil.com/static/posts/pi-durable-on-cloudflare/fork.mp4)。*

为了避免重复创建（例如在 WebSocket 断线重连后），Harness 会在创建对话的同一次原子提交中，用请求 ID 保存一份回执（receipt）：

```ts
const conversationId = await this.#harness.commit(async (tx) => {
  const doc = await tx.doc(ConversationCommandReceipts, requestId, null);
  if (doc.receipt !== undefined) return doc.receipt.conversationId;

  const conversation = await tx.createConversation({ ownership: { kind: "ownerless" } });
  doc.receipt = { command: "conversation.create", conversationId: conversation.id };
  return conversation.id;
}, BACKGROUND_CONTEXT);
```

创建分叉对话的做法非常相似，区别仅在于新对话会继承父对话截至选定记录之前的历史：

```ts
const fork = await tx.forkConversation(parentConversationId, entryId, {
  ownership: { kind: "ownerless" },
});
```

当聊天参与者发送消息时，会话会为消息附上显示名称，并将其作为后续提示（follow-up）提交：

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

如果有多人在模型或工具正在运行时同时发来消息，这些消息会进入 Pi 的持久化收件箱，并按顺序逐一得到回复。

### 流式推送持久化对话状态

对于每一个已连接的客户端，会话都会为它当前选中的对话打开 Pi 的事件流。事件流先下发一份原子快照，随后持续推送已提交的转录记录变更、流式输出、工具调用、上下文压缩、重置以及收件箱变化等事件。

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

React 客户端根据这些事件更新当前选中对话的状态，同时利用另一份独立的会话快照来填充侧边栏。

## 休眠后恢复，并在需要工作时唤醒

把消息持久化存下来，只是持久性的一部分。应用还必须能够重建实时视图、恢复被中断的 Pi 任务，并在未来的截止时间准时醒来。

对象进入休眠时，Cloudflare 会替它保持 WebSocket 连接不断开。每条 Socket 上都保存着参与者的用户名以及当前选中的对话，因此对象被唤醒后，就能重新打开对应的 Pi 事件流。如果连接不幸断开，客户端会用同一个请求 ID 重发尚未收到服务端确认的消息，确保任何操作都不会被执行两次。

恢复实时视图之后，会话会检查已持久化的任务集合：将尚未到期的未来截止时间映射到 Durable Object 的闹钟上；对于可以立即执行的任务，调用 `waitForTask()` 启动 Pi 的调度器并等待其结束，随后重新计算下一次闹钟时间。

### 将 Pi 的截止时间映射到 Durable Object 闹钟

这个 Agent 配备了一个 `schedule` 工具，好让它能在稍后采取行动——比如过两分钟再去查一下天气。在幕后，这会转化为一个持久化的 Pi 任务，一直休眠到截止时间到来。

![定时任务持久化并通过 Durable Object 闹钟唤醒执行的演示截图](/images/translations/pi-durable-on-cloudflare/schedule-poster.webp)

*定时指令会被持久化保存，并在之后通过 Durable Object 闹钟恢复执行。图示为原文演示视频封面截图，可在[原文页面](https://earendil.com/posts/pi-durable-on-cloudflare/)在线观看，或直接[查看 MP4 原视频](https://earendil.com/static/posts/pi-durable-on-cloudflare/schedule.mp4)。*

Pi 可以同时跟踪任意多个截止时间，但一个 Durable Object 只有一个闹钟。如果新排期的任务截止时间更早，就会把闹钟向前拨动。每次对象被唤醒时，它都会根据 Pi 中现存的任务重新构建闹钟。对于仍在进行中的工作，系统会设置一个较短的恢复闹钟，这样即便对象中途被逐出，也会很快回来把工作收尾：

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

由于闹钟保证的是至少执行一次（at-least-once），处理函数必须具备幂等性。`#refreshAlarm()` 每次都会完全依据已存储的任务重新推算状态，而稳定的定时请求 ID 则能防止同一条指令被重复提交。

## 使用持久化子 Agent 检索对话历史

当同一个会话里同时存在多段对话时，参与者很可能会问起超出当前选中对话上下文的事情。与其把所有转录记录统统塞进父对话，`search_history` 工具选择把检索任务委托给一个子 Agent。在 Pi Durable 中，子 Agent 本质上就是一段普通的对话，归属于创建它的那个工具任务。

这个子 Agent 会检索所有顶层对话中的用户消息和助手消息，也包括发起检索的这段对话里更早的消息。它不能检索自己的对话，也不能检索先前检索所生成的消息，从而避免检索摘要反过来成为日后检索的证据来源。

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

![子 Agent 跨对话检索历史记录的演示截图](/images/translations/pi-durable-on-cloudflare/search-poster.webp)

*子 Agent 拥有自己独立的对话，并在同一个会话内的所有其他对话中进行检索。图示为原文演示视频封面截图，可在[原文页面](https://earendil.com/posts/pi-durable-on-cloudflare/)在线观看，或直接[查看 MP4 原视频](https://earendil.com/static/posts/pi-durable-on-cloudflare/search.mp4)。*

这个工具被标记为可安全重跑（replay-safe），因此如果 Durable Object 在调用途中被逐出，Pi 会在下次启动时重新运行它，而不是直接向模型报错说调用中断了：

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

归属关系赋予了子对话一个持久身份。即使工具被中途打断并重放，它也能重新找到当初那个任务创建出来的子对话，接着往下执行。

`search_conversations` 是交给这个子 Agent 的唯一工具；在这份示例实现中，它刻意只做了简单的子串匹配。原始匹配片段和中间的工具调用全都隔离在子 Agent 对话内部，父对话只会收到最终整理好的回答。

## 本地运行

你需要 Node.js 22.19 或更高版本、pnpm 11，以及一个 OpenAI API Key。克隆示例仓库、安装依赖并复制示例环境变量文件：

```sh
git clone https://github.com/earendil-works/pi-durable-cloudflare.git
cd pi-durable-cloudflare
pnpm install
cp .dev.vars.example .dev.vars
OPENAI_API_KEY=your-key
pnpm dev
```

创建一个会话，在另一个浏览器窗口中打开它的 URL，然后试试下面这组步骤：

1. 在第一段对话中说：“We decided to use PostgreSQL for the event store.”（我们决定用 PostgreSQL 作为事件存储。）
2. 创建另一段对话。
3. 提问：“What did we decide about the event store?”（关于事件存储，我们之前做了什么决定？）
4. 从侧边栏打开检索子 Agent，查看它执行过的搜索过程。
5. 让 Agent 在两分钟后查询天气，然后关掉浏览器，等超过预定时间后再重新打开页面。

请注意，这个演示项目特意没有加入身份认证。

## 使用 Pi Durable 构建应用

这个示例有意保持小巧，但它完整展示了 Pi Durable 的核心能力：持久化会话、可插拔存储、长期运行与定时任务，以及子 Agent。

现在就可以基于 Pi Durable 开始构建你自己的 Agent。我们非常期待听到你的想法，也想看看你会拿它做出什么东西。

- [示例仓库（`earendil-works/pi-durable-cloudflare`）](https://github.com/earendil-works/pi-durable-cloudflare)
- [Pi Durable 发布介绍](/translations/pi-durable)
- [Cloudflare Durable Objects](https://developers.cloudflare.com/durable-objects/)
- [Durable Object Alarms（闹钟）](https://developers.cloudflare.com/durable-objects/api/alarms/)
- [WebSocket Hibernation（WebSocket 休眠）](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)

::: info 译者说明
本文为 Earendil Engineering 原文的完整中文译文，保留全部代码示例、架构图及英文代码注释。原文中的四段 MP4 演示视频在本页以官方高清封面截图配译文图注展示，并提供原文页面与原视频直链供随时观看。中文译文及适配部分经授权按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans) 发布；英文原文版权归 Earendil 所有。如有歧义，请以[英文原文](https://earendil.com/posts/pi-durable-on-cloudflare/)为准。
:::

## 继续阅读

- [英文原文：Pi Durable on Cloudflare](https://earendil.com/posts/pi-durable-on-cloudflare/)
- [上一篇：主题千千万，这一个属于你](/translations/system-theme)
- [下一篇：Radius](/translations/radius)
- [返回：官方授权译文目录](/translations/)
