export default {
  title: "黑貓博客",
  description:
    "刘冲的个人博客。写代码，也写一点关于代码和生活的东西；记录软件工程、编程语言、AI Agent、多 Agent 协作与开源项目。",
  siteUrl: "https://blakat.cc",
  language: "zh-CN",
  author: {
    name: "刘冲",
    summary: "写代码，也写一点关于代码和生活的东西。",
    avatar: "/images/profile-pic.png",
    avatarAlt: "刘冲",
    link: {
      label: "Fork on GitHub",
      href: "https://github.com/liuchong",
    },
  },
  seo: {
    homeTitle: "黑貓博客 · 刘冲的个人博客",
    keywords: [
      "刘冲",
      "黑貓博客",
      "个人博客",
      "软件工程",
      "编程语言",
      "AI 编程",
      "AI Agent",
      "多 Agent 协作",
      "开源项目",
      "Rust",
      "Emacs",
      "Eliscript",
    ],
    image: "/images/og.png",
    imageAlt: "黑貓博客 · 刘冲的个人博客",
  },
  comments: {
    provider: "giscus",
    repo: "liuchong/saos",
    repoId: "MDEwOlJlcG9zaXRvcnk4MzEyNjIyMA==",
    category: "Giscus comments",
    categoryId: "DIC_kwDOBPRnzM4CgszK",
    mapping: "pathname",
    strict: true,
    reactions: true,
    inputPosition: "top",
    theme: "light",
    language: "zh-CN",
  },
  footer: {
    links: [{ label: "SAOS", href: "https://github.com/liuchong/saos" }],
  },
  rss: {
    title: "黑貓博客 RSS Feed",
  },
  sidebar: {
    collapsible: true,
    sections: [
      {
        type: "recent-posts",
        title: "最近文章",
        titleHref: "/",
        limit: 5,
        moreLabel: "更多",
        endLabel: "查看全部文章",
        endHref: "/",
      },
      {
        type: "links",
        title: "个人项目",
        titleHref: "https://github.com/liuchong?tab=repositories",
        limit: 5,
        moreLabel: "更多",
        endLabel: "前往 GitHub 查看全部",
        endHref: "https://github.com/liuchong?tab=repositories",
        items: [
          {
            label: "Eliscript",
            href: "https://github.com/liuchong/eliscript",
            description: "编译到现代 JavaScript 的 Emacs Lisp 风格语言",
          },
          {
            label: "Femacs",
            href: "https://github.com/liuchong/femacs",
            description: "用 Rust 重写并加速的 Emacs 编辑器项目",
          },
          {
            label: "awesome-roadmaps",
            href: "https://github.com/liuchong/awesome-roadmaps",
            description: "精选技术学习路线图合集",
          },
          {
            label: "hoverstare",
            href: "https://github.com/liuchong/hoverstare",
            description: "Code is cheap, help out with your tokens!",
          },
          {
            label: "DJ",
            href: "https://github.com/liuchong/dj",
            description: "连接 IM 与 AI 编程对话的本地消息枢纽",
          },
          {
            label: "D",
            href: "https://github.com/liuchong/d",
            description: "简洁轻量的独立 HTTP 服务器",
          },
          {
            label: "Hacos",
            href: "https://github.com/liuchong/Hacos",
            description: "纯 Rust 与 Eliscript 实现的 AI Agent 工作台与控制平面",
          },
          {
            label: "coop",
            href: "https://github.com/liuchong/coop",
            description: "连接并协同本地 AI 编程助手会话的工具",
          },
          {
            label: "cargo-x",
            href: "https://github.com/liuchong/cargo-x",
            description: "简洁的第三方 Cargo 子命令，用于执行自定义命令",
          },
          {
            label: "bar",
            href: "https://github.com/liuchong/bar",
            description: "macOS 菜单栏抽屉，收纳并自由排序状态栏图标",
          },
          {
            label: "tuner",
            href: "https://github.com/liuchong/tuner",
            description: "基于 Rust 共享核心的跨平台全能乐器调音器（TUNAR · 吐呐）",
          },
          {
            label: "AirControl",
            href: "https://github.com/liuchong/AirControl",
            description: "原生 macOS 摄像头手势与视线辅助控制应用",
          },
          {
            label: "econf",
            href: "https://github.com/liuchong/econf",
            description: "基于环境变量与 env 文件的轻量配置工具",
          },
          {
            label: "fighorse",
            href: "https://github.com/liuchong/fighorse",
            description: "面向 AI 的 Figma 数据检查与处理工具箱",
          },
          {
            label: "github-personal-stats",
            href: "https://github.com/liuchong/github-personal-stats",
            description: "生成单张精致 SVG 的 GitHub 个人统计仪表盘",
          },
          {
            label: "mbti",
            href: "https://github.com/liuchong/mbti",
            description: "以 Rust 实现的本地免费 16 型人格探索与分析产品",
          },
        ],
      },
    ],
  },
  theme: {
    name: "classic",
    switcher: true,
  },
  manifest: {
    shortName: "bkb",
    icons: [
      {
        src: "/images/profile-pic.png",
        sizes: "1200x1200",
        type: "image/png",
      },
    ],
  },
}
