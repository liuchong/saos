---
title: "D：从简单 httpd 长出来的纯 Rust 模块化网络守护进程"
date: "2026-12-02T09:00:00+08:00"
description: "2017 年建的一个小 standalone httpd，后来一步步长成了带纯 `std` 微内核的插件化网络服务与本地文档阅读器"
---

这个仓库 [d](https://github.com/liuchong/d) 最早建于 2017 年 10 月，当时介绍就一句话：`D is a simple standalone httpd`。本来只想写个干净轻量的独立 HTTP 服务，在本地起个静态目录或者顺手反代一下，用完即走，省得每次都要配一大坨 Nginx。

后来用着顺手，需求一点点往里加，索性用纯 Rust 把整套结构重理了一遍。现在它按五层插件架构组织在 33 个工作区 crate 里，发布到 crates.io 时只保留 `d` 这一个自包含入口，底层是一个零外部依赖、纯 `std` 实现的微内核 `d-frame`。

### 核心结构与能干的事

- **微内核与传输层**：`d-frame` 只依赖 Rust 标准库；往上接 TCP 多监听、两阶段优雅排空以及纯 Rust TLS 1.2/1.3（`rustls`），支持热换证书不断连接。
- **协议与治理层**：自带 HTTP/1.1 解析与流式分块输出、纯 Rust WebSocket 引擎、L7/L4 反向代理（负载均衡、健康检查、SSE 透传），以及零外部依赖的限流、鉴权、访问日志、OpenMetrics `/metrics` 和开发期 `/_d/inspect` 检查面板。
- **文档与文件阅读**：内置 CommonMark 与 GFM 服务端渲染、严格的纯 Rust HTML 白名单清洗、服务端词法高亮，以及极简白底界面（`#ffffff`）。没有花哨的暗黑模式，也不强塞客户端 JS，哪怕是本地看文档也按生产服务同一套流程走——不在内部区分所谓的“开发模式”和“正式模式”。

安装只需要一行：

```bash
cargo install d
```

### 仓库

平时本地跑静态站、调试接口反代，或者不想折腾外部脚本只想安安静静看目录和 Markdown，直接扔给它就行。完整架构和文档都在仓库里：

[https://github.com/liuchong/d](https://github.com/liuchong/d)
