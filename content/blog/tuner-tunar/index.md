---
title: "TUNAR（吐呐）：Rust 共享核心驱动的跨平台乐器调音器"
date: "2026-12-02T12:30:00+08:00"
description: "Breathe with sound. Tune with confidence. 一个底层音频分析共享 Rust 核心，跑在 Android、iOS 和 macOS 原生端上"
---

手机里找个顺手好用的乐器调音器其实挺挑的：免费的广告满屏幕跳、动不动弹评分弹窗，好一点的又按月订阅，或者反应发飘、切个吉他和尤克里里要找半天。干脆自己动手做一个，名字叫 **TUNAR · 吐呐**，仓库在 [tuner](https://github.com/liuchong/tuner)。

这项目和工作流无关，纯属个人日常工具，希望界面安静、指针跟手、没有乱七八糟的弹窗：*Breathe with sound. Tune with confidence.*

### 怎么做的

音频采集后面的音高检测、滤波和状态逻辑全部沉在一份共享的 **Rust 核心** 里，上层再分别接各平台的原生 UI：

- **Android**（Kotlin / Jetpack Compose）
- **iOS / macOS**（原生应用前端）

底层核心算法只维护一套，保证不同设备上拿起来调音时指针阻尼、音准判定窗口和响应手感一致，不因为换了设备就出现偏差。开源采用 0PL 许可，源码、图标设计和多端工程都在仓里。

### 仓库

[https://github.com/liuchong/tuner](https://github.com/liuchong/tuner)
