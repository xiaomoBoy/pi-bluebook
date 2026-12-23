---
title: Windows 中文路径：安装并启动 Pi
description: 先在原生 Git Bash、PowerShell 与 WSL 之间选择，再按 Git Bash 入门路线安装并启动 Pi。
prev:
  text: 30 分钟第一次成功
  link: /guide/start-here
next:
  text: 登录与模型设置
  link: /guide/connect-model
---

<span class="library-status">WINDOWS PATH · 安装与第一次启动</span>

# Windows 中文路径：安装并启动 Pi

你在 Windows 电脑上打开了蓝皮书，却发现第 1、2 课写的是 Mac 终端、`Command` 快捷键和 `/Users/...` 路径。不要把这些命令逐字改成 Windows 格式，也不要同时混用命令提示符、PowerShell、WSL 和 Git Bash。

这条中文路径先解释 Windows 上的三种运行环境，再把第一次安装固定在最容易复现的 Git Bash 路线上。通过本页验收后，直接进入[第 3 课：登录与模型设置](/guide/connect-model)，再回到共同主线。

## 先选择运行环境

Pi 可以原生运行在 Windows，也可以完整运行在 WSL。真正重要的不是“哪条路线最强”，而是项目文件、开发工具和 Shell 必须位于同一个你能解释清楚的环境中。

| 路线 | Pi 与项目放在哪里 | 适合情况 | 本书处理 |
| --- | --- | --- | --- |
| 原生 Windows + Git Bash | Pi、Node.js 和项目主要位于 Windows；命令工具使用 Git Bash | 第一次安装、文件主要在 Windows、希望步骤最少 | **本页默认路线，提供完整实操和验收** |
| 原生 Windows + PowerShell 工具 | Pi 仍是 Windows 进程，可把模型面对的默认工具改为 PowerShell | 工作依赖 PowerShell 模块或 Windows 原生命令 | 基础路线完成后再按官方文档配置，不作为首次安装前置 |
| 完整 WSL | Pi、Node.js、Git 和项目都位于选定的 Linux 发行版 | 开发环境本来就在 Linux/WSL，熟悉 WSL 文件与网络边界 | 按 Linux 路线安装，不在 Windows 与 WSL 之间混装 Pi |

如果拿不准，选择第一行。不要因为电脑已经安装 WSL，就让 Windows 的 Node.js、WSL 的 npm、Git Bash 的路径和 PowerShell 命令混在同一次安装里。已经长期在 WSL 中开发的读者，可以直接跟随 [Pi 官方 Windows 指南](https://pi.dev/docs/latest/windows)的 WSL 路线，再使用本书后续课程的 Linux 命令。

::: info 本页采用的路线
Pi 原生运行在 Windows 时默认使用 **Git Bash**。截至 **Pi `1.11.0`**，官方按以下顺序自动查找 Bash：先检查 `~/.pi/agent/settings.json` 中的 `shellPath`，再检查默认安装位置 `%ProgramFiles%\Git\bin\bash.exe`（通常是 `C:\Program Files\Git\bin\bash.exe`）与 `%ProgramFiles(x86)%` 下的同名位置；从 `1.6.1` 起还会通过 `git var GIT_SHELL_PATH` 自动定位 `PATH` 中 Git for Windows（Git 2.47+）自带的 Git Bash，即使你装在非默认盘符也能找到；最后才查找 `PATH` 中的其他 `bash.exe`。此外，从 `1.8.0` 起 Pi 对 Windows Git Bash 改用 `commandTransport: "env"` 通过环境变量传递命令，避开了 Windows 命令行超过 8 KB 被截断的问题。本页面向第一次安装的读者，仍建议沿 Git for Windows 默认路线安装，不配置 Cygwin、MSYS2、WSL 或可选 PowerShell 工具。
:::

Windows 读者也按“四样准备”开始：现有的 Windows 电脑、合适的终端与 Git Bash、Pi Agent，以及一种可用的模型访问方式。**不需要为了学习 Pi 更换 Mac 或 Linux 设备，也不需要安装 iTerm2**；iTerm2 是 macOS 软件。前两样和 Pi 的安装在本页完成，订阅或 API Key 留到[下一课](/guide/connect-model)选择。

::: tip 推荐终端：Windows Terminal + Git Bash 配置文件
Pi 官方目前优先推荐在 **[Windows Terminal](https://aka.ms/terminal)** 中新建并打开 **Git Bash** 标签页，而不是单独打开经典控制台（`cmd.exe` / 旧版 PowerShell 窗口）或 Git 自带的独立 `mintty` 窗口。原因是 Windows Terminal 内置较新的 `conhost`，可以避开旧版 `conhost` 下全屏切换崩溃、输入框冒出转义字符等已知 TUI 显示问题（见官方 [`docs/windows.md`](https://pi.dev/docs/latest/windows)）。打开后务必确认当前标签运行的是 **Git Bash**（而不是默认打开的 PowerShell），再照抄下面的 Bash 命令。
:::

## 先分清两个输入位置

这一页会在两个地方输入内容：

1. **Git Bash 窗口**：输入 `pwd`、`npm`、`pi` 等普通终端命令。
2. **Pi 底部编辑区**：Pi 打开后输入消息，以及 `/quit` 这样的 Pi 内部命令。

在网页复制代码仍使用 `Ctrl+C`。粘贴到 Git Bash 时可以按 `Shift+Insert`，也可以在窗口中右键选择粘贴。粘贴后先核对整行，再按 `Enter`；不要把代码框外的示例输出一起输入。

输错但还没有按 `Enter` 时，按 `Ctrl+C` 取消当前输入。命令已经开始运行后，不要为了催促它而反复按键。

## 1. 安装并确认 Git Bash

从 [Git for Windows 官方网站](https://git-scm.com/download/win)下载安装程序。第一次使用时保留默认安装位置；本课不要求更改编辑器、终端模拟器或其他高级选项。

安装完成后，关闭旧终端。从 Windows 开始菜单搜索并打开 **Git Bash**。不要打开“命令提示符”，也不要把本页代码先放进 PowerShell。

在 Git Bash 中逐行执行：

```bash
git --version
bash --version | sed -n '1p'
test -f "/c/Program Files/Git/bin/bash.exe" && echo "PASS: Pi 能找到默认 Git Bash"
```

通过时应看到 Git 版本、Bash 版本，最后再看到一行 `PASS`。版本数字可以不同。

如果前两条有版本号、最后一条没有输出，说明 Git Bash 可能装在了其他位置。这不等于 Git 已损坏，但本页的默认路线尚未通过。第一次安装建议重新使用默认位置；已经明确维护自定义环境的读者，再参考 [Pi 官方 Windows 设置](https://pi.dev/docs/latest/windows)配置 `shellPath`。

### 小检查

- [ ] 我打开的是 Git Bash。
- [ ] `git --version` 和 `bash --version` 都有输出。
- [ ] 默认路径检查显示 `PASS`。

## 2. 安装并检查 Node.js

Pi 的 npm 安装方式需要 Node.js 和 npm。从 [Node.js 官方下载页](https://nodejs.org/en/download)下载当前 LTS 版并完成安装。安装结束后，关闭所有 Git Bash 窗口，再重新打开一个新的 Git Bash，让新的 PATH 生效。

执行：

```bash
node --version
npm --version
```

两条命令都应返回版本号，并且 Node.js 不低于 `22.19.0`。最低版本要求核验于 2026-09-23；发布后的变化以 [Pi 官方 Quickstart](https://pi.dev/docs/latest/quickstart)为准。

如果出现 `command not found`，先确认 Node.js 安装程序已经完成，再完全关闭并重开 Git Bash。不要先从网上复制陌生的 PATH 修改命令，也不要在多个 Node.js 安装器之间来回切换。

## 3. 建立 Windows 专用练习目录

Windows 路径常写成 `C:\Users\你的用户名\...`，Git Bash 会把同一个位置显示成 `/c/Users/你的用户名/...`。本书后续命令使用 `/`，这是 Git Bash 的正常写法，不需要改成反斜杠。

在 Git Bash 中建立一个空白练习目录：

```bash
mkdir ~/pi-practice
cd ~/pi-practice
pwd
ls -A
```

`pwd` 应以 `/pi-practice` 结尾；`ls -A` 不显示文件名，才说明目录为空。这个目录通常对应资源管理器里的 `C:\Users\你的用户名\pi-practice`。

如果 `mkdir` 显示 `File exists`，不要直接使用可能留有旧文件的目录。改用新名字并记住它：

```bash
mkdir ~/pi-practice-2
cd ~/pi-practice-2
pwd
ls -A
```

::: warning 为什么不直接使用整个用户目录
练习目录能让任务范围和产物更容易核对，但它不是安全沙箱。Pi 的工具仍以你的 Windows 用户权限运行。不要在 `~`、桌面根目录、整个下载目录或装有真实工作的仓库上层直接启动 Pi。
:::

## 4. 安装 Pi 并确认命令可用

Pi 官方目前在 Windows 上也提供两条路线（只选一条，不要连续混装两种）：

| 路线 | 在哪个窗口运行 | 安装命令 | 特点 |
| --- | --- | --- | --- |
| **官方 PowerShell 安装器**（推荐） | Windows Terminal 的 **PowerShell** 标签 | `powershell -c "irm https://pi.dev/install.ps1 \| iex"` | 官方脚本固定全部依赖，后续直接用 `pi update` 更新 |
| **npm 全局安装** | **Git Bash** 窗口 | `npm install -g --ignore-scripts @earendil-works/pi-coding-agent` | 使用已装好的 Node.js 22.19+ / npm；不固定间接依赖 |

如果你选择**官方 PowerShell 安装器**，先在 PowerShell 标签运行上面那条安装命令，完成后**回到 Git Bash 标签**做下面的版本验证与后续全部练习；如果你希望全程只停留在 Git Bash，则直接在 Git Bash 中执行 npm 安装命令：

```bash
npm install -g --ignore-scripts @earendil-works/pi-coding-agent
```

等待安装命令结束、重新出现可输入行后，在 **Git Bash** 中执行：

```bash
pi --version
command -v pi
```

第一条应显示 Pi 版本号，第二条应显示 Git Bash 实际找到的 `pi` 命令位置。npm 路线不固定间接依赖；以后更新时如果 Pi 显示迁移提示，先阅读[生命周期管理](/guide/lifecycle-management)，不要在本页连续运行两种安装方式。安装命令按 Pi `1.11.0` 官方 `quickstart.md` 复核于 2026-12-23，后续以 [Pi 官方 Quickstart](https://pi.dev/docs/latest/quickstart) 为准。

如果安装过程出现 `npm ERR!`、`EPERM` 或 `Access is denied`：

- 不要先改用管理员身份反复安装。
- 等命令结束，保存从安装命令到最后一行错误的完整文字。
- 关闭其他可能正在运行的 Pi 或 Node.js 进程，再重开 Git Bash，只用同一条官方命令重试一次。
- 仍然失败时，记录 `node --version`、`npm --version` 和完整错误；不要删除不认识的系统目录。

如果安装完成但 `pi` 显示 `command not found`，完全关闭 Git Bash 后重新打开，再运行 `pi --version`。仍失败时保留 `npm prefix -g` 和错误输出，再进行针对性排查，不要随机追加 PATH。

## 5. 从练习目录第一次启动

确认当前位置后启动 Pi：

```bash
cd ~/pi-practice
pwd
pi
```

如果你使用了 `pi-practice-2`，三处命令中的目录名都要换成自己的实际名字。Pi 打开后，底部状态栏显示的工作目录应与刚才的 `pwd` 一致。

第一次启动可能直接出现登录提示。这表示 Pi 已经启动，认证留到下一课。现在在 **Pi 底部编辑区**输入：

```text
/quit
```

退出后应回到 Git Bash。再执行一次 `pi`，确认能够重新打开；随后可以再次 `/quit`，也可以继续下一课。

## 6. 以后怎样跟随蓝皮书主线

从下一课开始，Windows 用户继续使用 Git Bash，并遵守这组固定替换：

| 主线中的写法 | Windows Git Bash 使用 |
| --- | --- |
| `~/Downloads/pi-practice` | `~/pi-practice` |
| `/Users/你的用户名/...` | `/c/Users/你的用户名/...` |
| `shasum -a 256` | `sha256sum` |
| `Command+C` / `Command+V` | 网页复制用 `Ctrl+C`，Git Bash 粘贴用 `Shift+Insert` |

`curl`、`sed`、`find`、`test` 等后续练习命令继续在 Git Bash 中执行。看到蓝皮书写“普通终端”时，Windows 用户应理解为“Git Bash”。

Pi 官方还提供可选的 `powershell` 工具，但它不是本书入门路线的前置条件。即使启用该工具，Pi 编辑区里的 `!` 和 `!!` 仍使用 Bash。先把一条路线跑通，再决定是否增加第二种 Shell。

## 本页验收

- 我已经明确选择原生 Windows + Git Bash，而不是一边操作一边切换 Shell。
- Git Bash 的 Git、Bash 和默认路径检查全部通过。
- `node --version` 不低于本页要求，`npm --version` 有输出。
- 我建立了空白的 `~/pi-practice`，并能说出它对应的 Windows 路径。
- `pi --version` 有输出，`command -v pi` 能找到命令。
- 我能从练习目录打开 Pi，用 `/quit` 回到 Git Bash，再重新打开。
- 我知道后续课程中的路径和指纹命令应怎样替换。

通过后，不需要再照抄 macOS 的第 1、2 课，直接继续登录。

[下一课，登录账号并选择模型 →](/guide/connect-model)

已经安装完成、现在需要升级或卸载？查看 [安装后生命周期管理](/guide/lifecycle-management)。

### 本页依据

- [Pi 官方 Windows 设置](https://pi.dev/docs/latest/windows)
- [Pi 官方 Quickstart](https://pi.dev/docs/latest/quickstart)
- [Git for Windows](https://git-scm.com/download/win)
- [Node.js 下载页](https://nodejs.org/en/download)

**2026-12-23（Pi `1.11.0`）文字复查**：对照本机 Pi `1.11.0` 官方 `windows.md`、`quickstart.md` 与 `CHANGELOG.md`，补充官方 PowerShell 安装器、Windows Terminal + Git Bash 推荐、`git var GIT_SHELL_PATH` 自动发现（`1.6.1`）及 `commandTransport: "env"`（`1.8.0`）。维护者当前没有 Windows 实机环境，未在此宣称已通过 Windows 实机截图验收；Windows 实机界面截图持续通过 GitHub Issue 向社区征集。Pi、Node.js 或 Git for Windows 更新后，应优先复查上述官方页面。
