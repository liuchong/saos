---
title: "把这些都串起来的 Hacos"
date: "2026-12-02T16:30:00+08:00"
description: "用 Rust 2024 守护进程配 Eliscript 跨端界面，把多引擎协作、双轨飞书工作台、跨机 Control Mesh 和 PR 自动审查收进一套底座里"
keywords:
  - AI Agent 工作台
  - 控制平面
  - Rust
  - Eliscript
---

一路写下来，前面已经攒了一堆各自管一摊的独立工具：编译到 JS 的 [Eliscript](https://github.com/liuchong/eliscript)、接飞书和 Slack 的 [DJ](https://github.com/liuchong/dj)、读仓库审代码的 [HoverStare](https://github.com/liuchong/hoverstare)、还有把本机会话串起来的 [coop](https://github.com/liuchong/coop)。用到后面自然就会想，干脆把人类与多引擎 Agent 协同办公的界面、本地状态守护进程、IM 通道、跨机同步和云端审查合到一套统一的架构里，于是就有了最新的 [Hacos](https://github.com/liuchong/Hacos)（Harmonic Agent Concord Operating System）。

技术栈把前面顺手的东西都用上了：后端核心和守护进程是 **Rust 2024**，跨端界面统一用 **Eliscript（`.eli`/`.elx`）** 来写。

### 大致是怎么拼到一起的

整个本地核心收在唯一的异步守护进程 `hacosd` 里，通过 WAL 模式的 SQLite（`workspace.sqlite` 与 `mesh.sqlite`）独占管理状态，对外暴露受控 Unix Socket。上面接出来的所有客户端——`tao` + `wry` 做的原生桌面壳（带 CDP 浏览器控制和 macOS Computer Use）、终端里的 `ratatui` TUI、Web、Capacitor Android/iOS 移动端以及 VS Code 扩展——全都共用同一套事件驱动语义，免得每个端各写各的状态最后越来越歪。

工作台左侧特意在物理层面把 `💬 真实 IM` 和 `⚡ 纯 AI 任务` 完全隔开了，里头自带了 190 枚本地矢量飞书动效表情和离线写队列；嵌在输入框旁的 `Inline AI` 也定死了规矩：只帮你起草填入草稿框，绝不背着人自动外发任何消息。

往外延伸则分成两块：多台设备之间走 Control Mesh，用简明摘要加固定信封流转进度和脱敏补丁；云端这边由 `hacos-hub` 管双向 Ed25519 联邦、加密反向隧道和盲推送，`hacos-review` 在零外部代码执行的前提下做 GitHub PR 自动审查和受控补丁落地。

写到这里，博客侧边栏里收藏的 16 个项目就按时间线全部聊完了。回头看其实挺有意思，最早几个还是 2017、2018 年随手写的小工具，后来慢慢跟着日常工作流一路长出语言、编辑器、桌面小软件和整套 AI 协作底座。后面有新东西或者大改，再接着慢慢记吧。
