---
title: Radius
description: Earendil 官方文章《Radius》的完整中文译文，宣布 Radius 走出 Alpha 并推出会员计划，详解 Pi 原生推理服务 Radius Inference、定价与赠送额度、组织管理以及实际用例。
prev:
  text: Cloudflare 上的 Pi Durable
  link: /translations/pi-durable-on-cloudflare
next:
  text: 发布 Pi Roam 与种子轮融资
  link: /translations/announcing-roam-and-seed
---

<span class="library-status">Earendil 官方授权中文译文 · 17</span>

# Radius

> - **原文标题**　*Radius*
> - **作者**　Earendil `<rfc@earendil.com>`
> - **发布日期**　2026-12-10
> - **原文地址**　[earendil.com/posts/radius](https://earendil.com/posts/radius/)
> - **授权说明**　经 Earendil 授权改编与翻译（*Adapted and translated with permission from Earendil.*）
> - **译文许可**　[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)

今天，Earendil 很高兴宣布 [Radius](https://radius.earendil.com) 正式走出 Alpha 测试阶段，并推出 Radius [会员计划](https://radius.earendil.com/pricing)。

Radius 为 Pi 提供延伸能力，第一步从推理服务开始。即日起，Pi 用户可以按每月 $15 到 $195 的档位成为 Radius 会员，在 Pi 中使用由 Earendil 精选的前沿闭源与开源语言模型、图像模型和决策模型。Radius 会员每消费 $5，即可额外获赠 $1 免费额度。

## 什么是 Radius？

在回答这个问题之前，先稍微聊聊 Pi 可能会有帮助。在 Earendil，我们打造 Pi 的目标是让它成为一个人人都能自由改造的开放 Harness，而保障 Pi 用户的选择自由正是其中至关重要的一环。Pi 用户可以自由选择并定制自己的推理服务商、模型、工具、上下文和扩展。

不过，我们也在 Earendil 越来越多地看到一些能为 Pi 用户带来双赢的扩展方向。其中一部分，比如 Codemode 和 MCP，更适合直接内置到开源的 Pi 当中；而另一部分——比如 Pi 原生推理服务、产物（artifact）存储或远程设备管理——需要真金白银的运维成本才能持续运转。为了可持续地提供这类服务，Earendil 将通过 Radius 对外销售它们。

Pi 一向以高性价比著称。总体而言，我们的目标是持续压低“每完成一项成功任务的成本”。实现这一目标，一部分靠 Radius 的工程能力：挑选合适的模型与提供商，并把它们的高效性能发挥出来；另一部分则靠规模效应：把不同产品中 Pi 用户的需求汇聚在一起，就能拿到更优的价格，再把省下来的成本回馈给 Radius 会员。

这就是 Radius：它用可选的付费产品与服务来延伸 Pi，目的是让 Pi 的使用体验更好、运行效率更高。

## Radius Inference

我们打造的第一款 Radius 产品是 Radius Inference。它是一款独具特色的推理引擎，因为它天生就“懂” Pi。它把 Pi 的高度可塑性延伸到了推理层，让用户可以直接在 Pi 界面里创建虚拟模型、配置路由规则、查看用量分析并设定预算。

当你在 Pi 中将 Radius 选为推理服务商时，就能用上一份精选的语言、决策与图像模型清单，它们背后的服务提供商全部由 Earendil 工程团队逐一挑选。Radius 还在 Pi 中自带专属的 MCP 服务器，直接接入 Radius API，从而把网页搜索（由 Parallel 提供支持）、产物管理以及管理员控制等能力无缝带入你的 Pi 会话。

过去几个月里，我们一直在 Alpha 阶段打磨和测试 Radius Inference；今天，它正式面向所有用户全面开放。感谢每一位抽出时间向我们反馈意见的朋友。Radius Inference 是在 OpenRouter 的协助下构建的，我们与 OpenRouter 紧密合作，力求为 Pi 用户带来出色的体验。

## Radius 的计费与付费方式

此前，用户一直是通过按量预充值（Pay-As-You-Go，简称 PAYG）的方式为 Radius 付费。今天，我们正式推出 Radius 会员计划：每消费 $5，即可获赠 $1 免费额度。Radius 会员按月提供 $15 至 $195 的不同档位。例如，$15 的会员套餐每月附赠 $3 免费额度，合计可用 $18。免费额度的条款与数量可能会随情况调整。

Radius 会员计划面向日常深度使用 Pi 的用户。还有不少用户正在用 Pi 和 Pi Durable 构建 Agent 应用，这类场景下 PAYG 往往更为合适。Radius 提供了服务账号（service account）和 API Key 来优化这类开发与运行体验。PAYG 用户同样享有免费额度回馈：通过 PAYG 在 Radius 上每消费 $1,000，即可获赠 $100 免费额度。

你可以自由混用会员订阅与 PAYG，在会员额度与赠送额度用完后随时充值续用。

我们深知，许多用户已经把各大模型实验室及其他服务商提供的丰厚订阅方案用得得心应手。我们也在持续努力，确保这些订阅在 Pi 中都能流畅使用——就在昨天，我们还上线了让 Google AI Ultra 订阅额度直接在 Pi 中可用的集成。Radius 会员计划旨在提供另一种形态的订阅：它在前沿模型与开源技术栈之间为你保留最大程度的选择空间，同时依然带来实实在在的有效省费。

## 组织与团队管理

Radius 从一开始就同时面向个人与组织设计。个人用户可以建立“个人（Personal）”组织，也可以把同事、家人或朋友加入共享的 Radius 组织。Radius 的许多功能以及 Radius API，都是围绕组织的日常管理需求来设计的。

## Radius 实践示例

### 团队通过 Radius 为成员配置 Pi

每位团队成员按各自所需档位开通 Radius 订阅。工程团队在此之上共享一份总预算，内部运行的各个 Agent 也各自拥有独立预算，管理员可以一目了然地查看并为它们的开销设限。团队还可以为所有人配置一个名为 `default` 的虚拟模型，并在后台随时切换实际驱动它的模型——比如 Opus 5.5、Gemini 4 Neon 或 GPT 5.6 Sol。成员们无需改动自己的 Pi 配置：他们照常选用 `default`，就能自动用上后台切换后的模型。Radius 规则还能替上下文“瘦身”：遇到大型变更时，`git diff` 往往会吐出成千上万行模型根本用不上的内容；自定义规则可以在内容送达模型前先行裁剪，让模型读得更少，团队花得也更少。

### 用 Radius 驱动基于 Pi Durable 构建的 Agent

Triagent 是 Earendil 基于 Pi Durable 构建的一个内部 Agent，用来协助分流 Pi 的 GitHub Issue。它在 Radius 中拥有自己的专属服务账号，并设置了每日预算上限。这样一来，我们随时清楚它花了多少钱；即便有人一下子刷出一大堆 Issue 让它忙个不停，预算上限也会在开销失控之前及时刹住车。

## 结语

Radius 才刚刚起步，推理服务只是第一层。我们正在全力打造更多用 Radius 延伸 Pi 的方式。路线图上的下一站，是让 Pi 变得更持久、更便于远程使用、也更适合多人协作的基础设施。敬请期待。

点此[加入 Radius](https://radius.earendil.com/pricing)。

想了解更多关于 Radius 的信息，请访问 [radius.earendil.com](https://radius.earendil.com)，或查阅位于 [docs.earendil.com/radius](https://docs.earendil.com/radius) 的 Radius 文档。

::: info 译者说明
本文为 Earendil 官方文章的完整中文译文。文中的价格档位、赠送额度规则及模型名称均对应原文发布日期（2026-12-10）时的说明。中文译文及适配部分经授权按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans) 发布；英文原文版权归 Earendil 所有。如有歧义，请以[英文原文](https://earendil.com/posts/radius/)为准。
:::

## 继续阅读

- [选学专篇：Radius 推理、会员、BYOK 与 MCP](/guide/radius)
- [英文原文：Radius](https://earendil.com/posts/radius/)
- [上一篇：Cloudflare 上的 Pi Durable](/translations/pi-durable-on-cloudflare)
- [下一篇：发布 Pi Roam 与种子轮融资](/translations/announcing-roam-and-seed)
- [返回：官方授权译文目录](/translations/)
