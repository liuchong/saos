---
title: "cargo-x：从几行 cargo 子命令长成趁手的项目任务运行器"
date: "2026-12-02T10:00:00+08:00"
description: "2018 年随手写的第三方 cargo 子命令，现在成了能读 `x.toml`、自动探测任务还能固定工作区版本的项目运行器"
---

上回 2018 年写过一篇 [写一个第三方 cargo 子命令](/write-a-third-party-cargo-subcommand/)，当时就是嫌项目里一串长 shell 命令每次重新敲太麻烦，也容易记混，翻了翻 Cargo 文档发现 `~/.cargo/bin/` 里放个 `cargo-x` 就能用 `cargo x` 调起来，就写了最简版本放到 crates.io 上。

这几年项目越建越多，顺手继续把它打磨了一下。现在的 [cargo-x](https://github.com/liuchong/cargo-x) 既支持直接用 `cargo x`，也可以简写成 `x`。

### 现在怎么用

安装以后，可以直接进到任意项目运行，它会自动从现有构建文件里探测常见命令；如果想固定团队里的统一动作，就在仓库根目录放一份 `x.toml`：

```toml
lint = "cargo clippy --workspace --all-targets -- -D warnings"
ci = ["lint", "test"]

[test]
cmd = "cargo test --workspace {{args}}"
desc = "Run workspace tests"
cwd = "."
```

```sh
cargo install cargo-x --locked
cargo x --list
cargo x --show test
cargo x --dry-run test -- --lib
cargo x ci
```

字符串命令会走系统 shell，支持管道和重定向；从 `0.4.2` 开始，表结构里的 `cmd` 也可以写成字符串数组，直接按参数边界拉起程序，不经过 shell 二次解析。另外也能显式指定 `cwd`、`env`、任务前置依赖 `deps`，按文件输入做增量缓存 `cache`，或者配合 `--watch` 监听文件变化重跑。对于需要保证新拉下来的仓库免全局安装也能跑一致版本的项目，还可以把它 pin 在 Cargo workspace 里用。

### 仓库

东西不大，刚好填上本地脚本太零散、Makefile 又不想写死在各个系统环境之间的那一块空当：

[https://github.com/liuchong/cargo-x](https://github.com/liuchong/cargo-x)
