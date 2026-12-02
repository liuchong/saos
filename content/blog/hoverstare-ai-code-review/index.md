---
title: "HoverStare：真正会读仓库的“凌空瞪” AI 代码审查工具"
date: "2026-12-02T12:00:00+08:00"
description: "Rust 单文件静态二进制实现的多引擎代码审查与 Issue/PR 对话开发代理，不再只盯着裸 diff 看"
---

以前在 CI 里用过的很多 AI Review 脚本都有个通病：直接把一段 git diff 往大模型里一扔，然后就开始满屏幕挑毛病、背八股文。稍微复杂点的改动，函数签名没改但外部调用方全断了，或者基线分支刚合了另一套约定，只看 diff 根本看不出来，净添乱。

[HoverStare](https://github.com/liuchong/hoverstare) 就是冲着这件事写的——名字取自周星驰电影里的梗“凌空瞪”（一只眼球悬在半空直勾勾盯着你的代码看），用 Rust 写成单个静态二进制文件，也配了一套专门的项目文档站 [liuchong.org/hoverstare/](https://liuchong.org/hoverstare/)。

### 它跟普通 Diff 审查的区别

- **真能进仓库查上下文**：内置 `read_file`、`grep`、`glob`、`list_dir`、`show_base_file`、`git_log` 这些只读勘察工具，能沿调用链反查跨文件契约断裂、漏改分支和基线演进，而不是对着局部几行瞎猜。
- **多路并发投票 + 独立复核器**：按正确性、并发、安全等维度多路审查并按相似度聚类，孤立发现还要过一道严格 Schema 的独立校验器（`confidence >= 0.6`），减少误报废话。
- **增量跟踪与自动消解**：行号锚定带隐藏指纹，你改完代码再次 push 上去时，它只审增量部分，修掉的隐患会自动解决对应讨论线程。
- **6 引擎与多服务商热切换**：既可以用内置四协议 `NativeChatClient`，也可以通过本地环回中继桥接隔离的 `claude`、`codex`、`agy`、`opencode`、`pi`，支持首字节前故障切换。
- **在 Issue/PR 线程里直接开发**：不仅能挑错，还能在 Issue 里讨论方案、喊一句 `@hoverstare go` 自动拉 PR、排队追改，并支持签名提交与 `@hoverstare merge` 合并。
- **对 CI 安全的失败开放**：配置错误快速失败阻断，而模型超时或网络抖动默认不卡死 CI；外部 Fork PR 也会自动降级为只读内置模式且隔离环境变量。

这个博客所在的 [SAOS](https://github.com/liuchong/saos) 仓库就已经接了 HoverStare，平时 PR 和提交前看一眼确实踏实很多。

### 仓库

详细七章手册、安装配置和 crates.io 发行版信息见仓库：

[https://github.com/liuchong/hoverstare](https://github.com/liuchong/hoverstare)
