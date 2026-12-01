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
    position: "right",
    sections: [
      {
        type: "recent-posts",
        title: "最近文章",
        limit: 5,
        moreLabel: "更多",
        moreHref: "/",
      },
      {
        type: "links",
        title: "个人项目",
        limit: 5,
        moreLabel: "更多",
        moreHref: "https://github.com/liuchong?tab=repositories",
        items: [
          {
            label: "SAOS",
            href: "https://github.com/liuchong/saos",
            description: "基于 Eliscript 与 React 的极简静态博客引擎",
          },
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
