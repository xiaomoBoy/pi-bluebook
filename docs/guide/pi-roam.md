---
title: Pi Roam：从终端走向多人协作的 Agent OS（Public Alpha）
description: 理解开源多人协作 Agent 平台 Pi Roam 的定位、Chord 与 Pi Durable 架构、环境门槛、无沙箱安全红线、本地安装与停机验证，以及 Radius Roaming 与自建代理边界。
prev:
  text: 选学 · Pi Durable 持久化框架
  link: /guide/pi-durable
next:
  text: 14. 权限、隔离与验收
  link: /guide/safety
---

<span class="library-status">选学专篇 · PI ROAM（PUBLIC ALPHA）</span>

# Pi Roam：从终端走向多人协作的 Agent OS（Public Alpha）

你在终端里用 Pi CLI 改完一个模块，现在想把这段 Agent 会话直接发条链接，拉同事进来一起追查问题；或者合上电脑出门后，想在手机浏览器里接续刚才的任务；甚至想让 Agent 不只输出代码，而是顺手在页面里建一个看板或 3D 预览工具，供大家实时操作。

2026 年 12 月 21 日，Earendil 开源发布了 **Pi Roam（Public Alpha）**——一个运行在你自有硬件上、以 Web 为载体、原生支持多人协作与插件自构建的 Agent 操作系统。**Pi Roam 并不替代 Pi CLI**，二者共享极简与可塑的底层理念，但在形态、门槛和安全边界上完全不同。读完本篇，你不需要立刻安装就能建立清晰认知；若要在隔离环境中尝鲜，也能走通“本地启动 → 只读验证 → 彻底停机”的最小闭环。

::: warning 公开 Alpha 状态、运行门槛与核验范围（2026-12-23）
- **版本定位**：Pi Roam 于 **2026-12-21** 发布 Public Alpha，仍在快速演进；**官方明确说明它不替代 Pi CLI**，且目前尚无成熟的终端界面（TUI）。
- **独立运行门槛**：通过 npm 或源码方式运行要求 **`Node.js >=26.15.1`**（高于 Pi CLI 的 `22.19.0`；官方 `install.sh` 脚本会自带固定版 Node）；访问它的浏览器必须支持 **Navigation API**（**Chrome 102+ / Safari 26.2+ / Firefox 147+**）。
- **平台现状**：macOS 桌面端（`Pi Roam.app`）仅支持 **macOS 26.2+ & Apple Silicon**；Windows 服务器处于实验阶段（`install.ps1` 仅支持首次安装、暂无升级与卸载、不支持 SSH 主机、Vault 密钥以明文靠用户目录 ACL 保护；Windows 桌面端仍在开发中）；Linux / iOS / Android 目前通过浏览器或 PWA 使用。
- **核验透明声明**：本篇依据 2026-12-21 官方发布文章及 `earendil-works/pi` 仓库 `apps/roam` 源码与文档（核验于 **2026-12-23**）整理，用于建立架构认知、安全边界与最小本地路径，**未标为蓝皮书实机压测案例**；动手前请以 [`pi.dev/roam`](https://pi.dev/roam) 当日说明为准。
:::

::: danger 安全红线：尚无运行沙箱，多人共享会放大本地 Shell 风险
- **无内置沙箱**：Pi Roam 当前**没有内置运行沙箱**，Agent 在工作机器上拥有与当前系统用户完全相同的 Shell 与文件权限（与 Pi CLI 相同的 yolo 模式）。
- **最容易误解的边界**：Roam 的 Roles/Ticks（`Viewer` / `Participant` / `Editor` / `Admin`）**只控制 Roam 内部的 Things 对象权限，不能限制 Agent 在宿主机 Shell 里执行什么命令**。
- **共享即放大暴露面**：多人分享链接（含“无需账号直接加入”）意味着协作者的提示词，或共同打开的不可信仓库，都可能触发宿主机 Shell 执行。**Alpha 阶段只应在独立测试机、虚拟机、容器或隔离低权限账户中试用**，远离存有 SSH 私钥、`~/.pi/agent/auth.json` 与生产数据的主力机。
- **关掉浏览器标签页 ≠ 停止服务**：关闭网页后，`pi-roam` 后台进程仍在宿主机继续运行。试完务必回到终端，用 `pi-roam stop` 与 `pi-roam status` 确认服务彻底停止。
:::

## 四条路线怎么选：Pi CLI、VPS/tmux、Pi Durable 与 Pi Roam

在 Pi 产品家族中，底层模型通信库是 **Pi AI**，向上生长出两条持久与交互路线。先对照下面四类方案，判断自己此刻是否真的需要 Pi Roam：

| 路线 | 交互界面 | 多人协作 | 崩溃恢复 | 插件自扩展 | 隔离现状 | 适合谁 |
| --- | --- | --- | --- | --- | --- | --- |
| **Pi CLI（本地终端）** | 原生终端 TUI | 单人本机 | 手动续聊 + `progress.md` | Extension / Skill / Prompt | 无内置沙箱，需自配容器或 Gondolin | 日常本地写代码、改文档的绝大多数学习者 |
| **Pi CLI + VPS / tmux** | 远程 SSH 终端 | 仅靠共享终端，体验简陋 | 断线可重连；进程崩溃不自动续跑 | 同 Pi CLI | 靠远程主机 / 容器 / 专用账户 | 需要连续跑数小时长任务的单人工作流 |
| **[Pi Durable](/guide/pi-durable)（开发框架）** | 无默认 UI（代码库） | 需开发者自行组合 | 任务检查点自动恢复 + Durable Codemode 挂起恢复 | 代码层热替换扩展 | 无内置沙箱，执行环境由应用定义 | 构建长期在线 Bot 或自有 Agent 产品的开发者 |
| **Pi Roam（多人 Web Agent OS）** | Web 浏览器 / PWA / 轻量桌面壳 | 原生多人实时同步、链接直达 | 内置 Pi Durable，自动续跑并保持缓存亲和 | 全插件化，Agent 可现场编写并热上线插件 | **Alpha 尚无沙箱**；角色不限制宿主机 Shell | 想在隔离环境探索多人协作、跨端访问与自建 Agent 应用的进阶用户 |

如果你仍在主线 14 课中打磨个人终端工作流，继续用 Pi CLI 和检查点方法就是最稳的选择；只有当你确实需要跨设备 Web 交互、多人同屏协作或自建工具界面时，再评估 Pi Roam。

## 核心架构：四个部件撑起“本地可控、可自建”的底座

和 [Pi Durable 专篇](/guide/pi-durable) 一样，理解 Pi Roam 不需要啃完整套源码，抓住四个核心部件就能看清它的能力与边界。

<strong>1. Pi Durable（持久执行引擎）</strong>：负责会话持久化与崩溃续跑。任务在推进时保存检查点，支持 Durable Codemode 在等待长操作时挂起与恢复，并尽量保持跨重启的 Prompt Cache 亲和性，减少进程重启后反复重传长上下文的开销。

<strong>2. Chord（`@earendil-works/chord`，分布式对象运行时）</strong>：连接 Roam 的主 Server 进程、每个会话独立的 Worker 进程，以及浏览器端的 `/chord` WebSocket 连接。它通过版本化 Schema 契约、事务增量（JSON Delta）、SQLite 持久化存储、Principals 身份标识与插件热重载机制，保证多人同时查看和操作同一会话时，底层状态不损坏、对象变更实时同步。

<strong>3. Things & Places 与全插件化自构建</strong>：工作空间按 `Global → Project → Session` 形成三层继承结构（Places 承载各类 Things 对象），并由 Roles/Ticks 管理对象级访问。Roam 的内核刻意保持极小，官方默认打包了 **43 个内置插件**——连开箱即用的 `coding` 编程应用本身、`markdown-documents`、`canvas`、运行在沙箱 iframe 里的 `html-widgets`、由 `pi-env` 保活的 `terminals` 以及 `vcs`/`git` 都是插件。

<strong>4. 开放 Web 协议 + 可选联网层</strong>：桌面端只是同一套网页的轻量封装；每个项目、会话和对象都有独立 URL，可直接发给协作者打开，不经过应用商店抽成或封锁。最关键的是主权边界——**对话数据、凭据与实际执行始终留在你掌控的硬件上**，远程连通与推理服务（如 Radius）属于可选、可替换的外部扩展层。

### 认清最关键的两条工程边界

**边界一：Roles/Ticks 管的是 Roam 对象，不是宿主机 Shell。**

| 控制层 | 管得住什么 | 管不住什么 |
| --- | --- | --- |
| **Roles/Ticks**（`Viewer` / `Participant` / `Editor` / `Admin`） | 成员对 `Global → Project → Session` 内 Things 对象的查看、发言、编辑与管理权 | **无法限制 Agent 在工作机器 Shell 里执行任意命令或读写宿主文件** |
| **操作系统隔离**（容器 / 虚拟机 / 独立测试机 / 低权限账户） | 宿主机文件、SSH 密钥、主力 `~/.pi/agent/auth.json` 与生产网络访问面 | 不替代 Roam 内部的多人对象权限分配，需要与 Roles/Ticks 配合使用 |

**边界二：自建插件应走“生成 → 检查与测试 → 热应用”闭环，而不是直接盲信。**

Agent 在 Roam 中扩展功能时，走的是可核验的工程回路，整个过程无需重启服务器：

```text
pi-roam plugin new（创建插件脚手架）
  → 编写插件代码与测试
  → pi-roam plugin check / 运行测试（静态与行为校验）
  → pi-roam apply（校验并热上线，不停机生效）
```

### 运行拓扑与界面示例

<div class="concept-diagram"><img src="/images/diagrams/pi-roam-radius-architecture.svg" alt="Pi Roam 与 Radius 运行拓扑：本地数据与执行保留在自有设备，Radius 作为可选可替换的推理、MCP 与远程连通层" loading="lazy"></div>

*图解：手机阅读时可左右滑动图片，或[打开原图](/images/diagrams/pi-roam-radius-architecture.svg)放大查看。*

![Pi Roam 官方界面示例：Agent 自建的 3D 打印切片预览插件](/images/translations/pi-roam/pi-roam-demo.webp)

*图源：Earendil 官方文章《[Pi 开始漫游](/translations/pi-roam)》（经授权使用）。右侧的 3D 模型预览与尺寸调节滑块，正是 Agent 在会话中现场构建出来的插件界面。*

## 真实数据与配置目录：切勿与 Pi CLI 混淆

排查配置、做备份或彻底清理时，不要把 Pi Roam 的目录与 Pi CLI 的 `~/.pi/agent/` 混为一谈。在已安装环境中，先用 `pi-roam paths` 查看当前实例的真实落盘路径：

| 类别 | 路径规则 | 说明 |
| --- | --- | --- |
| 实例配置目录 | `~/.config/pi/server/<name>` | 服务配置、绑定参数与访问凭据元数据 |
| 共享插件目录 | `~/.config/pi/plugins/` | 跨实例复用的自定义或已安装插件 |
| 实例数据目录（macOS） | `~/Library/Application Support/Pi/pis/<name>` | SQLite 对象库、会话与运行状态 |
| 实例数据目录（Linux） | `~/.local/share/pi/pis/<name>` | 遵循 XDG 规范的持久化数据目录 |

**权限过宽拒启保护**：Pi Roam 在启动时会检查敏感配置与密钥目录的权限；如果目录或文件对同组或其他系统用户可读（权限过宽），服务会**直接拒绝启动**。遇到这类报错不要盲目放宽权限（如 `chmod 777`），而应收紧到仅当前用户可读写（常见 Unix 做法为目录 `700`、密钥文件 `600`）。

## 动手前先过「环境与安全四重门」与最小本地路径

如果你只打算建立概念认知，可以直接跳到[远程访问两条路](#remote-access)。只有当你决定在**隔离环境**里亲自验证时，再按下面四重门逐项放行：

1. **宿主机隔离门**：确认当前处于独立测试机、虚拟机、容器或隔离低权限账户，不含主力 SSH 私钥、`~/.pi/agent/auth.json` 和生产资料。
2. **运行时门槛门**：若走 npm/源码路线，先核对 `node --version` 达到 **`>=26.15.1`**；若走官方 `install.sh` 一键脚本，则使用其自带的固定版 Node。
3. **系统与浏览器门**：确认浏览器为 **Chrome 102+ / Safari 26.2+ / Firefox 147+**（支持 Navigation API）；macOS 桌面端确认满足 **macOS 26.2+ & Apple Silicon**。
4. **先本地、不对外门**：首次运行只监听默认 `127.0.0.1:8799`，先不开反向代理，也不生成外部分享链接。

### 官方安装入口（按环境选一种）

- **macOS 桌面端（Apple Silicon，macOS 26.2+）**：前往 [`pi.dev/roam/download?platform=mac`](https://pi.dev/roam/download?platform=mac) 下载 `Pi Roam.app`。
- **macOS / Linux 一键安装脚本**（自带固定版 Node）：

```bash
curl -fsSL https://pi.dev/roam/install.sh | sh
```

::: tip 独立安装包已知限制（`ERNDL-1375`）
`install.sh` 提供的独立安装包自带固定版 Node，但**未内置 `npm`**。若后续需要加载 `npm:` 来源的插件，请确保系统 `PATH` 中已存在可用的 `npm`。
:::

- **Windows 实验脚本**（仅支持首次安装、暂无升级/卸载、不支持 SSH 主机、Vault 密钥以明文靠用户目录 ACL 保护；Windows 桌面端开发中）：

```powershell
powershell -c "irm https://pi.dev/roam/install.ps1 | iex"
```

- **本机已有 `Node >=26.15.1` 的 npm 方式**：也可以直接安装 `@earendil-works/pi-roam` 包运行。

### 高频命令速查

| 命令 | 作用 |
| --- | --- |
| `pi-roam` | 启动本地服务（默认 `127.0.0.1:8799`）并打印本地 owner 一次性链接 |
| `pi-roam status` / `pi-roam stop` / `pi-roam restart` | 查看后台服务状态、停止后台进程、重启服务 |
| `pi-roam apply` | 校验并热生效配置或新插件，无需重启服务器 |
| `pi-roam paths` / `pi-roam config check` | 打印真实路径 / 检查配置文件合法性 |
| `pi-roam plugin list\|on\|off\|new\|check` | 列出、启停、创建脚手架与检查插件 |
| `pi-roam login --link` / `pi-roam login --radius` | 生成本地登录链接 / 绑定 Radius 账号启用漫游 |
| `pi-roam logout` / `pi-roam restore` | 注销远程认证 / 从备份恢复实例数据 |

### 四步最小本地体验闭环（不对外分享）

以下命令均在**隔离环境的普通终端**执行：

1. **准备独立空目录并自检路径**：新建一个只放测试文本文件的练习目录，执行 `pi-roam paths` 和 `pi-roam config check`，确认配置与数据位置清晰且无报错。
2. **本地启动并打开 `127.0.0.1:8799`**：执行 `pi-roam`。确认输出只绑定在 `127.0.0.1:8799`，复制终端打印的本地 owner 一次性链接到受支持浏览器打开，完成模型凭据配置。
3. **做一次只读交互并验证刷新恢复**：在练习目录中新建会话，只让 Agent 读取测试文本并给出结构化摘要（不执行写操作或外部脚本）。刷新浏览器页面，观察历史记录、项目 URL 与对象状态是否完整保留。
4. **停机并用命令验证进程彻底退出**：关闭浏览器标签页后回到终端执行：

```bash
pi-roam stop
pi-roam status
```

不要凭“网页打不开了”做猜测，必须看到 `pi-roam status` 明确回报服务已停止，才算收尾完成。

::: details 选做：不发送消息，验证社区插件是否生效

终端显示插件已加载，浏览器里的快捷键也能用吗？用社区插件 [Conversation Toolkit](https://github.com/jerrywu001/pi-roam-plugins/tree/main/packages/conversation-nav) 暂存并取回一段草稿，就能验证这一点。

本例只在上述隔离环境中操作，要求 Pi 服务端能调用 npm。若已停机，先按第 2 步重启服务。阅读[官方插件指南](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/writing-plugins.md)并检查插件源码后，在终端执行以下命令。安装时核对插件名为 `wuchao.conversation-nav` 再确认。

```bash
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit@0.1.0
pi-roam plugin list --json
```

1. 在第二条命令的输出里找到 `wuchao.conversation-nav`，检查 `state` 是否为 `loaded`。
2. 打开测试会话，在空输入框里输入「练习草稿 42」，不要发送。按 `Ctrl+S`（Mac 也用 Control），输入框应清空并提示已暂存。
3. 保持输入框为空，再按一次 `Ctrl+S`。原文应回到输入框，聊天记录里没有新增消息。若快捷键无效，先检查插件状态，再点进会话输入框重试。

如果是为本次练习新装的插件，可清空测试草稿后在终端移除它：

```bash
pi-roam plugin remove npm:@wc57242263/pi-roam-conversation-toolkit
```

再查一次插件列表，确认该条目已消失。最后按上文第 4 步停机。本例核验于 2026-12-24，使用 Pi Roam 1.11.0 和插件 0.1.0。
:::

### 常见卡点怎么停下来

| 现象 | 下一步 |
| --- | --- |
| 浏览器白屏或提示接口不支持 | 核对浏览器版本是否支持 **Navigation API**（Chrome 102+ / Safari 26.2+ / Firefox 147+） |
| 启动提示目录或文件权限过宽而拒启 | 按提示收紧 `~/.config/pi/server/<name>` 及敏感文件权限至仅当前用户可读写，切勿放宽权限 |
| 通过 `install.sh` 安装后加载 `npm:` 插件失败 | 对应已知限制 `ERNDL-1375`，确认系统 `PATH` 中有可用的 `npm` |
| npm/源码启动报 Node 版本不兼容 | 升级到 `Node.js >=26.15.1`，或改用自带固定版 Node 的 `install.sh` |
| 关闭网页后再次启动冲突或担心残留进程 | 运行 `pi-roam status` 查看宿主机进程，再用 `pi-roam stop` 彻底停止 |

## 远程访问两条路：自建反向代理 vs Radius Roaming {#remote-access}

无论选哪一条路，Pi Roam 的数据与代码执行依然留在你自己的硬件上；二者的区别在于谁来负责公网连通、TLS 终结与成员入口：

| 对比维度 | 零绑定自建反向代理 | Radius Roaming（Public Alpha 免费） |
| --- | --- | --- |
| 网络前提 | 需自有域名、TLS 证书与可达代理入口 | 本地 Pi 主动建出站 WebSocket，免开公网入站端口 |
| 传输与协议 | 代理终结 TLS 并转发 WebSocket `/chord`；后端段为明文 | 经由 Radius 通道穿透 NAT / 家宽，数据仍留本机 |
| 访问控制 | 由自有网关策略 + Roam 本地授权管理 | Rule 1（本地主权名单）+ Rule 2（通道 + 本地 token 双重校验） |
| 适合谁 | 有自建运维能力、追求零外部托管依赖的团队 | 想免折腾端口证书、随时手机访问或发链接协作的用户 |

### 路线一：零绑定自建反向代理

- 启动时显式指定监听地址与对外域名，例如 `--host 0.0.0.0 --public-host pi.example.com`。
- 在前方部署 Caddy 或 nginx 终结 HTTPS/TLS，并确保把 WebSocket 路径 **`/chord`** 完整反代到后端实例。
- **关键边界**：反向代理到 Pi Roam 进程之间是**明文流量**，绝不能把 `8799` 端口直接裸露在公网；代理与 Pi 之间必须走本机回环、私网、WireGuard 或 SSH 隧道，并用防火墙封堵直连端口。

### 路线二：Radius Roaming（Public Alpha 期间对免费 Radius 账号免费）

- 在终端执行 `pi-roam login --radius`（设备码或二维码登录），或在 Web 端进入 `Global → Radius` 绑定。
- **出站连通、数据留本地**：你的本地 Pi 会主动向外建立一条出站 WebSocket（无需公网入站端口），对话、文件与命令执行始终留在你的机器上。
- **双层访问控制规则**：
  - **Rule 1（本地决策主权）**：哪些人有权进入由本地 Pi 的访问名单决定；在本地撤权后，远端访问立即失效。
  - **Rule 2（通道 + 本地双重校验）**：连接必须同时通过 Radius 通道身份认证与本地 Pi 签发的 token 验证。
- **零注册加入与可插拔能力**：收到邀请链接的协作者可以点击“无需账号继续”直接加入；除了 Roaming 通道外，**Radius Models**（模型推理）、**Radius MCP**（搜索与工具）以及 **Radius Machines**（通过 `pi-env` 连接远程执行机）均可按需单独开关，互不捆绑。随时可以打开 [`radius.earendil.com/account/devices`](https://radius.earendil.com/account/devices) 查看已绑定设备或一键吊销。

### 开启多人分享前必查 4 条安全清单

1. **宿主已隔离**：运行 Pi Roam 的机器、虚拟机或容器内，没有主力 SSH 私钥、主力 `~/.pi/agent/auth.json`、浏览器密码库或生产环境密钥。
2. **仅邀可托付 Shell 权限的人**：在官方沙箱上线前，发出协作链接等同于允许对方经由 Agent 触达这台测试机的 Shell。
3. **牢记角色权限不拦 Shell**：给协作者设 `Viewer` / `Participant` 只能控制 Roam 内部对象读写，不能阻止宿主机 Shell 命令执行。
4. **先演练紧急止损**：开启外部分享前先实际走一遍 `pi-roam stop` 与 `pi-roam logout`，并把 [`radius.earendil.com/account/devices`](https://radius.earendil.com/account/devices) 存为应急吊销入口。

## 从 14 课 Pi CLI 迁移到 Pi Roam 的不变原则

交互从命令行换成了多人网页应用，但你在主线课程里练出来的四条底层习惯一条都不能松：

- **目录与环境隔离不变**：测试目录与真实资料物理分开，且清楚区分 Pi CLI（`~/.pi/agent/`）与 Pi Roam 的数据路径。
- **外部证据验收不变**：不要因为页面里出现了漂亮的图表或自定义看板就轻信 Agent 总结，依然要核对真实文件、Git diff 与测试结果。
- **自建插件先检再上不变**：Agent 生成的新插件本质上是运行在系统里的代码；先读源码、跑通 `pi-roam plugin check` 和测试，确认边界后再执行 `pi-roam apply`。
- **停机与预算止损不变**：后台服务必须显式确认停止；多人共享会话时模型消耗可能成倍放大，务必在模型商或 Radius 后台先设预算上限。

## 双轨验收清单

### 轨道 A：零安装认知与红线验收（推荐优先完成）

- 能用自己的话说清 Pi CLI、VPS/tmux、Pi Durable 与 Pi Roam 的分工，以及为何 Pi Roam 不替代 Pi CLI。
- 能明确区分 `Roles/Ticks` 对象权限与操作系统沙箱，并说出“关掉网页 ≠ 停止服务”的核查命令。
- 能判断何时应停留在本地 `127.0.0.1`、何时选零绑定反向代理（含 `/chord` 与明文防护），以及 Radius Roaming 的 Rule 1 / Rule 2 边界。

### 轨道 B：隔离环境最小本地闭环验收（仅限已完成隔离的读者）

- 已在独立测试机、虚拟机或容器中确认运行门槛，并用 `pi-roam paths` 与 `pi-roam config check` 完成自检。
- 已在默认 `127.0.0.1:8799` 启动服务，通过本地 owner 链接完成一次只读交互并观察刷新恢复。
- 已回到终端执行 `pi-roam stop` 与 `pi-roam status`，以命令输出确认宿主机进程彻底退出。

## 来源与下一步

如果你打算把 Pi CLI 或 Pi Roam 放到远程机器、多人场景或陌生仓库中运行，**下一步请先完成第 14 课 [权限、隔离与验收](/guide/safety)**（含容器化与 Gondolin 微虚拟机隔离路线），再回头评估远程部署。

- **站内延伸**：[14. 权限、隔离与验收](/guide/safety) · [选学 · Pi Durable 持久化框架](/guide/pi-durable) · [选学 · Radius 推理与漫游服务](/guide/radius)
- **官方授权译文**：[Pi 开始漫游](/translations/pi-roam) · [发布 Pi Roam 与种子轮融资](/translations/announcing-roam-and-seed)
- **官方一手资料**：[Pi Roam 官方主页](https://pi.dev/roam) · [`earendil-works/pi` 仓库 `apps/roam`](https://github.com/earendil-works/pi/tree/main/apps/roam) · [Radius Roaming 文档（`roaming.md`）](https://radius.earendil.com/docs/roaming.md)
