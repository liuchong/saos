---
title: "Fe（Femacs）：用 Rust 重新锻造 Emacs，以及先拆出来的独立 Lisp 运行时"
date: "2026-12-02T14:30:00+08:00"
description: "Fe 是铁，Rust 是铁锈——试着用真实多线程与原生界面重写 Emacs 内核，并先把零 C 依赖的 Elisp/Lisp 运行时拆了出来"
---

做了这么多年开发，编辑器绕不开还是会回到 Emacs。但实话实说，GNU Emacs 身上背的历史包袱也真重：单线程事件循环碰到大文件或者密集补全就容易卡顿，C 核心和上层 UI 绑得太紧，很多地方不是不想改，是结构上很难动。

所以起了 [Femacs](https://github.com/liuchong/femacs) 这个项目，简写叫 **Fe**——`Fe` 是铁的元素符号，而 `Rust` 正是铁氧化出来的锈，名字正好反过来合在一起，用 Rust 把平时已经习惯的那套编辑器内核重新锻造一遍。完整文档整理在 [femacs.com](https://femacs.com/)。

### 目标和当前进度

原则很明确：
- 保留真正让人离不开 Emacs 的东西——Lisp 可扩展性、庞大的包生态以及平时顺手的键位与配置习惯。
- 用 Rust 重写编辑器核心，靠真实多线程、增量解析、异步 I/O 和原生渲染把启动和编辑延迟的问题从根子上理顺。

目前翻译过来的 Rust 核心配上 macOS 原生 Swift Cocoa 前端已经在 Apple Silicon Mac 上能实际跑起来（性能基线仍在持续打磨，还不急着虚报加速倍数）。

同时把里面最通用的部分拆成了零 C 依赖的通用 Lisp 运行时和命令行 `v0.0.2`，以四个独立 crate 发布到 crates.io：`elisp`、`lisp`、`lisp-std`、`lisp-vm`。它现在也是 [Eliscript](https://github.com/liuchong/eliscript) 在 CI 与本地编译链路里的 Stage 0 宿主之一。

### 仓库

[https://github.com/liuchong/femacs](https://github.com/liuchong/femacs)
