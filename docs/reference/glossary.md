---
title: AI 与 Agent 热词表
description: 用人话解释 Pi 学习中反复出现的 31 个 AI、Agent 与 Pi 1.x 核心概念，并连接到对应课程和 FAQ。
prev:
  text: Pi 故障排查手册
  link: /reference/troubleshooting
next:
  text: 文件与工作目录
  link: /guide/files-and-context
---

<span class="library-status">GLOSSARY · 遇到术语时查这里</span>

# AI 与 Agent 热词表

这不是一份追求“大而全”的 AI 百科。本页只解释 Pi 蓝皮书正文、Pi `1.x` 家族演进与学习记录中反复出现、会直接影响使用判断的 31 个词。

每个词先给一句人话解释，再说明它在 Pi 里意味着什么。需要操作时，继续进入对应课程；带有版本和产品边界的说明核验于 **2026-12-23 · Pi 1.11.0**。

## 快速查找

| 认识 Pi 与家族 | 理解会话与安全 | 模型、计费与运行 | 工具与扩展 |
| --- | --- | --- | --- |
| [Pi](#pi) | [Context](#context) | [Agent Loop](#agent-loop) | [Tool / Tool Call](#tool-tool-call) |
| [Pi Coding Agent](#pi-coding-agent) | [Context Window](#context-window) | [System Prompt](#system-prompt) | [Tool Lazy Loading](#tool-lazy-loading) |
| [Coding Agent](#coding-agent) | [Session](#session) | [Token](#token) | [MCP](#mcp) |
| [Agent Harness](#agent-harness) | [Session Tree](#session-tree) | [Prompt Cache](#prompt-cache) | [Codemode](#codemode) |
| [Agent Runtime](#agent-runtime) | [Compaction](#compaction) | [Cache Hit](#cache-hit) | [Skill](#skill) |
| [Pi Durable](#pi-durable) | [Project Trust](#project-trust) | [Provider](#provider) | [Extension](#extension) |
| [Pi Roam](#pi-roam) | [Gondolin](#gondolin) | [Virtual Model](#virtual-model) | [Package](#package) |
| [Chord](#chord) | | [Radius](#radius) | [Sub-agent](#sub-agent) |

## Pi {#pi}

**人话解释：** Pi 是极简 Agent Harness 项目与四产品家族的总称。普通用户日常打开的 Pi CLI（Pi Coding Agent）是它的终端应用，把模型、工具、会话和工作目录连接起来，让模型能处理真实任务。

**在 Pi 里意味着什么：** Pi 既是包含 Pi AI、Pi Durable、Pi CLI 与 Pi Roam 的整个官方生态名字，也是日常对终端产品的简称。说“打开 Pi”“让 Pi 改文件”时，通常是运行 `pi` 命令使用 Pi CLI（Pi Coding Agent）；说到底层 `pi-agent-core` 时，指的是被应用调用的 Agent 运行库。Pi 不是模型，也不自带模型额度；它需要连接 Provider 提供的模型。

**相关：** [Pi Coding Agent](#pi-coding-agent) · [Agent Harness](#agent-harness) · [Pi 到底是什么？](/reference/faq#what-is-pi)

## Pi Coding Agent {#pi-coding-agent}

**人话解释：** Pi Coding Agent（在官方四产品家族中也称 **Pi CLI**）是建立在 Pi 底层组件之上的完整终端应用，也是本书让你安装和启动的那一层。

**在 Pi 里意味着什么：** npm 包 `@earendil-works/pi-coding-agent` 与官方安装器提供 `pi` 命令；它依赖 `pi-agent-core`、`pi-ai`、`pi-tui` 等底层组件，并带有内置工具、会话、MCP/Codemode 与扩展加载能力。平时大家会简称它为“Pi”或“Pi CLI”，但不能把这个可安装的应用与单独的 Agent Core 包画等号；可选的 Skill、Extension 也不是应用本体。它仍然是 Harness，不是负责推理的模型。[官方包列表](https://github.com/earendil-works/pi#all-packages)

**相关：** [Pi](#pi) · [Coding Agent](#coding-agent) · [Pi 和 Pi Coding Agent 有什么区别？](/reference/faq#pi-vs-pi-coding-agent)

## Coding Agent {#coding-agent}

**人话解释：** Coding Agent 是一类以代码和文件任务为主要工作对象的 Agent。它能读取项目、修改文件、执行命令，并根据结果继续调整。

**在 Pi 里意味着什么：** “Coding”不代表只能写程序。整理 Markdown、检查配置、生成表格或运行构建，也可能属于它的工作范围。关键区别是它能调用真实工具影响工作目录，而不只是给出一段聊天答案。因此，权限控制和结果验收比普通问答更重要。

**相关：** [Agent Harness](#agent-harness) · [Tool / Tool Call](#tool-tool-call) · [Pi 和 Claude Code、Codex 有什么区别？](/reference/faq#pi-vs-other-agents)

## Agent Harness {#agent-harness}

**人话解释：** Agent Harness 是包在模型外面的运行系统。它负责准备指令和上下文、提供工具、保存会话，并让模型和工具在一个循环里协作。

**在 Pi 里意味着什么：** 模型决定“下一步想做什么”，Harness 决定模型能看到什么工具、工具怎样执行、结果如何送回，以及对话怎样保存。同一个模型放进不同 Harness，可能因为系统提示、工具设计和上下文组织不同而表现不同。Pi 的核心定位正是一个可由用户改造的极简 Harness。

<div class="concept-diagram"><img src="/images/diagrams/pi-harness-overview.svg" alt="Pi 作为 Agent Harness，连接用户目标、模型、工具、项目文件和 Session。" loading="lazy"></div>

*图解：Harness 是模型外面负责组织工作的那一层。手机阅读时可左右滑动，或[打开原图](/images/diagrams/pi-harness-overview.svg)放大查看。*

**相关：** [Agent Loop](#agent-loop) · [System Prompt](#system-prompt) · [什么是 Agent Harness？](/translations/what-is-a-harness)

## Agent Runtime {#agent-runtime}

**人话解释：** Agent Runtime 是让 Agent 实际运行的环境与生命周期层，关注任务状态、执行过程、恢复方式以及怎样被其他程序长期调用。

**在 Pi 里意味着什么：** Pi 具备 Session、RPC、SDK 和可扩展事件等 Runtime 组成部分，但“Agent Runtime”不是当前官方文档中的一个独立成品功能名称。蓝皮书使用这个词，是为了理解 Pi 如何从一次终端交互延伸到可嵌入、可恢复的长期工作方式，不代表启动 `pi` 就自动获得后台常驻、定时任务或无人值守安全保障。

**相关：** [Session](#session) · [Agent Loop](#agent-loop) · [VPS 与长任务](/guide/vps-and-long-running)

## Agent Loop {#agent-loop}

**人话解释：** Agent Loop 是“理解目标 → 选择动作 → 调用工具 → 读取结果 → 决定下一步”的循环。任务完成、遇到错误或需要人做决定时，循环才会停下。

**在 Pi 里意味着什么：** 当 Pi 读取文件后又继续搜索、修改并运行检查，这些连续动作就是循环的一部分。模型并不是一次规划好全部过程；每次工具结果都会成为下一步判断的新输入。循环能带来自主执行，也可能反复试错，所以任务需要明确停止条件和可独立检查的结果。

**相关：** [Agent Harness](#agent-harness) · [Tool / Tool Call](#tool-tool-call) · [安全与验收](/guide/safety)

## System Prompt {#system-prompt}

**人话解释：** System Prompt 是每轮请求中放在较高优先级位置的基础说明，用来告诉模型当前角色、可用工具和通用行为要求。

**在 Pi 里意味着什么：** Pi 刻意保持默认 System Prompt 较短，并允许通过配置和 Extension 调整。项目里的 `AGENTS.md`、`CLAUDE.md` 等上下文文件会继续补充项目要求，但它们不是操作系统权限。System Prompt 变长或频繁变化，也会增加 Context 占用并影响提示缓存前缀。

**相关：** [Context](#context) · [Prompt Cache](#prompt-cache) · [Project Trust 不是沙箱](/guide/safety)

## Token {#token}

**人话解释：** Token 是模型处理输入和生成输出时使用的计量单位。它不等同于汉字或单词，一个词、符号或代码片段可能被拆成不同数量的 Token。

**在 Pi 里意味着什么：** System Prompt、工具说明、对话、文件内容和工具结果都会占用输入 Token，模型回复则产生输出 Token。Token 会影响上下文容量、速度和可能的 API 成本，但“用得少”不等于任务质量高。判断结果仍要回到文件、测试和真实业务状态。

**相关：** [Context Window](#context-window) · [Prompt Cache](#prompt-cache) · [为什么说 Pi 比较省 Token？](/reference/faq#why-pi-uses-fewer-tokens)

## Context {#context}

**人话解释：** Context 是模型在当前这一轮真正收到、能够用来判断的输入集合，包括系统说明、选中的会话历史、文件内容和工具结果。

**在 Pi 里意味着什么：** Session 可以保存完整的树状历史，但当前模型只会收到从会话树中构造出的有效路径，以及 Harness 本轮加入的其他材料。磁盘上存在某个文件，不代表模型已经读过；很久以前说过一句话，也不代表它仍在当前 Context 中。重要约束应落到可重新读取的文件。

**相关：** [Session](#session) · [Context Window](#context-window) · [Context 和 Session 有什么区别？](/reference/faq#context-vs-session)

## Context Window {#context-window}

**人话解释：** Context Window 是模型单次请求能处理的最大上下文范围。System Prompt、历史消息、工具说明、工具结果和预留回复空间都要从这份容量里分配。

**在 Pi 里意味着什么：** 长任务不断加入网页、日志和文件后，会越来越接近窗口上限。窗口大不代表可以无限堆材料；无关内容仍会增加处理时间并干扰判断。接近上限时，Pi 可以进行 Compaction，但真正不能丢的目标、决定和进度应先写入文件。

<div class="concept-diagram"><img src="/images/diagrams/context-session-compaction.svg" alt="Session、项目文件与压缩摘要被 Pi 组装成当前 Context，再发送给模型。" loading="lazy"></div>

*图解：磁盘上保存的历史，不等于这一轮模型收到的全部输入。手机阅读时可左右滑动，或[打开原图](/images/diagrams/context-session-compaction.svg)放大查看。*

**相关：** [Context](#context) · [Compaction](#compaction) · [Context Window 满了会怎样？](/reference/faq#context-window-full)

## Session {#session}

**人话解释：** Session 是 Pi 自动保存的一次工作会话。它记录消息、模型变化、工具调用、压缩摘要和分支结构，让你以后能够继续或回看任务。

**在 Pi 里意味着什么：** Session 默认按工作目录保存在本地 JSONL 文件中，可以通过 `/resume`、`pi -c` 等入口继续。它保存的是会话历史，不是项目文件的版本备份，也不是保证跨项目生效的长期记忆。文件被改坏时，仍要依靠 Git、备份或原始材料恢复。

**相关：** [Session Tree](#session-tree) · [Context](#context) · [Session 与续写](/guide/sessions)

## Session Tree {#session-tree}

**人话解释：** Session Tree 是 Pi 在同一份会话文件里保存多条对话路线的树状结构。回到旧节点继续提问，会长出新分支，而不是覆盖原来的路线。

**在 Pi 里意味着什么：** `/tree` 用来查看和切换同一 Session 内的节点；`/fork` 与 `/clone` 则会创建新的 Session 文件。当前 Context 只沿选中的有效路径构造，不会同时把所有失败分支都发给模型。离开分支时还可以生成摘要，保留其中值得带走的信息。

**相关：** [Session](#session) · [Context](#context) · [Pi Sessions 官方说明](https://pi.dev/docs/latest/sessions)

## Compaction {#compaction}

**人话解释：** Compaction 是在上下文变长时，用摘要替代一部分较早消息、同时保留近期原始内容的机制，从而腾出继续工作的空间。

**在 Pi 里意味着什么：** Pi 会在接近模型窗口限制时自动压缩，也可以通过 `/compact` 手动触发。压缩改变的是后续发送给模型的上下文表示，不会撤销已经写入磁盘的文件；摘要也可能遗漏细节。压缩前先保存目标、范围、完成项和下一步，压缩后再从文件核对。

**相关：** [Context Window](#context-window) · [Session](#session) · [上下文与压缩](/guide/context-and-compaction)

## Prompt Cache {#prompt-cache}

**人话解释：** Prompt Cache 是模型服务对重复提示前缀的复用机制。连续请求前半部分保持一致时，服务商可能不必每次从头处理全部输入。

**在 Pi 里意味着什么：** 稳定的 System Prompt、工具定义和追加式会话有利于复用前缀；切换模型、改变工具、改走分支或执行压缩，都可能改变可复用部分。是否支持、保留多久、怎样计费由 Provider 和模型决定，Pi 只能展示它收到的用量信息。

**相关：** [Cache Hit](#cache-hit) · [System Prompt](#system-prompt) · [提示缓存入门](/guide/prompt-caching)

## Cache Hit {#cache-hit}

**人话解释：** Cache Hit 表示当前请求有一部分输入成功复用了已有缓存。它描述“重复计算省下了多少”，不是给回答质量打的分数。

**在 Pi 里意味着什么：** 高命中可能降低延迟或输入成本，但输出仍可能漏项；低命中也可能只是刚换模型、刚压缩或缓存已过期。不同 Provider 返回的缓存字段并不统一，界面没有显示命中数据也不必然是故障。任务是否完成仍应检查真实产物。

**相关：** [Prompt Cache](#prompt-cache) · [Token](#token) · [为什么缓存命中率比较高？](/reference/faq#why-cache-hit-is-high)

## Tool / Tool Call {#tool-tool-call}

**人话解释：** Tool 是 Harness 提供给模型的外部能力，例如读取文件或执行命令；Tool Call 是模型在某一步选择并调用这个能力的动作。

**在 Pi 里意味着什么：** Pi 当前内置 `read`、`bash`、`edit`、`write`、`grep`、`find`、`ls` 等工具，不同系统和设置下的启用情况可能不同，Extension 也能注册新工具。工具说明会进入 Context，调用结果会送回 Agent Loop。工具越多不一定越好，权限和选择复杂度也会随之增加。

**相关：** [Agent Loop](#agent-loop) · [Extension](#extension) · [Pi 为什么保持少量核心工具？](/reference/faq#why-few-tools)

## Skill {#skill}

**人话解释：** Skill 是按需加载的专项能力包，用说明、脚本、参考资料和资源教 Agent 怎样完成一类任务。

**在 Pi 里意味着什么：** Pi 启动时通常只把 Skill 的名称和描述放入 Context，任务匹配后再读取完整 `SKILL.md`，这叫渐进式披露。Skill 适合固化已经跑通的工作流程，但它不是权限隔离层；Skill 也可能带脚本，或引导 Agent 执行有副作用的操作，使用前仍要审查来源。

**相关：** [Extension](#extension) · [Package](#package) · [Skill、Extension 与 Package](/guide/skills-extensions-packages)

## Extension {#extension}

**人话解释：** Extension 是加载到 Pi 进程中的 TypeScript 扩展代码，可以新增工具、命令、界面和事件处理，也能改变部分运行行为。

**在 Pi 里意味着什么：** 当文字说明不足以实现目标，例如需要拦截危险命令、增加自定义工具或保存扩展状态，才适合考虑 Extension。它以启动 Pi 的当前用户权限运行，能够执行任意代码；项目级 Extension 受 Project Trust 的加载决定影响，但被加载后并不会进入沙箱。

**相关：** [Skill](#skill) · [Package](#package) · [Pi Extensions 官方说明](https://pi.dev/docs/latest/extensions)

## Package {#package}

**人话解释：** Pi Package 是分发容器，可以把 Extension、Skill、提示模板和主题组合起来，通过 npm 或 Git 安装和共享。

**在 Pi 里意味着什么：** Package 解决的是“怎样配送一组资源”，不是新的能力层级，也不是安全容器。安装一个 Package 后，实际加载的可能是可执行 Extension，也可能是会影响 Agent 行为的 Skill。新手应先确认真实需求、检查来源与包含内容，再一次只启用一个最接近问题的资源。

<div class="concept-diagram"><img src="/images/diagrams/skill-extension-package.svg" alt="Skill 负责方法，Extension 负责运行能力，Package 负责打包和分发。" loading="lazy"></div>

*图解：三者不是能力等级，Package 也不是安全容器。手机阅读时可左右滑动，或[打开原图](/images/diagrams/skill-extension-package.svg)放大查看。*

**相关：** [Skill](#skill) · [Extension](#extension) · [插件推荐](/plugins/)

## Sub-agent {#sub-agent}

**人话解释：** Sub-agent 是主 Agent 为一个边界清楚的子任务启动或委派的辅助 Agent，通常拥有独立 Context，并把结果交回主 Agent 合并。

**在 Pi 里意味着什么：** Pi 核心当前不内置 Sub-agent 功能；可以用独立 Session 练习分工，也可以通过 Extension 或第三方 Package 实现自动委派。多个 Agent 会增加模型调用、交接和冲突处理成本。只有子任务能够独立完成、交付格式清楚并有统一验收人时，并行才真正有价值。

**相关：** [Context](#context) · [Agent Loop](#agent-loop) · [子 Agent 如何分工](/guide/subagents)

## Provider（模型服务商） {#provider}

**人话解释：** 实际提供大模型推理接口、认证和计费的服务商，例如 Anthropic、OpenAI、DeepSeek、Google、OpenRouter，或运行在你本机硬件上的 `llama.cpp` 接口。

**在 Pi 里意味着什么：** Pi 本体是开源 Harness，不自带模型也不送额度；必须通过 `/login`、`pi auth login`、环境变量或 `models.json` 接入至少一个 Provider 才能正常对话。不同 Provider 的计费方式、上下文上限、提示缓存和速率限制互不相同，遇到认证失败或 401/429 时要回到对应 Provider 账户核对。

**相关：** [Pi](#pi) · [Radius](#radius) · [登录与模型设置](/guide/connect-model) · [Pi 自带模型吗？](/reference/faq#does-pi-include-models)

## Project Trust（项目信任） {#project-trust}

**人话解释：** Pi 进入某个项目目录时，向你确认“是否信任该项目并允许自动加载其中的项目级设置与扩展”的机制。

**在 Pi 里意味着什么：** 同意信任后，Pi 才会加载当前项目 `.pi/` 目录下的设置、Extension、Skill、Package 与 `.pi/mcp.json`。**Project Trust 不是沙箱**：拒绝信任只决定不加载项目级资源，不会限制 Pi 内置工具的文件与命令权限，也不默认阻止读取 `AGENTS.md` / `CLAUDE.md`（需另加 `--no-context-files`）。处理不可信代码库应使用容器或微虚拟机隔离。

**相关：** [Extension](#extension) · [Gondolin](#gondolin) · [Project Trust 是不是沙箱？](/reference/faq#is-project-trust-a-sandbox) · [权限、隔离与验收](/guide/safety)

## MCP（Model Context Protocol） {#mcp}

**人话解释：** 一套让 Agent 用统一协议接入外部工具、接口与数据源的开放标准。

**在 Pi 里意味着什么：** Pi 从 `0.99.0` 起内置支持 MCP，可通过 `pi mcp add` / `pi mcp list` / `pi mcp login` 和 `/mcp` 管理 `~/.pi/agent/mcp.json` 与 `.pi/mcp.json`。Pi `1.8.0` 提供 `mcp.schema.json` 校验并自动协商 MCP `2026-07-28` 无状态协议；`1.10.0` 起改为非阻塞启动，慢速服务器不再拖慢 Pi 打开。即便支持已相当顺手，仍建议先看 Skill 或现有 CLI 能否解决，确需外部结构化接口时再接入。

**相关：** [Codemode](#codemode) · [Tool Lazy Loading](#tool-lazy-loading) · [Skill 和 MCP 应该怎么选？](/reference/faq#skill-vs-mcp) · [“你说过不要 MCP！”](/translations/you-said-no-mcp)

## Codemode {#codemode}

**人话解释：** 让模型在轻量 JavaScript/WASM 沙箱里写一小段脚本来编排多次工具调用，把循环、筛选和并行组合留在沙箱内部完成，不把大量中间数据灌进对话上下文。

**在 Pi 里意味着什么：** Codemode 运行在 **Harness 侧**（QuickJS WASM 沙箱），状态随 Session 保存而非散落在项目目录中。配置 MCP 后自动加载，也可用 `--tools +codemode` 手动开启。Pi `1.9.0` 起将 `codemode.inlineBudget` 默认设为 **`0`**，不再预先把大段工具签名塞入提示词，脚本改用 `api()` 按需发现接口；`1.11.0` 还允许在 `models.json` 中为任意 Provider 声明 `classifier` 与 `image` 类型模型供脚本调用。

**相关：** [MCP](#mcp) · [Tool Lazy Loading](#tool-lazy-loading) · [Pi 为什么又接纳了 MCP](/journey/pi-mcp-codemode) · [Pi 1.5–1.11 更新要点](/releases/pi-1-11)

## Virtual Model（虚拟模型） {#virtual-model}

**人话解释：** 给一个或多个底层真实模型起一个稳定的逻辑别名，让个人或团队在设置、脚本和工作流里引用这个名字，而不必把具体型号硬编码到各处。

**在 Pi 里意味着什么：** 个人或团队可以在配置或 Radius 控制台中定义虚拟模型别名（例如定义团队 `"default"` 别名指向当前主推模型，日后升级模型时只改一处映射），还可配合 **Routing（路由）与 Rewrite（上下文裁剪/改写）规则** 按成本、条件或输入规则动态分发请求。需要特别注意：**Radius 早期提供的内置 `balanced` 虚拟模型已在 Pi `1.9.1` 中退役**，不要再照搬旧教程里的 `balanced` 写法，应直接选定具体模型或使用自己维护的别名。

**相关：** [Provider](#provider) · [Radius](#radius) · [Radius 选学专篇](/guide/radius) · [Pi 可以使用哪些模型？](/reference/faq#which-models) · [Pi 1.5–1.11 更新要点](/releases/pi-1-11)

## Tool Lazy Loading（工具延迟加载 / `tool_search`） {#tool-lazy-loading}

**人话解释：** 不在开场就把几十上百个工具的完整说明一次性塞进提示词，而是等任务真正需要时，让模型通过 `tool_search` 搜索并按需加载对应工具。

**在 Pi 里意味着什么：** 接入多个 MCP 服务器或大量扩展工具时，全量工具定义会迅速挤占 Context Window 并破坏提示缓存前缀。Pi 允许将工具配置为延迟加载，只向模型暴露轻量搜索入口 `tool_search`，找到后再加载具体工具，且在 `/resume` 和 `/reload` 后保持已加载状态。它与 Codemode 的 `api()` 动态发现共同支撑了 Pi“小默认上下文 + 按需扩展”的设计。

**相关：** [Tool / Tool Call](#tool-tool-call) · [MCP](#mcp) · [Codemode](#codemode) · [Pi 为什么保持少量核心工具？](/reference/faq#why-few-tools)

## Pi Durable {#pi-durable}

**人话解释：** 面向开发者的持久化 Agent 执行框架，把对话、工具调用和任务检查点持续写入存储，进程崩溃或重启后可以从断点恢复。

**在 Pi 里意味着什么：** Pi Durable（`@earendil-works/pi-durable`）是官方四产品家族中的持久化执行层，支持内存、SQLite、JSONL 等后端及 Cloudflare 等云端持久化部署；Pi `1.11.0` 新增的 **Durable Codemode Parking** 还支持让等待外部调用的 Codemode 脚本挂起并在恢复后继续。它面向长期运行的 Agent 应用开发，也是 Pi Roam 的底座，**不替代终端里的 Pi CLI**。

**相关：** [Pi](#pi) · [Pi Roam](#pi-roam) · [Agent Runtime](#agent-runtime) · [Pi Durable 入门专篇](/guide/pi-durable)

## Pi Roam {#pi-roam}

**人话解释：** Earendil 基于 Pi Durable 和实时同步引擎 Chord 构建的开源、Web 优先、支持多人协作的 Agentic OS。

**在 Pi 里意味着什么：** Pi Roam 于 2026 年 12 月 21 日开放 Public Alpha，主打浏览器访问、多人共同参与同一持久化会话、插件自扩展与跨设备接续，数据留在你掌控的机器上，当前公测版**不自带宿主机运行时沙箱**。Earendil 官方明确表示 **Pi Roam 不会替代 Pi CLI**；对希望在本地建立可控工作流的初学者，依然应从 Pi CLI 入手。

**相关：** [Pi Durable](#pi-durable) · [Chord](#chord) · [Pi Coding Agent](#pi-coding-agent) · [Pi Roam 选学专篇](/guide/pi-roam) · [Pi CLI 和 Pi Roam 有什么区别？](/reference/faq#pi-cli-vs-roam) · [Pi Roam 官方译文](/translations/pi-roam)

## Chord {#chord}

**人话解释：** Earendil 打造的跨进程分布式对象运行时与实时同步底座（`@earendil-works/chord`），让多个进程、客户端与插件在不损坏状态的前提下共享并实时同步结构化对象。

**在 Pi 里意味着什么：** Chord 同时支撑 **Pi Durable** 与 **Pi Roam** 的底层对象模型，核心机制包括：带版本演进的 **Schema 契约**、事务式 **JSON Delta** 增量同步、持久化 **SQLite 存储**、基于 **Principals 的细粒度访问控制列表（ACL）**，以及支持在线更新的**插件热重载**。正因底层有 Chord 托底，Pi Roam 才能允许 Agent 随时编写和修改上层插件，同时保持多人并发读写的数据一致性与对象级权限边界。

**相关：** [Pi Roam](#pi-roam) · [Pi Durable](#pi-durable) · [Pi Roam 选学专篇](/guide/pi-roam) · [Pi Roam 官方译文](/translations/pi-roam)

## Radius {#radius}

**人话解释：** Earendil 推出的可选付费服务，提供托管推理、会员额度、零手续费 BYOK、会话分享以及 Roaming / MCP 扩展能力。

**在 Pi 里意味着什么：** 在 `/login` 列表顶部可以看到 Radius 入口，也可在终端执行 `pi auth login radius` 登录并自动配置 Radius MCP。登录后底部状态栏会显示 `(sub)`（会员订阅）或 `(payg)`（按量计费）以提示计费模式；除托管推理外，Radius 支持**零手续费 BYOK（自带 Provider API Key）**，并可在控制台配置**虚拟模型与 Routing / Rewrite 路由改写规则**。**Radius 完全可选**：Pi 本体保持 MIT 开源与模型中立，不使用 Radius 同样可以通过官方 API Key、本地模型或受支持的订阅方案完整使用 Pi。

**相关：** [Provider](#provider) · [Virtual Model](#virtual-model) · [Radius 选学专篇](/guide/radius) · [登录列表顶部的 Radius 是什么？](/reference/faq#what-is-radius) · [Radius 官方译文](/translations/radius)

## Gondolin {#gondolin}

**人话解释：** 基于 Linux 微虚拟机（microVM）的轻量级沙箱环境，用来把 Agent 的命令执行与文件访问真正限制在独立操作系统边界内。

**在 Pi 里意味着什么：** Pi 在 `1.5.0` 移除了早期仓库自带的原生 `sandbox/` 示例，官方改推荐结合 **Gondolin** 等真正的系统级沙箱完成隔离。与只管“是否加载项目资源”的 Project Trust 或同进程权限插件不同，Gondolin 为运行不可信项目、自动化脚本和无人值守任务提供了操作系统层的硬隔离。

**相关：** [Project Trust](#project-trust) · [Project Trust 是不是沙箱？](/reference/faq#is-project-trust-a-sandbox) · [权限、隔离与验收](/guide/safety) · [Pi 1.5–1.11 更新要点](/releases/pi-1-11)

## 本页依据与维护边界

- [Pi 官方网站](https://pi.dev/)
- [Pi 使用说明](https://pi.dev/docs/latest/usage)
- [Pi Sessions](https://pi.dev/docs/latest/sessions)
- [Pi Compaction](https://pi.dev/docs/latest/compaction)
- [Pi Skills](https://pi.dev/docs/latest/skills)
- [Pi Extensions](https://pi.dev/docs/latest/extensions)
- [Pi Packages](https://pi.dev/docs/latest/packages)
- [Pi Security](https://pi.dev/docs/latest/security)
- [Pi 1.5–1.11 更新要点](/releases/pi-1-11)
- [什么是 Agent Harness？](/translations/what-is-a-harness) · [Radius 官方译文](/translations/radius) · [Pi Roam 官方译文](/translations/pi-roam)
- [98 条推文学习目录](/tweets/)

本页不维护模型清单、价格或短期插件状态。正文与版本演进出现新概念时，先判断它是否会反复影响理解，再决定是否加入，不为了凑齐 AI 百科而盲目扩张。
