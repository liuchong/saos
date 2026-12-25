---
title: "用 Rust 重新锻造 Emacs：Fe"
date: "2026-12-02T14:30:00+08:00"
description: "Fe 是铁，Rust 是铁锈。试着用 Rust 和原生前端重写 Emacs 核心，并先把零 C 依赖的 Lisp 运行时拆了出来"
keywords:
  - Emacs
  - Rust
  - Lisp
  - 编辑器
---

用过那么多编辑器，绕来绕去最后还是会回到 Emacs。但用得越久，GNU Emacs 的历史包袱也越明显：单线程遇到大文件或者密集补全就容易卡一下，C 内核和界面耦合得很深，很多地方想大改无从下手。

所以开始了 [Femacs](https://github.com/liuchong/femacs) 这个项目，简写叫 **Fe**。`Fe` 是铁的化学符号，`Rust` 是铁生出来的锈，两者本来就是同一件事的两面，用 Rust 把顺手的老编辑器重新锻造一遍，听起来还挺贴切。

想法很直接：尽量把 Emacs 最值钱的部分原样留住——Lisp 可扩展性、庞大的包生态和大家已经长进肌肉记忆里的配置习惯；同时把底层核心迁到 Rust，靠真实多线程、增量解析、异步 I/O 和原生渲染把启动和编辑延迟的问题从根上理顺。

目前翻译出来的 Rust 核心配合 macOS 原生 Swift Cocoa 前端，已经在 Apple Silicon 的 Mac 上能跑起来了。不过功能跑通归跑通，和最初定的性能目标还是分开算，没测出实打实的数据之前不随便说加速倍数。

推进过程中，顺手把里面最通用、最干净的部分先拆成了四个零 C 依赖的独立 crate（`elisp`、`lisp`、`lisp-std`、`lisp-vm`，目前 `v0.0.2`），直接就能当独立的通用 Lisp 运行时和命令行用。前面提到的 [Eliscript](https://github.com/liuchong/eliscript) 在本地和 CI 里跑 Stage 0 引导编译时，就已经优先调用它了。完整的进度和文档都放在 [femacs.com](https://femacs.com/)。
