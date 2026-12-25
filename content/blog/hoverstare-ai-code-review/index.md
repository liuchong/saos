---
title: "HoverStare，一个会自己翻仓库的代码审查工具"
date: "2026-12-02T12:00:00+08:00"
description: "名字来自周星驰电影里的“凌空瞪”，Rust 单二进制实现的仓库感知型 AI Code Review 与对话开发代理"
keywords:
  - AI Code Review
  - 代码审查
  - Rust
  - 对话开发
---

[HoverStare](https://github.com/liuchong/hoverstare) 这个名字取自周星驰电影里的“凌空瞪”——想象一颗眼球悬在半空，直勾勾盯着你提交的代码看。

以前试过不少 CI 里的 AI 审查脚本，最大的问题就是它们只看一段裸 diff。稍微复杂一点的改动，比如改了函数语义但调用方分布在别的文件里，或者基线分支早就有别的约定，只盯着改动那几行根本看不出来，反而爱挑一堆无关痛痒的格式毛病。

HoverStare 用 Rust 编译成一个单独的静态二进制，不把 diff 一股脑扔给模型就完事，而是给它配了 `read_file`、`grep`、`glob`、`list_dir`、`show_base_file`、`git_log` 这些只读工具，让它真像个老工程师一样顺着调用链自己翻仓库。

### 几个实际用起来比较省心的点

评审的时候可以跑多路并行（比如分别侧重正确性、并发和安全），结果按相似度聚完类，单票冒出来的问题还要再过一道带严格 Schema 的独立校验器，把没根据的误报尽量拦掉。行号锚定带了隐藏指纹，你改完代码再次 push 上去时，它只审增量，修掉的隐患对应的讨论串也会自动解决。

底层同时支持 6 种引擎：既可以直接走内置的四协议客户端，也能通过本地环回中继桥接隔离运行的 `claude`、`codex`、`agy`、`opencode`、`pi`，并且支持多 Provider 配置和首字节前自动故障切换。

除了审代码，它也能在 Issue 和 PR 讨论区里直接干活——聊清方案后敲一句 `@hoverstare go` 就能拉分支开 PR，继续排队追改、做 GPG 签名提交，最后 `@hoverstare merge` 合进去。安全边界也没含糊：配置写错了立刻报错失败，而模型超时或网络抖动默认 fail-open 不卡死 CI；外部 Fork 来的 PR 会自动降回只读内置模式，并清空外部进程环境变量。

现在这个博客的源码仓库 [SAOS](https://github.com/liuchong/saos) 自己就已经接上了 HoverStare，具体的七章使用手册和配置例子都放在 [liuchong.org/hoverstare/](https://liuchong.org/hoverstare/)，拿来即用就行。
