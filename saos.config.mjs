export default {
  title: "黑貓博客",
  description: "刘冲的个人博客。",
  siteUrl: "https://blakat.cc",
  language: "zh-CN",
  author: {
    name: "刘冲",
    summary: "写代码，也写一点关于代码和生活的东西。",
    avatar: "/images/profile-pic.png",
    avatarAlt: "刘冲",
    link: {
      label: "You should fork him on Gaythub",
      href: "https://github.com/liuchong",
    },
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
