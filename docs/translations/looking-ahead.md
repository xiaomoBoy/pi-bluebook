---
title: 展望未来
description: Colin Daymond Hanna 在 Earendil 发布的文章《Looking Ahead》的完整中文译文，回顾 2026 年 Pi、Pi Durable、Radius 与 Pi Roam 的进展，并展望新一年的目标。
prev:
  text: Pi 开始漫游
  link: /translations/pi-roam
next:
  text: 回到译文总览
  link: /translations/
---

<span class="library-status">Earendil 官方授权中文译文 · 20</span>

# 展望未来

> - **原文标题**　*Looking Ahead*
> - **作者**　Colin Daymond Hanna，Earendil `<rfc@earendil.com>`
> - **发布日期**　2026-12-21
> - **原文地址**　[earendil.com/posts/looking-ahead](https://earendil.com/posts/looking-ahead/)
> - **授权说明**　经 Earendil 授权改编与翻译（*Adapted and translated with permission from Earendil.*）
> - **译文许可**　[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)

今天，Earendil 宣布发布 [Pi Roam](https://pi.dev/roam) 公开 Alpha 版。Pi Roam 让我们得以一窥未来——它让可塑软件成为人们可以共同构建的事物。它的根基非常扎实，我们期待结合大家的反馈，持续打磨并完善它。

岁末时节，人们总会自然而然地停下脚步，回望过去一年所取得的成果，并展望即将到来的一年。

今年 4 月，Earendil 收购了 Pi。起初，我们希望证明自己能够成为 Mario 倾注在 Pi 中的软件、社区与原则的称职守护者。回看这一年，我认为我们已经兑现了最初的目标。

Pi 已经证明，自己是驾驭 AI 最重要的开放协议与生态之一。`pi-ai` 是用于统一各大 LLM 接口的 API，它不仅驱动着 Pi 和 DeepSeek Harness，最初也曾驱动 OpenClaw；仅从 11 月中旬到 12 月中旬，它的下载量就达到了 6400 万次。

Pi CLI 已被公认为极简而高效的编程 Agent，在效率方面始终[领先于所有同类产品](/translations/pi-minimal-performant)。世界各地数十万开发者和无数公司都在使用它，借此亲手塑造自己交付软件的工具。

于是，我们花了一段时间夯实基础，然后就开始放手大干起来。

10 月，我们推出了 [Pi Durable](https://pi.dev/durable)。Pi Durable 是一款全新的 Agent Harness，用于打造可塑、稳健、能经受崩溃考验的 Agent，可用于在各种界面之上构建支持多人参与、形态各异的 Agent 体验。Pi Durable 将控制权交到你手中，是驾驭前沿模型的强大框架。

上周，Earendil 推出了 [Radius](https://radius.earendil.com)（此处应插入全屏广告）。Radius 为 Pi 提供可选的扩展能力。Earendil 是一家营利性的公益公司，而 Radius 正是我们的商业化路径。有些扩展 Pi 的方式需要投入资源来提供，我们也会为这些资源收费。但同样重要的是，我们希望人们使用 Radius 是出于主动选择，并收获真正双赢的体验。即便不搭配 Radius，Pi 也应当始终运转良好、保持完全中立，每个人也始终可以自由地把自己的工具与方案接入 Pi。

而今天，团队正式揭晓过去几个月倾力打造的成果——一款构建在 Pi Durable 之上的 Agent 操作系统 [Pi Roam](https://pi.dev/roam)，并于今日开启公开 Alpha。

从表面上看，Pi Roam 似乎与其他桌面端编程 Agent 应用相差不大。但 Pi Roam 内置了一组强大的原语，供你自由扩展并塑造成自己的工具。借助 Pi Roam，你可以随时随地、与任何人一起创造任何东西。它为你提供一套完全生成式的用户界面，以及结构化的后端，可用于构建稳健的分布式应用。你可以把 Pi Roam 分享给任何连上互联网的人，让他们与你一同构建；也可以在任何装有网页浏览器的设备上，访问你的会话以及你所构建的一切。最后，Pi Roam 中的一切都是插件——可以被修改、开启或关闭，也可以被扩展，让你随心定制，把 Pi Roam 真正变成属于你自己的系统。

Pi Roam 由我们称之为 Roaming 的 Radius 服务提供支持。目前，Roaming 为 Pi Roam 提供端口转发与网络连接能力，未来还将提供备份、存储与远程计算。在公开 Alpha 期间，Roaming 将对所有用户免费开放。

对 Earendil 而言，这是忙碌的一年。那么，我们对明年的目标是什么？

首先，我们会竭尽全力，持续打磨今年构建出的各项原语的品质。我们深知，Earendil 的工程水准与我们打造的产品，代表着品质与效率。要向大家兑现这份承诺，需要持续不断的努力与用心。

其次，我们希望让这些原语不断壮大，把它们交到世界各地的工匠与公司手中。世界正疾驰向一个充满对 Agent 的恐惧（抑或机遇？）以及递归自我改进的阴影（抑或希望？）的未来，我们认为，用开放的工具与协议去驾驭 AI，正变得愈发紧迫。从根本上说，我们相信真正值得恐惧的只有恐惧本身——但前提是，我们每个人都能对自己日益依赖的工具保有自主权与控制权。

最后，我们计划向你们所有人学习。整个 2026 年，我们一直专注于自己的工坊与产品，用心打磨我们认为极简、强大且持久的原语。然而，对于如此通用的技术而言，我们在设计与构建阶段所能预见的终究有限；我们深知，要把这些原语真正桥接到每个人的日常生活中，前方仍有大量工作要做。

我们期待与大家携手迎接这一挑战。

祝愿大家度过一个宁静惬意的假期。愿你们怀着希望、对可能性的憧憬，甚至一丝惊奇感步入新的一年。也许，Pi Roam 也能为此贡献一份力量。

::: info 译者说明
本文为 Earendil 原文的完整中文译文。中文译文及适配部分经授权按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans) 发布；如有歧义，请以[英文原文](https://earendil.com/posts/looking-ahead/)为准。
:::

## 继续阅读

- [选学专篇：Pi Roam 多人协作 Agent OS（Public Alpha）](/guide/pi-roam)
- [选学专篇：Radius 推理、会员、BYOK 与 MCP](/guide/radius)
- [英文原文：Looking Ahead](https://earendil.com/posts/looking-ahead/)
- [上一篇：Pi 开始漫游](/translations/pi-roam)
- [回到译文总览](/translations/)
