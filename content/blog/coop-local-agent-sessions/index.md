---
title: "让本机几个 AI 编程会话互相协作的 coop"
date: "2026-12-02T16:00:00+08:00"
description: "不换工具也不迁工作区，直接在本机发现、探活并定向投递指令，让 Codex、Cursor、Claude Code 等独立会话互相配合"
keywords:
  - AI 编程会话
  - 多 Agent 协作
  - Codex
  - Cursor
---

现在写代码很少只开一个 AI 窗口了。经常是这边主会话正在改实现，旁边又开着 Codex、Cursor、Claude Code 或 OpenCode 查别的问题或者做代码复核。两边明明都在同一台电脑上，以前却得靠人站在中间来回复制结果、粘贴上下文，挺累的。

既然这些工具各自已经有活生生的原生会话、模型和工作区，其实没必要再套一层封闭外壳，直接在本机把它们连起来互相发消息就行。[coop](https://github.com/liuchong/coop) 干的就是这个事（仓库图标画了三只用电路连在一起的电子小鸡，还挺形象）。

装好之后，命令行或者登记了 Skill 的对话都能直接查到本机各个工具里正在跑的会话：

```sh
coop agents catalog
coop agents discover
coop agents list --provider codex --scope desktop
coop agents probe --ref "$target_ref"
```

核对好目标工具、项目路径和原生会话 ID 就能把任务直接发过去，发完还能把同一个会话的最新进展读回来确认对方实际改了什么。两方结对写代码和独立复核、多成员工作组事先划清写入边界、或者往本机所有对话群发一条公共规则更新（暂停中的对话下次恢复时再自动补读），这些场景都能跑通；发指令前也会看现场状态，区分立即接续、工作间隙插话、排队还是只读看历史，不随便打断正在跑的构建。

安装直接用 `bun tools/install.mjs`，源码和运行产物分开放在 `~/.coop/source` 和 `~/.coop/install`，命令链到 `~/.local/bin/coop`。万一哪个桌面客户端升级改了底层接口，直接顺着留好的源码修完重装就能接着用。
