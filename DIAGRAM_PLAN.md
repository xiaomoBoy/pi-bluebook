# 蓝皮书图解放置清单

`docs/diagrams/` 保存 Diagram Design 的自包含 HTML 源稿；网站引用的 SVG 位于 `docs/public/images/diagrams/`。全部 12 张图解均使用项目根目录 `.diagram-design` 指定的 `pi-bluebook` 样式（`960×600`，暖白背景 `#fbfaf6`，无外部字体导入，无阴影渐变）。

| 图解 | 主要插入位置 | 复用位置 | 解决的问题 |
| --- | --- | --- | --- |
| `pi-harness-overview` | FAQ「Pi 到底是什么？」（`docs/reference/faq.md`） | 热词「Agent Harness」（`docs/reference/glossary.md`） | 把模型、工具、文件、Session 与 Pi 的职责放进一张图 |
| `local-agent-model` | FAQ「本地 Agent 和本地模型是一回事吗？」（`docs/reference/faq.md`） | 暂不复用 | 区分 Agent 运行位置与模型推理位置 |
| `context-session-compaction` | FAQ「Context 和 Session 有什么区别？」（`docs/reference/faq.md`） | 热词「Context Window」之后（`docs/reference/glossary.md`） | 区分完整历史、本轮输入、项目文件和压缩摘要 |
| `skill-extension-package` | FAQ「Skill、Extension 和 Package 有什么区别？」（`docs/reference/faq.md`） | 热词「Package」之后（`docs/reference/glossary.md`） | 用选择路径解释方法、运行能力和分发容器 |
| `project-trust-boundary` | FAQ「Project Trust 是不是沙箱？」（`docs/reference/faq.md`） | 第 14 课「权限、隔离与验收」（`docs/guide/safety.md`） | 区分项目资源加载闸门与操作系统隔离边界 |
| `graduation-project-flow` | CASE 08「Pi 蓝皮书毕业项目」（`docs/cases/graduation-project.md`） | 暂不复用 | 明确学习者、主 Session 与只读审阅 Session 的职责和验收门 |
| `pi-agent-loop` | 第 0 课「Pi 完整运行原理」（`docs/guide/how-pi-works.md`） | 暂不复用 | 展示从 Prompt 组装 Context、模型工具循环、写回 Session 到条件压缩的完整闭环 |
| `pi-agent-routes` | 参考手册「Pi、OMP 与 Selesai 怎么选」（`docs/reference/pi-forks.md`） | 暂不复用 | 区分 Pi 底层库、官方 Pi Coding Agent 与两个独立 fork（OMP / Selesai Code） |
| `portable-context-policy` | 札记「为什么 Pi 要把上下文留给用户改」（`docs/journey/why-pi-keeps-context-editable.md`） | 暂不复用 | 说明本地可读 Session 与上下文策略可跨模型迁移，但厂商内部 KV 缓存不可迁移 |
| `prefix-cache-compaction` | 札记「为什么 Pi 要把上下文留给用户改」（`docs/journey/why-pi-keeps-context-editable.md`） | 第 9 课「提示缓存入门」（`docs/guide/prompt-caching.md`） | 对比追加轮次复用相同前缀与 Compaction 改写前缀后重建缓存的边界 |
| `pi-family-ecosystem` | 导论「为什么要读这本 Pi 蓝皮书」（`docs/guide/introduction.md`） | FAQ「Pi 产品家族与 Pi CLI 的位置」（`docs/reference/faq.md`） | 理清 Pi AI、Pi Durable、Pi CLI（蓝皮书 14 课主线）、Pi Roam（不替代 CLI）与可选 Radius 的关系 |
| `pi-roam-radius-architecture` | 选学「Pi Roam：从终端走向多人协作的 Agent OS（Public Alpha）」（`docs/guide/pi-roam.md`） | 选学「Radius：Pi 原生推理、会员与 MCP 接入指南」（`docs/guide/radius.md`） | 展示 Pi Roam 本机数据主权与 Alpha 权限边界、可选且可替换的 Radius Roaming / Inference & MCP 层，以及开放 Web 多人协作入口 |

参考手册首页已经通过表格完成导航与比较，不再插图，避免重复表达。
