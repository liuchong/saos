---
title: "Eliscript：把 Emacs Lisp 风格编译到现代 JavaScript 并完成自举"
date: "2026-12-02T14:00:00+08:00"
description: "用熟悉的 Emacs Lisp 写法编译出标准 ES 模块，从 Emacs 种子起步，最终由 Eliscript 自己编译自己"
---

写前端和 Node 工具链久了，还是会怀念 Emacs Lisp 那一套干净统一的 S-expression 语法——宏、引用、无处不在的列表和数据同形。但要把 Emacs Lisp 直接搬到现代浏览器、React 和 Node/Bun 运行时上用，总缺一个不带沉重运行时的编译桥梁。

这就是 [Eliscript](https://github.com/liuchong/eliscript) 诞生的原因：它保留 Emacs Lisp 的写法和习惯，编译产物是干净可读的标准 ECMAScript 模块（`.mjs`），并且带标准 Source Map v3，方便直接接入 Vite、Node.js 和 Bun。

### 从种子到自举

最开始 Stage 0 的种子编译器跑在原生 GNU Emacs（或者 headless `FEmacs elisp`）里，吐出第一版标准 ES 模块；等到语法、模块图编译和宏展开逐步稳定下来，就让 Eliscript 编译器用自己重写一遍，完成了完整的自举闭环（Stage 3）。现在外部使用者在 Node 24+ 或 Bun 1.4+ 环境里装上 `eliscript` 包就能直接把 `.eli` 项目编译成一整张 ES 模块图，甚至不用本机再装一遍完整 Emacs。

```sh
bun install --frozen-lockfile
./bin/eliscript --output dist/basic.mjs examples/basic/main.eli
bun run dist/basic.mjs
```

### 它现在跑在哪

你正在看的这个博客引擎 [SAOS](https://github.com/liuchong/saos)，以前是 Gatsby 后来改成原生 React/Vite，最后整套生成器——从 Markdown/MDX 构建管道、组件渲染到浏览器端轻量响应式 store——都用 Eliscript 重写了一遍；后面做其他跨端界面时也继续沿用了这门语言。

官方站点配有语言参考、Library API 文档以及可以直接试写看编译结果的在线 Playground：

[https://eliscript.com/](https://eliscript.com/)

### 仓库

[https://github.com/liuchong/eliscript](https://github.com/liuchong/eliscript)
