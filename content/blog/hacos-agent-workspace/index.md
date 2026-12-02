---
title: "Hacos：基于 Rust 与 Eliscript 的统一多引擎 AI 协同工作台"
date: "2026-12-02T16:30:00+08:00"
description: "Rust 2024 守护进程与 Eliscript 跨端 UI 贯通桌面、Web、移动、TUI、飞书双轨工作台、跨机 Control Mesh 与 PR 自动审查"
---

前面零散做了一堆各自解决具体问题的轮子：写给前端编译用的 [Eliscript](https://github.com/liuchong/eliscript)、接 IM 消息的 [DJ](https://github.com/liuchong/dj)、做跨文件代码审查的 [HoverStare](https://github.com/liuchong/hoverstare)、连本机对话的 [coop](https://github.com/liuchong/coop)。用到最后自然会冒出一个想法：如果把人类与多引擎 Agent 的协同工作流、桌面/移动客户端、IM 通道以及跨机状态控制面全部统一进一套干净的架构里，会长成什么样？

这就是最新的项目 [Hacos](https://github.com/liuchong/Hacos)（Harmonic Agent Concord Operating System）。后端核心与守护进程采用 **Rust 2024**，跨端界面统一使用 **Eliscript（`.eli`/`.elx`）**。

### 整体结构

整套系统围绕本地唯一的异步状态守护进程 `hacosd` 展开，向上支撑各种客户端形态，向外通过 Control Mesh 和云端网关连出去：

- **全端一套内核**：桌面端用 Rust 原生壳（`tao` + `wry`）配 CDP 浏览器控制与 macOS Computer Use；终端自带 `ratatui` TUI；Web、Capacitor Android/iOS 移动端与 VS Code 扩展全部共享同一套事件驱动语义，避免多端各自写一套状态逻辑然后开始漂移。
- **双轨飞书工作台与谨慎的 Inline AI**：左侧栏在物理上把 `💬 真实 IM` 和 `⚡ 纯 AI 任务` 完全隔开，自带本地矢量飞书动效表情与离线队列；嵌入其中的 `Inline AI` 只帮你填写编辑框草稿，绝不替人擅自外发消息。
- **本地控制面与跨机 Control Mesh**：`hacosd` 通过 WAL SQLite（`workspace.sqlite` / `mesh.sqlite`）独占管理状态，开放受控 Unix Socket，多台机器之间用简洁摘要加标准信封流转协作进度与脱敏补丁。
- **云端网关与只读审查**：`hacos-hub` 负责双向 Ed25519 联邦、加密反向隧道和盲推送；`hacos-review` 则在零外部代码执行边界内完成 GitHub PR 自动审查与受控补丁落地。

写到这篇为止，最近收藏列表里的 16 个项目就算按时间线全部串起来了。很多想法都是日常工作里觉得不顺手，先搓个小工具救急，跑通了再一点点沉淀成更稳的工程底座，一边写一边继续往后折腾。

### 仓库

详细上手指南、架构设计与路线图都在仓库首页：

[https://github.com/liuchong/Hacos](https://github.com/liuchong/Hacos)
