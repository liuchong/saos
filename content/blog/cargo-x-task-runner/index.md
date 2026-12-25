---
title: "再聊 cargo-x"
date: "2026-12-02T10:00:00+08:00"
description: "2018 年随手写的第三方 cargo 子命令，这些年一直用着，慢慢改成了支持 x.toml 和增量缓存的项目任务运行器"
keywords:
  - Cargo
  - Rust
  - 任务运行器
  - 子命令
---

上回 2018 年写过一篇 [写一个第三方 cargo 子命令](/write-a-third-party-cargo-subcommand/)，当时就是嫌项目里一串长 shell 命令反复敲太容易忘，翻了翻 Cargo 文档发现往 `~/.cargo/bin/` 里放个 `cargo-x` 就能跑 `cargo x`，顺手写了个最简版丢上去了。

这几年项目越开越多，一直拿它当顺手工具用，陆陆续续也就改得比较完整了。现在的 [cargo-x](https://github.com/liuchong/cargo-x) 既可以跑 `cargo x`，也可以直接简写成 `x`。

装好之后进到项目目录里直接就能列出自动探测出来的常见命令：

```sh
cargo install cargo-x --locked
cargo x --list
```

要是想把团队或者项目里常用的动作固定下来，在根目录放一个 `x.toml` 就行：

```toml
lint = "cargo clippy --workspace --all-targets -- -D warnings"
ci = ["lint", "test"]

[test]
cmd = "cargo test --workspace {{args}}"
desc = "Run workspace tests"
cwd = "."
```

跑之前还能先 `--show` 看看实际要执行什么，或者 `--dry-run` 演练一遍：

```sh
cargo x --show test
cargo x --dry-run test -- --lib
cargo x test -- --lib
cargo x ci
```

字符串命令会走系统 shell，管道和重定向都能直接用；从 `0.4.2` 开始，表结构里的 `cmd` 也可以写成字符串数组，直接按参数边界拉起程序，不用担心 shell 转义出岔子。另外还补上了 `cwd`、`env`、前置依赖 `deps`、按文件输入做增量跳过的 `cache`，以及 `--watch` 监听重跑。如果不想让别人全局安装，也可以直接把它 pin 在 Cargo workspace 里，新拉下来的仓库直接就能跑同一套版本。

仓里也顺带放了一份给 coding agent 用的 Skill，让 AI 自己去读和维护 `x.toml` 里的命令还挺方便。
