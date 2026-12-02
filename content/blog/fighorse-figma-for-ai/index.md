---
title: "fighorse：给 AI 喂 Figma 数据的瑞士军刀"
date: "2026-12-02T11:30:00+08:00"
description: "纯 Rust 实现的 Figma CLI 与 MCP 服务，不瞎猜直接生成代码，而是把设计稿结构、Token、截图和资源稳稳交给 AI 消费"
---

现在让 AI 照着设计稿写界面，最大的卡点往往不是模型写不出 CSS，而是 Figma 本身接口返回的数据又臃肿又零散：直接塞一整页 JSON 进去，Context 瞬间炸掉；单靠截一张整图让模型“看图说话”，字号、间距、圆角和颜色 Token 全靠猜，还原度一塌糊涂。

所以做了 [fighorse](https://github.com/liuchong/fighorse)，定位很清楚：它自己**不生成业务代码**，而是把 Figma REST API 数据整理成适合 AI 编程工具和工程师稳定消费的白盒上下文——包括精简结构树、设计 Token、节点截图、切图导出、团队资源目录以及接口自发现能力。

### CLI 为核，MCP 为壳

核心逻辑全做成可脚本化、可单独调试的 Rust CLI，默认跑命令行不会后台常驻端口；需要让 Cursor、Codex、Claude Code 或 OpenCode 直接调的时候，再由同一套内核包一层 MCP 暴露出去：

```bash
cargo build --release
./target/release/fighorse install --default --apply --source ./target/release/fighorse
fighorse auth login --token "$FIGMA_TOKEN"
fighorse quickstart
```

用的时候直接从 Figma 复制具体 Frame、Component 或 Group 的链接去查节点，别一上来丢整个 Canvas。要是想先盘点整个团队或项目下有什么文件，可以先只读列出目录树：

```bash
fighorse resource catalog "https://www.figma.com/files/<root>/team/<team-id>"
```

先拿对上下文，比让模型盲写十轮再返工省事得多。

### 仓库

文档有英文、中文和俄文版本，详细命令和 MCP 接入方法都在仓里：

[https://github.com/liuchong/fighorse](https://github.com/liuchong/fighorse)
