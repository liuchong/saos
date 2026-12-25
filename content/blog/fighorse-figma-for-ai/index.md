---
title: "给 AI 整理 Figma 数据的工具 fighorse"
date: "2026-12-02T11:30:00+08:00"
description: "用 Rust 写的 Figma CLI 与 MCP 服务，不替人直接生成代码，只把设计稿结构、Token 和切图整理干净交给 AI"
keywords:
  - Figma
  - MCP
  - AI 编程
  - Rust
---

让 AI 照着 Figma 设计稿还原页面时，卡住的地方往往不是写不出布局，而是输入给模型的数据太糟了。直接把 Figma 接口返回的完整原始 JSON 塞进上下文，Token 很快就不够用；只丢一张整页截图让它看图写代码，间距、圆角、色值又全靠猜，写完还得来回返工。

[fighorse](https://github.com/liuchong/fighorse) 就是用来解决这一步的。它用 Rust 写成，明确**不负责生成业务代码**，只负责把 Figma REST API 里的数据洗干净，转成结构树、精简 JSON、设计 Token、节点截图、图片导出和团队资源目录，方便人和 AI 一起消费。

### CLI 为核，MCP 为壳

设计上坚持把全部能力做在白盒的 CLI 里，平时调试、写脚本都能直接跑命令行，默认不会在后台常驻任何 MCP 进程或占端口；真要让 Cursor、Codex、Claude Code、OpenCode 这些工具直接调用的时候，再套一层 MCP 壳把同样的能力暴露出去：

```bash
cargo build --release
./target/release/fighorse install --default --apply --source ./target/release/fighorse
fighorse auth login --token "$FIGMA_TOKEN"
fighorse quickstart
```

用的时候建议在 Figma 里直接复制具体 Frame、Component 或 Group 的链接，尽量别一上来丢整张画布。如果还不确定文件放在哪个目录里，也可以先只读拉一遍团队或项目下的文件与组件库清单：

```bash
fighorse resource catalog "https://www.figma.com/files/<root>/team/<team-id>"
```

先让 AI 拿到准确、干净的上下文，比事后一遍遍改样式省事得多。文档在仓库里有中英俄三个版本，接入 MCP 和权限说明都在里面。
