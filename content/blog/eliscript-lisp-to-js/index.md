---
title: "Eliscript：把 Emacs Lisp 编译到现代 JavaScript"
date: "2026-12-02T14:00:00+08:00"
description: "保留 Emacs Lisp 的写法，编译出干净的标准 ES 模块，从 Emacs 种子起步一路完成了编译器自举"
keywords:
  - Eliscript
  - Emacs Lisp
  - JavaScript
  - 编译器
  - 自举
---

平时编辑器一直在用 Emacs，写顺了 Emacs Lisp 之后，回头写前端或者 Node 工具链的时候，总觉得还是 S-expression 那套写法更顺手。但真要把 Elisp 搬到现代 JS 生态里用，又不想背一个臃肿的自定义运行时，最好编译出来就是干干净净的标准 ECMAScript 模块。

[Eliscript](https://github.com/liuchong/eliscript) 就是顺着这个想法写出来的。最早的 Stage 0 种子编译器跑在普通 GNU Emacs（或者 headless 的 [FEmacs](https://femacs.com/) `elisp`）里，把代码编译成标准 `.mjs`；等到语言核心、宏展开和整张模块图编译都跑稳之后，就用 Eliscript 把编译器自己重写了一遍，完成了自举（Stage 3）。

现在发到 npm 上的版本已经带着编好的 Stage 3 编译器，用的时候只要本机有 Node.js 24+ 或 Bun 1.4+ 就够了，甚至不需要先装 Emacs，编译出来的代码也支持生成标准的 Source Map v3：

```sh
bun install --frozen-lockfile
./bin/eliscript --output dist/basic.mjs examples/basic/main.eli
bun run dist/basic.mjs
```

你现在看到的这个博客，底层构建器 [SAOS](https://github.com/liuchong/saos) 以前是 Gatsby，后来换过纯 JS 的 React/Vite，最后整套引擎——从 Markdown/MDX 管线、页面组件到前端那层很轻的响应式 store——都已经用 Eliscript 重写了一遍，跑得挺稳。

语言参考、API 文档和在线试写的 Playground 都挂在 [eliscript.com](https://eliscript.com/) 上，对 Lisp 风格感兴趣的话可以直接在网页里敲两行看看编译出来的 JS 长什么样。
