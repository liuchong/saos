---
title: "econf：用环境变量和文件读配置，Go、Rust、Zig 共用一套规范"
date: "2026-12-02T09:30:00+08:00"
description: "通过环境变量或 `*_FILE` 读取强类型配置，一份行为规范同时约束 Go、Rust、Zig 三种语言实现"
---

写服务的时候最烦配置折腾来折腾去。很多时候部署环境里就几个环境变量，或者容器里通过挂载文件把密码传进来，专门引入一大套配置中心显得太重，自己手写 `os.Getenv` 转换类型又到处散落逻辑。

2018 年底写了 [econf](https://github.com/liuchong/econf)，想法很直接：配置只从环境变量，或者从 `*_FILE` 指向的文件里读。后来干脆把这一套规则写成共享的行为规范与一致性测试集（`spec/`），Go、Rust、Zig 三个目录按同一份标准实现。

### 约定长这样

给定配置类型和字段名，`econf` 自动转成全大写下划线拼接的变量名：

```text
MyConfig.Host       -> MY_CONFIG_HOST
MyConfig.KeyListNUM -> MY_CONFIG_KEY_LIST_NUM
```

每个字段都可以二选一：

```text
MY_CONFIG_HOST=value
MY_CONFIG_HOST_FILE=/path/to/file-containing-value
```

两个同时存在时以 `*_FILE` 为准，读出来会自动 trim 空白。空值或未设置则保持默认值不动，下划线开头的字段直接跳过；布尔值也统一认 `1`/`0` 以及常见的 `t`/`true`/`y`/`yes` 等，三种语言行为完全一致。

以 Go 为例，声明一个结构体就能直接加载：

```go
import econf "github.com/liuchong/econf/go"

type MyConfig struct {
    Host string
}
```

### 仓库

虽然只是个小工具，但把规则和边界定死之后，换着写 Go、Rust 还是 Zig 都不用重新学一遍配置怎么读，心里挺踏实：

[https://github.com/liuchong/econf](https://github.com/liuchong/econf)
