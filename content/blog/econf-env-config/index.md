---
title: "econf，用环境变量和文件读配置"
date: "2026-12-02T09:30:00+08:00"
description: "从环境变量或者 *_FILE 指向的文件里读强类型配置，Go、Rust、Zig 三种语言按同一套规范实现"
keywords:
  - 配置管理
  - 环境变量
  - Go
  - Rust
  - Zig
---

写后端小服务的时候，很多时候根本用不上什么配置中心，部署环境里无非就几个环境变量，或者容器里挂个 secret 文件进来。但每次自己手写 `os.Getenv` 再转数字、转布尔、处理空值又很啰嗦。

2018 年底写了 [econf](https://github.com/liuchong/econf)，一开始只是个 Go 小库，后来顺手把 Rust 和 Zig 也补齐了，而且专门抽了一套共享的行为规范和一致性用例放在 `spec/` 下面，保证三种语言读出来的行为一模一样。

规则其实非常简单，把配置结构体名和字段名都转成大写下划线拼起来就行：

```text
MyConfig.Host       -> MY_CONFIG_HOST
MyConfig.KeyListNUM -> MY_CONFIG_KEY_LIST_NUM
```

每个字段既可以直接从变量读，也可以把文件路径填进 `*_FILE` 里：

```text
MY_CONFIG_HOST=value
MY_CONFIG_HOST_FILE=/path/to/file-containing-value
```

两个同时配了的时候以 `*_FILE` 为准，读出来会自动 trim 掉首尾空白。没配或者为空就保留字段原值不动，下划线开头的字段直接跳过；布尔值统一认 `1`/`0` 和大小写无关的 `t`/`true`/`y`/`yes`/`f`/`false`/`n`/`no`，乱填直接报解析错误。

在 Go 里大概就是这样声明一下就能用：

```go
import econf "github.com/liuchong/econf/go"

type MyConfig struct {
    Host string
}
```

不算什么大项目，但把边界定死以后，平时换着写 Go、Rust 还是 Zig 都不用重新适应配置怎么读，省心不少。
