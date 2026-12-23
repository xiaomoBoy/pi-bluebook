---
layout: home
title: Pi Coding Agent 中文教程
titleTemplate: ':title｜从入门到可控 Agent 工作流'
description: 面向中文初学者的 Pi Coding Agent 系统教程，从安装和第一次可验收任务开始，逐步掌握 Session、Context、Skill、Extension 与长期 Agent 工作流。
---

<main class="bluebook-home">
  <section class="bluebook-hero" aria-labelledby="bluebook-title">
    <div class="bluebook-hero__main">
      <p class="bluebook-kicker"><span>PI BLUEBOOK</span><span>开放学习版 · 2026</span></p>
      <h1 id="bluebook-title">Pi Coding Agent 学习蓝皮书</h1>
      <p class="bluebook-deck">从安装和第一次可验收任务开始，逐步理解 Session、Context、Skill、Extension 与长期工作流。</p>
      <p class="bluebook-intro">一条为中文初学者重新编排的终端 Coding Harness 学习路线。先把一件真实的小事做完整，再一层一层搭出自己的 Pi。</p>
      <div class="bluebook-actions">
        <a class="bluebook-button bluebook-button--primary" href="/guide/start-here">从零开始操作</a>
        <a class="bluebook-button" href="/guide/introduction">系统阅读全书</a>
      </div>
    </div>
    <aside class="bluebook-edition" aria-label="本书概况">
      <div class="bluebook-edition__mark" aria-hidden="true">P<span>.</span></div>
      <p class="bluebook-edition__label">CURRENT EDITION</p>
      <dl>
        <div><dt>主线课程</dt><dd>14 课</dd></div>
        <div><dt>配套案例</dt><dd>11 项</dd></div>
        <div><dt>授权译文</dt><dd>20 篇</dd></div>
        <div><dt>核验基线</dt><dd>Pi 1.11.0</dd></div>
      </dl>
      <p class="bluebook-edition__note">网站与原创内容采用 MIT License</p>
    </aside>
  </section>
  <section class="bluebook-principle" aria-label="本书方法">
    <span>本书方法</span>
    <strong>场景 → 概念 → 实操 → 验收</strong>
    <p>每一课都要留下一个能由你亲自检查的结果。</p>
  </section>
  <section class="bluebook-section" id="reading-map">
    <header class="bluebook-section__header">
      <div>
        <p>READING MAP</p>
        <h2>一条主线，六个功能入口</h2>
      </div>
      <p>先按主线学习，再到案例练习；遇到问题查手册，需要扩展时看插件，想追溯完整观点再读授权译文。</p>
    </header>
    <div class="bluebook-map">
      <a class="bluebook-map__item bluebook-map__item--primary" href="/guide/introduction">
        <span>01 · CORE CURRICULUM</span>
        <h3>蓝皮书主线</h3>
        <p>全站的核心。从导论进入，经过 5 个模块、14 课，完整走到扩展、VPS 与安全验收。</p>
        <b>从导论开始 →</b>
      </a>
      <a class="bluebook-map__item" href="/cases/">
        <span>02 · LAB</span>
        <h3>实操案例</h3>
        <p>与课程章节对应，提供材料、步骤、预期结果和验收清单。</p>
        <b>进入案例库 →</b>
      </a>
      <a class="bluebook-map__item" href="/reference/">
        <span>03 · REFERENCE</span>
        <h3>参考手册</h3>
        <p>FAQ 找短答，故障手册按症状排查，热词表解释陌生概念。</p>
        <b>按问题查找 →</b>
      </a>
      <a class="bluebook-map__item" href="/plugins/">
        <span>04 · PLUGINS</span>
        <h3>插件推荐</h3>
        <p>从 98 条推文实践中整理，按需求、来源和风险选择，不做一键全家桶。</p>
        <b>查看选择地图 →</b>
      </a>
      <a class="bluebook-map__item" href="/releases/">
        <span>05 · RELEASE ARCHIVE</span>
        <h3>版本更新</h3>
        <p>检索每个正式版本的发布日期、功能变化、破坏性调整与问题修复。</p>
        <b>查询版本记录 →</b>
      </a>
      <a class="bluebook-map__item" href="/translations/">
        <span>06 · AUTHORIZED TRANSLATIONS</span>
        <h3>授权译文</h3>
        <p>经 Earendil 授权发布的二十篇完整中文译文，保留原文信息、授权声明与图片署名。</p>
        <b>进入译文专区 →</b>
      </a>
    </div>
    <aside class="bluebook-notes-strip">
      <span>AUTHOR'S NOTES</span>
      <p><strong>小墨同学札记</strong>保留已定稿的 2026.08–09 原始探索推文档案、个人串读与导读。它是素材与思考记录，不替代主线核验教程。</p>
      <a href="/journey/">阅读札记 →</a>
    </aside>
  </section>
  <section class="bluebook-section" id="catalog">
    <header class="bluebook-section__header">
      <div>
        <p>THE CURRICULUM</p>
        <h2>五个模块，从安装走到稳定工作流</h2>
      </div>
      <p>主线按学习依赖排序。已经能启动 Pi 的读者，可以从第二模块进入真实任务。</p>
    </header>
    <div class="bluebook-catalog">
      <article class="bluebook-module bluebook-module--lead">
        <div class="bluebook-module__number">01</div>
        <div class="bluebook-module__body">
          <p class="bluebook-module__meta">MODULE ONE · 4 LESSONS + PLATFORM & MAINTENANCE</p>
          <h3>安装与基础设置</h3>
          <ol>
            <li><a href="/guide/before-install"><span>01</span>安装前检查</a></li>
            <li><a href="/guide/install-pi"><span>02</span>安装并启动 Pi</a></li>
            <li><a href="/guide/windows-setup"><span>WIN</span>Windows 中文路径</a></li>
            <li><a href="/guide/connect-model"><span>03</span>登录与模型设置</a></li>
            <li><a href="/guide/ready-to-work"><span>04</span>从练习目录开始</a></li>
            <li><a href="/guide/lifecycle-management"><span>维护</span>更新、退出与卸载</a></li>
          </ol>
          <p class="bluebook-module__result"><span>完成标志</span>能在独立目录启动 Pi，并获得一次真实回复。</p>
        </div>
      </article>
      <article class="bluebook-module">
        <div class="bluebook-module__number">02</div>
        <div class="bluebook-module__body">
          <p class="bluebook-module__meta">MODULE TWO · 3 LESSONS</p>
          <h3>完成真实任务</h3>
          <ol>
            <li><a href="/guide/first-task"><span>05</span>第一次任务</a></li>
            <li><a href="/guide/files-and-context"><span>06</span>文件与工作目录</a></li>
            <li><a href="/guide/sessions"><span>07</span>会话的保存与续写</a></li>
          </ol>
          <p class="bluebook-module__result"><span>完成标志</span>知道 Agent 说“完成了”不等于真的完成。</p>
        </div>
      </article>
      <article class="bluebook-module">
        <div class="bluebook-module__number">03</div>
        <div class="bluebook-module__body">
          <p class="bluebook-module__meta">MODULE THREE · 2 LESSONS</p>
          <h3>长任务与上下文</h3>
          <ol>
            <li><a href="/guide/context-and-compaction"><span>08</span>上下文与压缩</a></li>
            <li><a href="/guide/prompt-caching"><span>09</span>提示缓存入门</a></li>
          </ol>
          <p class="bluebook-module__result"><span>完成标志</span>任务变长以后，仍然知道什么必须留下。</p>
        </div>
      </article>
      <article class="bluebook-module">
        <div class="bluebook-module__number">04</div>
        <div class="bluebook-module__body">
          <p class="bluebook-module__meta">MODULE FOUR · 3 LESSONS + PRINCIPLES</p>
          <h3>扩展自己的 Pi</h3>
          <ol>
            <li><a href="/guide/skills-extensions-packages"><span>10</span>Skill、Extension 与 Package</a></li>
            <li><a href="/guide/first-extension"><span>11</span>Extension 的需求与验收</a></li>
            <li><a href="/guide/subagents"><span>12</span>子 Agent 如何分工</a></li>
            <li><a href="/guide/how-pi-works"><span>原理</span>从 Prompt 到 Agent Loop</a></li>
          </ol>
          <p class="bluebook-module__result"><span>完成标志</span>从自己的需求出发，而不是堆满插件。</p>
        </div>
      </article>
      <article class="bluebook-module bluebook-module--wide">
        <div class="bluebook-module__number">05</div>
        <div class="bluebook-module__body">
          <p class="bluebook-module__meta">MODULE FIVE · 2 LESSONS + CAPSTONE</p>
          <h3>建立稳定工作流</h3>
          <ol>
            <li><a href="/guide/vps-and-long-running"><span>13</span>长时间任务与 VPS</a></li>
            <li><a href="/guide/safety"><span>14</span>权限、隔离与验收</a></li>
            <li><a href="/cases/graduation-project"><span>结课</span>CASE 08 · 毕业项目</a></li>
          </ol>
          <p class="bluebook-module__result"><span>完成标志</span>搭出能继续、能恢复、也能核对的工作方式。</p>
        </div>
      </article>
      <article class="bluebook-module bluebook-module--wide">
        <div class="bluebook-module__number">选学</div>
        <div class="bluebook-module__body">
          <p class="bluebook-module__meta">ELECTIVES · 3 DEEP-DIVES · 不打断 14 课主线</p>
          <h3>Pi 生态选学专篇</h3>
          <ol>
            <li><a href="/guide/radius"><span>Radius</span>Radius：推理、会员、MCP 与共享接入</a></li>
            <li><a href="/guide/pi-durable"><span>Durable</span>Pi Durable：中断后可恢复的 Agent 框架</a></li>
            <li><a href="/guide/pi-roam"><span>Roam</span>Pi Roam：从终端走向多人协作的 Agent OS</a></li>
          </ol>
          <p class="bluebook-module__result"><span>阅读原则</span>全部可选，不改变 Pi CLI 中立性与 14 课核心路线。</p>
        </div>
      </article>
    </div>
    <aside class="bluebook-notes-strip">
      <span>NEWSLETTER</span>
      <p><strong>小墨 AI 邮件周报</strong>每周最多 1 封，同步 Pi 最新插件排雷、Agent 省 Token 实操与长文精华，全免费防失联。</p>
      <a href="https://xiaomovps.substack.com" target="_blank" rel="noopener noreferrer">免费订阅 →</a>
    </aside>
  </section>
  <section class="bluebook-start">
    <div>
      <p>START HERE</p>
      <h2>不用先把所有概念学完。</h2>
      <span>准备一个练习目录，完成第一个可以亲自验收的结果。</span>
    </div>
    <a class="bluebook-button bluebook-button--primary" href="/guide/start-here">从零开始操作</a>
  </section>
</main>
