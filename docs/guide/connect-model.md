---
title: 登录账号，让 Pi 能回答你
description: 完成首次认证，选择可用模型，完成一次无文件操作的连通测试。
prev:
  text: 安装并启动 Pi
  link: /guide/install-pi
next:
  text: 从练习目录开始
  link: /guide/ready-to-work
---

<span class="library-status">MODULE 01 · STEP 03</span>

# 登录账号，让 Pi 能回答你

Pi 提供交互界面和文件工具，真正生成回复的是你选择的模型服务。所以安装完 Pi 后，还需要连接一个你已经可以使用的服务。

开始前，你需要已经拥有一种可用凭据：官方当前支持的订阅登录，或对应模型服务已启用的 API Key。只有聊天产品账号、不含 API 使用额度的账号，未必能在 Pi 中调用模型。订阅登录可能打开浏览器；API Key 路线通常由模型服务商按使用量计费。

::: warning 先确认费用，再登录
**订阅不等于 API，能登录也不等于调用免费。** 不同 Provider 的订阅认证、套餐额度、额外用量和 API 余额规则不同；有些路线即使使用订阅账号授权，第三方 Harness 中的调用仍可能进入单独计费。不要根据聊天产品页面上的“已订阅”推断 Pi 中的费用。
:::

::: info Windows 用户
如果你刚完成 [Windows 中文安装路径](/guide/windows-setup)，本课和后续课程中的“普通终端”都指 Git Bash。下面的 `~/Downloads/pi-practice` 请换成你已建立的 `~/pi-practice`；Pi 编辑区里的 `/login`、`/model` 等命令不变。
:::

## 先选模型访问方式：官方 API、受支持订阅与可选服务 {#先选模型访问方式-官方-api-与订阅}

以下接入方式核验于 **2026 年 12 月 23 日（Pi `1.11.0`）**。本书不维护会快速过期的模型实时价格表；付款或开通前，请以对应服务商当期官方页面与 Pi 官方文档为准。

**中立说明：** 下列整理仅用于帮你分清接入路径，与任何模型或订阅服务商没有赞助、返佣或利益关系；所有链接均指向官方文档，不含邀请链接。

### 1. 按量计费的官方 API

适合想先按实际用量付费、不想绑定包月套餐的读者。常见内置 Provider 包括 **DeepSeek**（`deepseek` / `DEEPSEEK_API_KEY`）、**Anthropic**、**OpenAI**、**Google Gemini**、**OpenRouter** 等，完整列表见 [Pi 官方 Providers 文档](https://pi.dev/docs/latest/providers)。这**不是包月订阅**：调用按输入、输出 Token 和缓存命中计费，首次测试前先到服务商后台确认余额与费率。

### 2. Pi 官方支持的 10 类订阅方案

Pi 从 `1.9.0` 起提供了独立的官方订阅指南（[`docs/subscriptions.md`](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/subscriptions.md)），覆盖当前支持的 **10 类套餐**，分为两类接入方式：

- **账号授权登录（Sign in）**：
  - **ChatGPT 套餐 / OpenAI Codex**：支持通过 `/login openai` 选择 Sign in with ChatGPT，或通过 `/login openai-codex` 接入 **OpenAI Codex**（`Pi 1.5.1` 起列表名恢复为 `OpenAI Codex`）。两者受限于你的套餐额度，不包含单独计费的 OpenAI API 余额。
  - **GitHub Copilot**（`/login github-copilot`）：按你的 Copilot 套餐开放对应模型列表。
  - **Google AI Ultra**（`/login google-ai-ultra`）：支持在套餐月度共享额度内使用 Gemini 系列模型（`Pi 1.11.0` 默认含 Gemini Helium 等）；注意 Google 登录每 **7 天**需重新授权一次，且遵循 Google 的 [Unpaid Services 条款](https://ai.google.dev/gemini-api/terms#unpaid-services)（可能记录并审阅提示与回复）。需要商业保密或按量付费时，改用 Gemini API Key。
  - **Kimi Code**（`/login kimi-coding`，支持账号或套餐 API Key）、**Meta Muse**（`/login meta`）、**SuperGrok / X Premium**（`/login xai`）。
- **套餐专用 API Key**：
  - **OpenCode Go**（`/login opencode-go`，使用套餐 Key，区别于按量付费的 OpenCode Zen）。
  - **Z.AI GLM Coding Plan**（`zai` 国际版 / `zai-coding-cn` 中国版）。
  - **Qwen Token Plan**（个人版/团队版，区分国际与 `-cn` 中国区专用 Key）。
  - **Xiaomi MiMo Token Plan**（按区域区分 `ams` / `sgp` / `cn` 专用 Key）。

### 3. `/login` 顶部的 `✦ Radius` 与 `✦ OpenRouter`

在 Pi `1.11.0` 中运行 `/login` 或 `/logout`，列表最上方会出现带 `✦` 标记的两项：**`✦ Radius`** 和 **`✦ OpenRouter`**，其余 Provider 按字母顺序列在下方。

- **Radius** 是 Pi 开发团队 Earendil 提供的可选付费推理网关与会员服务（支持统一多模型路由、组织管控与会话分享）。执行 `pi auth login radius` 登录后会自动配置官方 Radius MCP 服务器；也支持自带密钥（BYOK，零额外加价）；`Pi 1.11.0` 在未保存默认模型时会采用 Radius 推荐模型，底部状态栏会显示 `(sub)` 或 `(payg)` 计费标识，切换按量信用额度时会弹出提示。完整接入步骤、计费护栏与中立边界见[选学 · Radius 接入指南](/guide/radius)（背景见[Radius 官方译文](/translations/radius)）。
- **重要边界：Pi 本体依然完全中立，不绑定 Radius。** 你可以只用自己的 API Key、任何官方支持的订阅或自定义 Provider（如未内置的兼容套餐按 [Pi 自定义模型说明](https://pi.dev/docs/latest/models) 配置），完全不需要注册或购买 Radius。

**怎么选：** 已有上述 10 类订阅之一且确认额度条款，直接用现有订阅最省事；只想按实际用量小额试用，先看按量计费的官方 API（如 DeepSeek、Anthropic、OpenAI 或 OpenRouter）；如果套餐未内置在 Pi 列表中，再看自定义 Provider。任何套餐的“额度空间”都**不等于无限调用**，开始前先确认限额与是否开启超额计费。

## 1. 选择一种登录方式

先用下面这张表决定自己走哪条路。不要因为列表中某个模型看起来更强，就临时开通一项还没理解的付费服务。

| 你已经拥有的访问方式 | 在 Pi 中的入口 | 开始前必须确认 |
| --- | --- | --- |
| Pi 官方当前列出的受支持订阅 | Pi 内 `/login`（或普通终端 `pi auth login <provider>`）选择对应账号授权 | 订阅等级是否符合要求；Pi 中的调用使用套餐额度、额外用量还是其他余额 |
| 已订阅并取得 API Key，或已有 API 余额；Pi 内置该 Provider | Pi 内 `/login` 选择 API Key，或终端运行 `pi auth login <provider> --api-key` | Key 属于哪个账户；计费方式、余额或限额；怎样撤销 Key |
| 套餐提供兼容 API，但 Pi 未内置该 Provider | 先看 [Pi 自定义模型说明](https://pi.dev/docs/latest/models)；本课的登录菜单没有现成入口 | 套餐是否开放 API、怎样配置 Key、模型是否在套餐内以及用量限制 |
| 只有普通聊天产品账号 | 先不要继续 | 该账号是否真的包含 Pi 支持的模型访问方式 |
| 两者都没有或无法确认 | 先不要继续 | 先阅读 Provider 当前说明，不为完成教程盲目充值 |

在接入前，先完成三个检查：

1. 说清自己使用的是“订阅认证”还是“API Key”，不能只说“我有账号”。
2. 在对应服务商账户中确认计费或额度状态；付款页和账户后台是唯一费用依据。
3. 把本课停止条件设为一次无文件连通测试。没有确认费用前，不开始长任务，也不连续切换多个模型试跑。

### 两种认证入口：交互内 `/login` 与普通终端 `pi auth`

初学者可以直接在启动 Pi 后于编辑区输入 `/login`。从 **Pi 1.5.1** 起，你也可以不进入交互界面，直接在**普通终端**完成登录、退出和凭据状态检查：

```bash
pi auth login <provider>              # 浏览器或设备码授权登录（可加 --no-browser）
pi auth login <provider> --api-key    # 交互式保存该 Provider 的 API Key
pi auth check --provider <provider>   # 检查凭据状态（输出 ready / not_ready / invalid）
pi auth logout <provider>             # 移除 ~/.pi/agent/auth.json 中保存的凭据
```

注意区分位置：上面带 `pi auth` 的命令输入在**普通终端**；下面斜杠开头的 `/login`、`/model` 输入在 **Pi 底部的编辑区**。本课示例继续演示最直观的交互内 `/login`。

如果你上一课后已经退出 Pi，先在终端重新进入练习目录。

```bash
cd ~/Downloads/pi-practice
pwd
pi
```

如果你在第 1 课使用了其他练习目录名，先把命令中的 `pi-practice` 替换掉。确认 `pwd` 以你实际的练习目录名结尾。使用 Pi 内置 Provider 的读者，进入 Pi 后输入：

```text
/login
```

这条 `/login` 要输入在 **Pi 底部的编辑区**，不是退回普通终端后输入。输入完按 `Return`。菜单出现后，用上下方向键移动选中项，按 `Return` 确认，按 `Esc` 返回上一层或取消。

![Pi 中打开的真实登录方式选择菜单](/images/02-Pi-登录方式-实操图.png)

截图记录的是早期版本（Pi `0.80.10`），停在选择入口，没有继续提交账号或凭据。Pi `1.11.0` 的全屏菜单顶部会以 `✦` 标出 `Radius` 与 `OpenRouter`，下方按字母列出其他 Provider（包含 `OpenAI Codex` 与 `Google AI Ultra` 等）；前两项账号登录与 API Key 的选择方式保持不变。蓝色箭头表示当前选中项；任何真实 Key、验证码和账号信息都不应进入教程截图。

按界面提示选择一条路线，并只完成刚才确认过的那一种。

- 已有受支持的订阅，选择对应服务，按浏览器授权流程完成登录。浏览器授权成功只能证明凭据已返回，不能证明后续调用不产生费用。
- 已有 API Key，选择对应服务，只在 Pi 本机登录界面中输入。API Key 是调用凭据，不是免费额度；实际费用和限制由该 Key 所属账户决定。

如果任何步骤要求把 Key 写进项目文件、聊天输入区、截图或普通终端命令历史，按 `Esc` 取消，不继续粘贴。本课只接受 Pi 的本机认证入口或官方明确说明的环境配置方式。

某些登录方式会自动打开浏览器。在浏览器中确认完成后，回到原来的终端窗口。终端中重新出现 Pi 的输入区，才表示登录流程已经返回。不要因为浏览器显示“成功”就关闭整个终端。

官方当前支持的订阅、API Key 和提供商规则会变化，请以 [Pi Providers](https://pi.dev/docs/latest/providers) 为准，并继续查看所选服务商的计费说明。某个聊天产品账号存在，不代表它一定包含 Pi 所需的模型访问权限。

::: danger 不要公开凭据
不要把真实 API Key 贴进聊天、教程、截图或 GitHub 仓库。如果怀疑密钥已泄露，立即到服务商后台撤销旧密钥并创建新密钥。
:::

## 2. 选择当前账号可用的模型

接入完成后，输入：

```text
/model
```

用上下方向键移动，按 `Return` 选中模型。列表关闭并回到编辑区后，查看底部状态栏，确认当前模型名已经显示。

![Pi 中打开的真实模型选择器](/images/03-Pi-模型选择-实操图.png)

选择器只显示当前已配置 Provider 可用的模型。截图中的列表会随账号和时间变化；绿色勾与蓝色箭头帮助确认当前项，选中后仍要回到底部状态栏复核模型名。

如果希望下次启动继续使用它，在模型选择器中按 `Ctrl+S` 保存为启动默认值。不要把教程中的某个模型名称当成唯一正确答案，模型的名称、可用性和计费都会变化。

## 3. 做一次无文件操作的连通测试

回到编辑区，提交这句话：

```text
只回复“Pi 已连接”。不要读取、创建、修改文件，也不要运行命令。
```

粘贴到 Pi 底部编辑区后按 `Return`。界面可能会先显示正在思考或等待网络，这时不要重复提交。等到模型真正返回文字，并且底部编辑区再次可输入，才是这轮结束。

看到完整的“Pi 已连接”回复才算通过。泛泛的欢迎语、只看到“登录成功”提示，都不能证明当前模型完成了这次真实调用。

如果 Pi 准备读写文件或运行命令，按 `Esc` 中止。这次测试不需要任何工具。

::: warning 没有收到回复
- 看不到可用模型，内置 Provider 先回到 `/login` 检查认证；自定义 Provider 先检查模型配置。
- 选完模型但状态栏没有变化，先取消当前操作，重新打开 `/model` 核对；不要连续切换多个提供商。
- 测试请求长时间不返回，先按 `Esc` 停止这一轮，保留状态栏模型名和错误文字，再检查网络与该服务状态。
- 出现 `unauthorized`、余额或额度错误，保留原始文字，检查当前账号权限。
- 浏览器授权后没有回到 Pi，取消本次登录，确认浏览器中的账号后再重试。
- 不知道错误在哪里，从第一行错误到底部输入区整段复制，但要先遮住 API Key、邮箱和私人路径。
:::

## 本课验收

- 能明确说出本次使用的是订阅认证还是 API Key，并已查看对应账户的额度或计费状态。
- 已通过 `/login` 完成认证，或已配置一种可用的自定义 Provider。
- 底部状态栏显示当前模型。
- 测试准确回复“Pi 已连接”，且没有工具调用。

[下一课，在正确的目录中准备工作 →](/guide/ready-to-work)

::: info 实机复查记录 · 2026-12-23（Pi `1.11.0`）
- **2026-12-23（Pi `1.11.0`）**：在独立沙箱目录中实测 `pi auth --help` 与 `pi auth check --provider openai --json`（未配置凭据时返回 `not_ready`，退出码 `1`），并对照本机安装的 Pi `1.11.0` 官方文档（`providers.md`、`subscriptions.md` 与 `CHANGELOG.md`）核验 10 类订阅清单、`✦ Radius` / `✦ OpenRouter` 排序与 `(sub)` / `(payg)` 状态栏标识、`OpenAI Codex` 名称恢复以及 `pi auth` 命令用法。
- **2026-10-28（Pi `1.4.0`）**：在独立配置和练习目录中打开 `/login` 与 `/model` 菜单，用已有 DeepSeek 环境凭据提交本课测试句并收到「Pi 已连接」（无工具调用）。本次未重复执行真实 OAuth 授权或付费模型调用。
:::

## 选学：Radius

如果你想了解 `✦ Radius` 的完整接入流程、BYOK 零加价规则、`(sub)` / `(payg)` 计费边界、自动配置的 Radius MCP 与会话分享，可继续阅读[Radius：推理、会员、MCP 与共享接入](/guide/radius)。它是完全可选的延伸内容，不会影响主线任何课程。
