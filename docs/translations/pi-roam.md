---
title: Pi 开始漫游
description: Earendil 官方文章《Pi Goes Roaming》的完整中文译文，介绍 Pi Roam 公开 Alpha、Pi 产品家族、自扩展插件架构以及基于开放 Web 协议的设计理念。
prev:
  text: 发布 Pi Roam 与种子轮融资
  link: /translations/announcing-roam-and-seed
next:
  text: 展望未来
  link: /translations/looking-ahead
---

<span class="library-status">Earendil 官方授权中文译文 · 19</span>

# Pi 开始漫游

> - **原文标题**　*Pi Goes Roaming*
> - **作者**　Earendil `<rfc@earendil.com>`
> - **发布日期**　2026-12-21
> - **原文地址**　[earendil.com/posts/pi-roam](https://earendil.com/posts/pi-roam/)
> - **授权说明**　经 Earendil 授权改编与翻译（*Adapted and translated with permission from Earendil.*）
> - **译文许可**　[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)

今天，我们正式发布 Pi Roam 公开 Alpha 版。它与 Pi 编程 Agent CLI 构建在相同的根基之上，却提供了截然不同的产品体验。

你可以把 Pi Roam 看作一个面向 Agent 的小型操作系统。你把它运行在自己掌控的机器上。它自带一款用于连接的桌面应用，但你也可以直接通过网页浏览器访问它，还能邀请其他人一同加入。

开箱即用时，它是一个编程 Agent，但其中的一切都构建在插件之上——包括这个编程 Agent 应用本身。Agent 可以自行编写这些插件，而这种体验没有边界。插件可以是任何东西：问题追踪器、日历、阅读清单、植物养护记录，或者任何你能想到的应用。

![打开了一个会话的 Pi Roam 桌面应用：中间是对话区，Agent 正将一块 Pi 标志模型砖调整为 4 × 4 cm；右侧则是该模型砖的 3D 模型预览，并配有尺寸、高度和底板的调节滑块](/images/translations/pi-roam/pi-roam-demo.webp)

*Agent 在 Roam 中构建的一款 3D 打印插件。图片随 Earendil 原文授权使用。*

## Pi 产品家族

你大概已经熟悉 Pi CLI 了。它以极简、节省 Token 以及能被你塑造成自己的工具而广为人知、深受喜爱。Roam 延续了这些理念，并将它们带入面向多人协作与 Web 环境的体验之中。

今天的 Pi 产品家族包括以下成员：

- **Pi AI**：用于与推理服务商通信的底层 TypeScript 库。
- **Pi Durable**：以库的形式提供的 Harness，用于构建能够从崩溃中恢复的 Agent，任何人都可以在此之上继续构建。
- **Pi CLI**：你所熟悉的终端编程 Agent。
- **Pi Roam**：我们全新的 Agent 平台，构建于 Durable 与 Chord 之上。

Roam 并不会取代 Pi CLI。目前两者之间还不能完全一一对应，Roam 也尚未提供足够好用的终端界面，不过这也是我们日后希望补齐的方向。

## 为什么打造 Roam

我们相信，Agent 交互将成为未来绝大多数应用的基石，而我们希望借助 Roam 探索这片领域。Roam 是一个用于构建和托管这些 Agent 应用的场所，它建立在以下根基之上：

**你的数据由你掌控。** Roam 运行在你自己掌控的机器上。你的对话、文档与凭据都存放在这台机器里，而不是别人家的云端。Agent 在你选定的机器上工作，我们则在幕后通过 Radius 为这一过程提供便利。

**不止于单人使用。** Roam 从底层核心就是面向多人协作而设计的。你可以把同事拉进某次编程会话，甚至整个项目。你可以在对话中提及具体的人和事物，Agent 知道该如何处理。每位观看同一会话的人都能实时看到相同的内容——包括现场构建出来的应用——同时仍然保留各自对界面的独立控制权。不同成员可以拥有细粒度的角色，访问权限和界面都可以针对特定用户进行定制。

**不止于写代码。** 我们都已经见识过 Agent 在编程上的威力，但我们希望 Roam 成为超越编程的各类交互之家。Roam 旨在成为一座小小的花园，逐渐融入并成为你日常生活中重要的一部分。

## Pi Roam 能够自我构建

和 Pi 一样，Roam 对自身有着足够深入的理解，能够不断扩展自己。你可以在会话中让它打造一个看板（Kanban），而这个看板随后就能成为编排和调度 Roam 的一种方式。

Roam 的架构设计让 Harness 能够建立在坚实的基础之上——即便你不断改动上层的东西，底层依然稳固可靠。例如，在多人共同参与时，确保数据不会损坏，访问控制始终得到严格执行。就连内置的编程应用，也是基于实现这些保障的内部 Chord 系统编写的。这意味着 Roam 本身只是一个精巧的底座，绝大部分功能都由这些插件构成。你完全可以停用所有默认插件，从零开始，把 Roam 塑造成连我们都未曾设想过的样子。

## 为什么选择 Web

当下有一种趋势，是把 Agent 工具做成原生应用。我们刻意选择了相反的道路，将 Roam 构建在开放的 Web 协议之上；因此，我们的桌面应用只是对同一套网页的轻量封装。

- **无需安装应用即可使用。** 对我们来说很重要的一点是，只要打开浏览器就能直接进入。我们同样确保你邀请的人也能如此：把链接发给他们，几秒钟内就能加入，甚至不需要注册账号。
- **处处可用。** 同一套页面既能运行在桌面电脑上，也能运行在手机上，行为差异微乎其微。
- **万物皆可链接。** 一切都有自己的地址，这意味着你可以把某个会话或对象的链接直接粘贴到聊天里，任何拥有相应权限的人点开就能直达。
- **它是开放的。** 在你与分享对象之间，没有任何应用商店或中间商横亘其中。我们提供 Radius 作为省心的辅助服务，但你完全可以全程自行部署和运行。

## 公开 Alpha 阶段说明

Roam 目前处于 Alpha 阶段，我们也清楚还有不少功能尚未就绪。我们有一长串计划陆续推出的特性，包括沙箱隔离、备份存储、定时任务等等。

- **沙箱隔离。** 我们目前尚未提供沙箱功能。Agent 运行时拥有所在机器的完整访问权限，也就是你在 CLI 中熟悉的“yolo 模式”。角色权限决定了 Agent 能对 Roam 内部的事物做什么，而不能限制它在 Shell 中做什么。沙箱功能即将到来。
- **Windows。** Windows 构建版本目前仍处于实验阶段，进度落后于 Mac 应用。
- **Linux。** 目前还没有桌面应用，但你可以直接使用 Web 应用。

## 与你共建

最重要的是，Pi Roam 生来就是为了由你塑造。我们并不知道大家会用它玩出哪些花样，但我们非常期待看到这些用法，也会全力以赴让它们为你运转得更好。欢迎写信至 [`feedback@earendil.com`](mailto:feedback@earendil.com)，或者在 Discord、X 上找到我们——又或者，在维也纳某家咖啡馆里偶遇我们。

::: info 译者说明
本文为 Earendil 原文的完整中文译文，原文配图随文章授权使用。文中的功能状态与平台支持情况对应原文发布日期。中文译文及适配部分经授权按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans) 发布；如有歧义，请以[英文原文](https://earendil.com/posts/pi-roam/)为准。
:::

## 继续阅读

- [选学专篇：Pi Roam 多人协作 Agent OS（Public Alpha）](/guide/pi-roam)
- [延伸专篇：Radius 推理、会员、BYOK 与 MCP](/guide/radius)
- [英文原文：Pi Goes Roaming](https://earendil.com/posts/pi-roam/)
- [上一篇：发布 Pi Roam 与种子轮融资](/translations/announcing-roam-and-seed)
- [下一篇：展望未来](/translations/looking-ahead)
