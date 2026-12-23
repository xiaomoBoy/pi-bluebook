---
title: Radius：Pi 原生推理、会员与 MCP 接入指南
description: 理解 Earendil 官方可选服务 Radius 的定位、会员与按量计费、虚拟模型、重写与路由规则、Radius MCP、BYOK、组织预算及零锁定退出路径。
prev:
  text: 3. 登录与模型设置
  link: /guide/connect-model
next:
  text: 选学 · Pi Durable 持久化框架
  link: /guide/pi-durable
---

<span class="library-status">选学专篇 · RADIUS</span>

# Radius：Pi 原生推理、会员与 MCP 接入指南

在 Pi `1.11.0` 中输入 `/login`，菜单最上方会出现带 `✦` 标记的 `Radius`，选中后第一项就是 `Sign in with Radius`。很多初学者看到这里会先停下来问一句：用 Pi 必须注册 Radius 吗？

**不需要。** Pi CLI 本体是 MIT 协议开源、模型中立的本地 Agent Harness；Radius 是 Pi 开发公司 Earendil 提供的**可选付费商业服务**，用来承接需要持续运维成本的延伸能力——包括多模型推理网关、产物托管、团队预算管控，以及为 Pi Roam 提供远程连通。

**哪些人可以直接跳过本页：**

- 你已经拥有可用的官方按量 API Key，或已持有 Pi 支持的 [10 类主流订阅](/guide/connect-model)之一；
- 你以个人本地终端开发为主，暂时不需要服务端统一路由、请求裁剪或团队预算治理。

满足以上两点，直接回到[从练习目录开始](/guide/ready-to-work)继续主线课程即可；日后需要评估多模型网关或团队接入时再回来查阅。

::: info 编辑中立与核验范围 · 2026-12-23（Pi `1.11.0`）
- **独立与零利益关系**：Radius 是 Earendil（PBC）的可选付费产品，不是学习或使用 Pi 的必要条件。蓝皮书与 Earendil / Radius 没有任何赞助、返佣、推荐分成或商业合作；本页全部外部链接直连官方页面（[docs.earendil.com/radius/latest](https://docs.earendil.com/radius/latest) 与 [radius.earendil.com](https://radius.earendil.com/)）。
- **透明核验分界**：CLI 行为与本地命令（`pi auth login/logout/check`、`pi mcp list`、页脚 `(sub)` / `(payg)` 状态栏标识逻辑）均在 `Pi 1.11.0` 环境核验；付费会员档位、控制台规则、计费条款与 Radius MCP 付费工具则整理自 `2026-12-23` 时的官方 Radius 文档。蓝皮书未购买付费会员，也不做商业性价比横评。
:::

## 四条模型接入路线对比

判断要不要引入 Radius，最稳妥的方法是把它放回 Pi 的四条接入路线里一起比较：

| 路线 | 凭据与计费方式 | 适合谁 | 引入便利与需要留意的边界 |
| --- | --- | --- | --- |
| 自有官方 API Key | 各厂商按量计费（DeepSeek、Anthropic、OpenAI、Google 等） | 想按实际用量结算、直连上游厂商、减少中间层的个人与团队 | 链路最短、合规责任清晰；多厂商切换与预算上限需自行在各后台分别管理 |
| 10 类受支持订阅 | 订阅账号授权或套餐专用 Key（见[登录与模型设置](/guide/connect-model)） | 已购买对应编程或 AI 套餐、想复用既有额度的读者 | 上手省事；需逐项核对额度上限、超额规则以及数据留存条款 |
| Radius（会员 / PAYG / BYOK） | Earendil 个人会员、组织按量预充值，或自带厂商 Key（BYOK） | 希望统一调用多类模型、需要团队虚拟模型、请求裁剪、预算限额或托管 MCP 的用户 | 带来统一网关、路由/重写与组织治理；**代价**是在 Pi 与底层模型之间多了一层托管网关与 OpenRouter 基础设施，企业需先审核隐私与留存条款，且赠送额度比例可能随条款调整 |
| 本地模型（`llama.cpp`） | 自有硬件推理，无云端按 Token 计费 | 强调离线运行、完全不出本机或实验开源权重的场景 | 数据完全留在本地；受限于显存与算力，复杂编程任务的模型质量与速度取决于硬件 |

选型没有标准答案：只需要一把直连 API Key 时，增加一层商业网关只会平添外部依赖；需要跨模型统一治理、请求脱敏裁剪或团队预算刹车的场景，Radius 才值得评估。

## 核心能力速览

Radius 当前以推理层为起点，把部分团队与长链路能力延伸到 Pi 之外的托管控制面。下面只讲清关键机制与边界，不展开完整 API 开发教程。

### 1. Radius Inference 与 5 类模型目录

Radius Inference 与 **OpenRouter** 合作构建，面向 Pi 原生接口协议（`pi-messages`、`pi-decision`、`pi-image`），目录涵盖 5 类模型：

1. **专有语言模型**：由 Earendil 筛选的主流前沿闭源对话与编程模型。
2. **开源权重模型**：付费调用路径默认启用 **ZDR（零数据留存）**。
3. **免费模型 `recursive/flint`**：面向低门槛体验的免费语言模型。**重要边界：`recursive/flint` 的对话数据会用于模型训练且非 ZDR**，不要向它发送保密源码、客户数据或私有凭据。
4. **决策模型**：如 `jev`、`clef`、`gpt-6-luna-decisions` 等轻量分类/判定模型，在 Pi 中通过 Codemode 的 `models.classify()` 调用。
5. **图像模型**：在 Pi 中通过 Codemode 的 `models.generateImages()` 调用。

在 `Pi 1.11.0` 中，当你使用 Radius 且既未恢复旧会话、也未在本地保存固定默认模型时，Pi 会查询 Radius 为当前账户推荐的默认模型；如果离线或查询不可用，则回退到 `deepseek-v4.1-flash`。

### 2. BYOK（自带密钥）

持有有效个人会员或组织 PAYG 账户的用户，可以在 Radius 控制台的 **Providers** 页面接入自己原有的 Anthropic、OpenAI、Google 或兼容厂商 API Key。

- **费用边界**：Radius 对 BYOK 转发**零收费**，实际推理账单仍直接由你的底层模型厂商结算。
- **保留能力**：即便走自有 Key，你依然可以在这一层继续使用 Radius 的虚拟模型、Rewrite/Routing Rules 与 Insights 用量分析。

### 3. 虚拟模型、Rewrite Rules 与 Routing Rules

::: warning 重要迁移说明：`balanced` 已于 Pi `1.9.1` 退役
早期资料中常见的内置虚拟模型 `balanced` 已于 **`Pi 1.9.1`（2026-12-10）** 正式退役，请勿再在配置或脚本中引用它。现在应由个人或组织在 Radius 后台自行创建自定义虚拟模型（例如团队共用的 `default`），随时调整背后的真实模型而不必让每位成员修改本机配置。

同时要区分两类虚拟模型：**Radius 虚拟模型**在服务端解析并可在组织内共享；而 Pi 本地扩展通过 `pi.registerVirtualModel()` 注册的是客户端虚拟模型，仅在当前本机扩展环境生效。
:::

发往 Radius 虚拟模型的每次请求都会顺序经过 **5 步流水线**：

1. **权限校验**：核对当前成员或服务账户的访问权限、组织隐私策略与预算状态。
2. **`Maximum thinking level` 封顶**：若策略设置了最高思考档位，超出的档位会被自动压回上限。
3. **Rewrite Rules（上下文裁剪与脱敏）**：在内容送往底层模型前先做清洗。Radius 内置 **3 条针对 `bash` 输出的压缩规则**——`compact_git_diff`、`compact_git_status`、`compact_grep`，用来裁掉冗长的无用输出；如果某条命令必须保留完整原文，可在命令前加 `RADIUS_NO_PROCESS=1` 临时跳过。也支持编写自定义 JS 沙箱规则进行字段脱敏或裁剪。该阶段采用 **fail-closed（失败关闭，返回 HTTP 503）** 设计：规则异常时宁可中止请求，也绝不静默绕过把未脱敏内容发给模型。
4. **Routing Rules（路由决策）**：决定请求落到哪个物理模型，支持 `Static`（静态映射）、`Decision` / `classify_route`（调用轻量决策模型按任务特征分流）以及自定义 JS 沙箱规则。
5. **物理模型执行**：将处理后的请求转发给目标底层模型或对应的 BYOK 厂商凭据。

### 4. Radius MCP（`https://radius.pi.dev/mcp`）

执行 `pi auth login radius` 完成认证时，Pi 会自动把 Radius 托管 MCP 服务器（`https://radius.pi.dev/mcp`）写入本机的 `~/.pi/agent/mcp.json`。它把四类能力带入会话：

- **Parallel 网页搜索**：默认关闭，需由组织管理员在后台开启。其中 **Fast** 档对有效会员免费，但**不满足 ZDR**；**Fast ZDR** 与 **Advanced ZDR** 按次计费并满足零数据留存，涉及敏感查询前务必分清档位。
- **Artifacts（产物托管）**：托管 HTML、Markdown、Mermaid 图表、CSV、asciinema 录屏以及导出的 Pi 会话页面；可见性分为 `Private`、`Org`、`Public` 三级，默认保留 **90 天**、最长可设为 **365 天**。
- **Insights（用量洞察）**：每小时刷新一次的成本、Token 与模型使用分布统计。
- **组织控制面**：允许有相应权限的成员直接通过工具查询或管理部分组织配置。

### 5. 会话分享（`/share`）与 Radius Roaming

- **会话分享目标**：Pi 的 `/share` 命令受设置项 `sessionShareDestination` 控制，可选 `auto`、`gist` 或 `radius`，决定将只读会话发往 GitHub Gist 还是 Radius 托管。**切勿分享任何包含 API Key、内部令牌、隐私信息或敏感本地路径的会话。**
- **Radius Roaming**：为多人协作环境 [Pi Roam](/guide/pi-roam) 提供免公网入站端口的远程访问与会话分享通道（Public Alpha 阶段免费）。关于架构边界与安全限制，请直接阅读[选学 · Pi Roam](/guide/pi-roam)。

## 运行架构：本地执行与可选 Radius 层

理解下面这张图，就能看清为什么“用不用 Radius”不会改变 Pi 的本质：你的项目文件、终端命令执行和本地 Session 始终留在你控制的设备上；Radius 只是外接的推理网关、托管 MCP 与远程连通层，随时可以拔掉或替换成其他 Provider。

<div class="concept-diagram"><img src="/images/diagrams/pi-roam-radius-architecture.svg" alt="Pi Roam 与 Radius 运行拓扑：本地数据与执行保留在自有设备，Radius 作为可选可替换的推理、MCP 与远程连通层" loading="lazy"></div>

*图解：代码、工具执行与本地 Session 留在自有设备，Radius 作为可选可替换的推理、MCP 与远程连通层。手机阅读时可左右滑动，或[打开原图](/images/diagrams/pi-roam-radius-architecture.svg)放大查看。*

## 计费机制、状态栏可见性与隐私边界

以下计费档位、手续费与赠送机制核验于 **`2026-12-23`**，**仅用于理解计费结构，不构成固定长期价格承诺**；任何付款或充值操作前，请先直接核对 [radius.earendil.com](https://radius.earendil.com/) 当期页面条款。

### 个人会员（Memberships）与组织按量付费（PAYG）

| 维度 | 个人会员（Memberships） | 组织按量付费（PAYG） |
| --- | --- | --- |
| 归属与共享 | 严格个人专属，不可跨成员共享，也不支持绑定 Service Account | 归属组织，团队成员与后台服务账户可共用预付余额 |
| 结算与手续费 | 按月订阅，无额外支付手续费；当月未用完额度**按月重置、不结转** | 模型按底层原价计费（零加价）；通过 Stripe 充值收取 **4.5% + $0.30** 手续费 |
| 档位与赠送参考（`2026-12-23`） | 4 档示例：Light $15 / Pro $35 / Heavy $95 / Max $195；当前每 $5 赠 $1 免费额度（条款与比例可能调整） | 每消耗 $1,000 已购 PAYG 额度获赠 $100 免费额度（赠送额度有效期 1 年，以官方当期条款为准） |
| 预算管控与自动化 | 不受组织 Budget 限制；面向个人日常交互使用 | 支持按全组织或分组设置 **5 小时 / 日 / 周 / 月 Budgets**，并支持 **Service Accounts** |

**Service Accounts（服务账户）** 专门用于自动化流水线或基于 Pi Durable 长期运行的后台 Agent：它没有网页控制台登录权限，拥有独立的 API Key 与成本核算，且不会因为某位同事离职而失效；配合组织按小时/按日 Budget，可在脚本循环失控前自动刹车。

### `Pi 1.11.0` 的费用可见性护栏

- **实时计费池标识**：Pi 会读取响应头 `x-radius-credit-pool`，在底部状态栏的预估费用旁实时显示 **`(sub)`**（当前消耗个人会员额度）或 **`(payg)`**（当前消耗组织按量余额）。
- **切入 PAYG 即时告警**：同一模型在对话中途若因会员额度耗尽切入 PAYG 计费池，Pi 会在切换瞬间立即弹出告警，不等本轮流式输出结束。
- **手动固定模型习惯**：打开 `/model` 选中目标模型后按 **`Ctrl+S`** 保存为本地默认模型，可以避免后续启动因推荐默认模型变化而产生预期之外的费率波动。

### 隐私、模型训练与 ZDR 边界

- **平台不训练声明**：Radius 官方声明自身**绝不使用用户对话内容训练模型**。
- **逐模型核查与一键 ZDR 过滤**：Radius 的 **Model Catalog** 对每个底层模型逐一标明是否用于训练及是否支持 ZDR。组织管理员可在控制台的 **Privacy** 页面一键开启限制，仅允许调用 ZDR 模型——开启后也会同步拦截非 ZDR 路径（包括免费模型 `recursive/flint`）。

## 实操路径：只读检查 → 可选接入 → 随时退出回退

下面严格区分执行位置：带 `pi` 前缀的命令输入在**普通终端**；斜杠开头的 `/login`、`/model`、`/mcp`、`/logout` 输入在 **Pi 底部编辑区**。

### 1. 不注册、不付费先做只读检查（普通终端）

在决定是否注册之前，先检查本机当前状态；这两条命令只读不写，不会发起付费调用：

```bash
pi auth check --provider radius
pi mcp list
```

未接入 Radius 时，`pi auth check --provider radius` 会输出 `not_ready`（退出码为 `1`）；`pi mcp list` 用来核对当前是否登记了 `radius` MCP 服务器。

### 2. 可选接入（仅当你决定试用时执行）

根据环境任选一种入口即可，不要在命令行历史、项目文件或截图中暴露任何真实密钥：

- **普通终端登录**（推荐，自动完成 OAuth 并把 `https://radius.pi.dev/mcp` 写入 `~/.pi/agent/mcp.json`；SSH 或无桌面浏览器环境加 `--no-browser`）：

```bash
pi auth login radius
```

- **Pi 交互内登录**：在 Pi 底部编辑区输入 `/login`，选择顶部的 `✦ Radius` → `Sign in with Radius`。
- **自动化 / 服务账户**：通过环境变量 `RADIUS_API_KEY` 注入凭据。

### 3. 核对模型、计费标识与一次无工具连通测试（Pi 编辑区）

登录返回 Pi 后，按顺序完成三项确认：

1. 输入 `/model` 选择明确模型，必要时按 `Ctrl+S` 保存为默认，并检查底部状态栏已出现模型名与 `(sub)` 或 `(payg)` 标识。
2. 输入 `/mcp` 核对 `radius` 服务连接状态及当前开放的工具清单。
3. 提交一句无工具连通测试，确认没有额外文件或命令操作：

```text
只回复“Radius 已连接”。不要读取、创建、修改文件，也不要运行命令。
```

### 4. 随时退出与零锁定回退

离开 Radius 不需要卸载 Pi，也不会影响本机已保存的任何历史会话（完整生命周期管理见[安装以后：更新、退出登录与卸载](/guide/lifecycle-management)）。

先在**普通终端**注销凭据并复核状态（也可先在 Pi 内输入 `/logout` 选择 Radius）：

```bash
pi auth logout radius
pi auth check --provider radius
```

确认第二条命令重新返回 `not_ready`。接着处理自动写入的 Radius MCP：

- **单次启动临时关闭所有 MCP**：运行 `pi --no-mcp`。
- **彻底移除 Radius MCP 条目**：打开 `~/.pi/agent/mcp.json`，删除 `radius` 对应配置并保存，再运行 `pi mcp list` 确认列表中不再包含它。

随后使用 `/login` 或 `pi auth login <provider>` 切回自有官方 API Key、受支持订阅或本地 `llama.cpp`，原有项目目录与历史会话即可继续使用。

## 本篇双轨验收

### 轨道 A · 零付费决策与状态识别验收（不注册 Radius 也可完成）

- [ ] 我能清楚区分 Pi CLI（MIT 开源本体）与 Radius（Earendil 可选付费延伸服务），知道不注册也能完成整本蓝皮书。
- [ ] 我能对照四条路线说明自己的选型依据，并记住了 `recursive/flint` 与 Parallel Fast 非 ZDR、以及 `balanced` 已在 `Pi 1.9.1` 退役。
- [ ] 我已在普通终端运行 `pi auth check --provider radius`，能读懂 `not_ready` 输出，也知道状态栏 `(sub)` 与 `(payg)` 的含义。

### 轨道 B · 可选实操与零锁定退出验收（面向实际试用者）

- [ ] 我已对照官网当期条款核验费用，登录并在 `/model` 固定了目标模型，确认了底部状态栏的 `(sub)` / `(payg)` 标识。
- [ ] 我已用 `/mcp` 核对 Radius MCP 状态，并完成了一次无工具连通测试。
- [ ] 我已确认或演练了零锁定回退：`pi auth logout radius` 后复查回到 `not_ready`，并知道如何通过 `--no-mcp` 或编辑 `~/.pi/agent/mcp.json` 移除 Radius MCP 并切回其他 Provider。

## 来源与下一步

- **回到主线**：[3. 登录与模型设置](/guide/connect-model) · [4. 从练习目录开始](/guide/ready-to-work) · [安装以后：更新、退出登录与卸载](/guide/lifecycle-management)
- **关联选学与文档**：[选学 · Pi Roam](/guide/pi-roam) · [官方授权译文：Radius](/translations/radius) · [Pi 1.5–1.11 更新要点](/releases/pi-1-11) · [FAQ：登录列表顶部的 Radius 是什么？](/reference/faq#what-is-radius)
- **Earendil 官方页面**：[Radius 官方文档（docs.earendil.com/radius/latest）](https://docs.earendil.com/radius/latest) · [Radius 官网与当期价格（radius.earendil.com）](https://radius.earendil.com/)
