# bio

> 网站可以简单，但一定要骚。

bio is a source-first blog generator packaged as a GitHub Action. Its
generator is written in [Eliscript](https://github.com/liuchong/eliscript) and
compiled by the Action; it builds Markdown and MDX from your repository,
renders React on the server, and produces a static site ready for GitHub Pages.

It is deliberately not a sealed blog product. Reference the Action when the
defaults fit; fork the repository and edit the renderer, components, CSS, or
build pipeline when they do not. The source is the product.

## Write visually or extend the site

Run `npm run studio` after installing dependencies for a responsive editor, local drafts,
Markdown preview and optional GitHub publishing. See [bio](docs/studio.md) for
desktop and mobile setup. [Build plugins](docs/plugins.md) add optional pages,
including an interactive contribution report. Both features are opt-in.
The [Android app](docs/android.md) packages the editor and preview for offline use.

## Use It

Keep content and configuration in a `site` branch, then add
`.github/workflows/publish.yml`:

```yaml
name: Publish site

on:
  push:
    branches: [site]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: liuchong/bio@master
      - uses: actions/upload-pages-artifact@v4
        with:
          path: dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy
        id: deployment
        uses: actions/deploy-pages@v4
```

The workflow consumes `content/blog`, `bio.config.mjs`, and `static` by
default.

## Write

Each post can be a Markdown or MDX file. A folder with `index.md` keeps local
images and downloads beside the article:

```text
content/blog/
  hello/
    index.md
    diagram.png
```

```markdown
---
title: Hello, source
date: 2026-08-27
updated: 2026-09-01
description: The first post.
keywords:
  - source
  - writing
image: /images/share.png
imageAlt: Sharing image for this post
---

The rest is Markdown.
```

Direct files such as `content/blog/hello.mdx` are supported too. Set
`draft: true` in frontmatter to omit a post from production builds. The
`updated`, `keywords`, `image`, and `imageAlt` fields are optional SEO metadata;
see [SEO](#seo) below.

## Configure

`bio.config.mjs` exports a plain object:

```js
export default {
  title: "My Blog",
  description: "Notes from the source.",
  siteUrl: "https://example.com",
  language: "en",
  author: {
    name: "Ada",
    summary: "writes programs and prose.",
    avatar: "/images/avatar.png",
    link: { label: "GitHub", href: "https://github.com/ada" },
    sameAs: ["https://x.com/ada"],
  },
  seo: {
    homeTitle: "Ada's Blog",
    keywords: ["notes", "programming"],
    image: "/images/share.png",
    imageAlt: "Ada's Blog",
  },
  comments: {
    provider: "giscus",
    repo: "ada/blog",
    repoId: "...",
    category: "Comments",
    categoryId: "...",
  },
  footer: {
    links: [{ label: "My source", href: "https://github.com/ada/blog" }],
  },
}
```

| Key                                           | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title`, `description`, `siteUrl`, `language` | Site identity, the URL the feed links to, and the document language                                                                                                                                                                                                                                                                                                                                                                                                            |
| `basePath`                                    | URL prefix, for a project page rather than a domain root                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `author`                                      | `name`, `summary`, `avatar`, `avatarAlt`, `link`, and optional `url`, `sameAs`, `jobTitle`, `knowsAbout`, `email` for structured data                                                                                                                                                                                                                                                                                                                                          |
| `comments`                                    | Giscus settings: `provider`, `repo`, `repoId`, `category`, `categoryId`, and the optional `mapping`, `strict`, `reactions`, `emitMetadata`, `inputPosition`, `theme`, `language`                                                                                                                                                                                                                                                                                               |
| `footer`                                      | `label` and `href`, or `links` for several credits, or `false` for none                                                                                                                                                                                                                                                                                                                                                                                                        |
| `rss`                                         | `title` for the feed, or `false` for no feed                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `sidebar`                                     | Optional sidebar with `position` (`"auto"`, `"right"`, `"left"`), `divider` (`"auto"`, `true`, `false`), `hideOnHome`, `collapsible`, `defaultHidden` (default `false`), `autoHide` (default `true`; supports `false`, `true`, or `{ enabled, timeout, leaveDelay, revealDelay, edgeSize }`), and ordered `sections` (`type: "recent-posts"` or `type: "links"`, each with `title`, `titleHref`, `limit` default `5`, `moreLabel`, `endLabel`, `endHref`), or `false` for none |
| `toc`                                         | Article table of contents on the side opposite the sidebar: `false` to disable it, or `{ title, minLevel, maxLevel }` to customize it (defaults to on, level 2–4, and a localized title). Headings always get stable anchors                                                                                                                                                                                                                                                   |
| `seo`                                         | Optional search and sharing metadata: `homeTitle`, `keywords` (array or comma-separated string), `image`, `imageAlt`, `twitter`, and `verification` (`google`, `bing`, `baidu`, `yandex`)                                                                                                                                                                                                                                                                                      |
| `theme`                                       | Theme preset name (`classic`, `paper`, `ink`, `midnight`, `forest`, `nordic`, `terminal`, `sunset`, `obsidian`, `brutalist`) or `{ name, switcher, tokens, css, cssFile }` (`switcher` is `false` by default; pass `true` for all 10 presets or an array of preset names), or `false` for none                                                                                                                                                                                 |
| `manifest`                                    | `shortName`, `backgroundColor`, `display`, `icons`, or `false` for no web manifest                                                                                                                                                                                                                                                                                                                                                                                             |

Giscus comments are optional. When configured, bio maps each page pathname to
its discussion and keeps the comment thread attached to the article.

Every page carries `<meta name="generator" content="bio (Eliscript engine)">`,
so a built site says which engine produced it.

### SEO

When `siteUrl` is set, bio emits canonical links, `sitemap.xml`, Open Graph and
Twitter tags, and JSON-LD for the website, author, articles, and breadcrumbs.
The home page title is `seo.homeTitle` (falling back to `title`); article titles
are `<article title> · <site title>`. `description` is the home meta description
and each post's `description` (or excerpt) is its meta description.

`seo.keywords` populates the home page keywords; post keywords come from
frontmatter and fall back to the site keywords. Keywords also appear in JSON-LD.
Search engines treat meta keywords as supplementary; titles, descriptions, and
page content matter more.

The `author` fields `url`, `sameAs`, `jobTitle`, `knowsAbout`, and `email` are
optional and appear in the Person structured data only when filled. The
existing `author.link` is included in `sameAs` automatically. A post can set
`updated` (for `dateModified` and sitemap `lastmod`), `keywords`, `image`, and
`imageAlt`; the site-level image is used when a post has none.

Pages that are not found carry `noindex`. Without a custom `robots.txt`, bio
writes one with the sitemap URL; a `robots.txt` in the public directory is
preserved.

## Action Inputs

| Input          | Default             | Purpose                                |
| -------------- | ------------------- | -------------------------------------- |
| `content`      | `content/blog`      | Markdown and MDX directory             |
| `config`       | `bio.config.mjs`    | Site configuration module              |
| `public`       | `static`            | Static files copied to the output root |
| `output`       | `dist`              | Generated site directory               |
| `base`         | config value or `/` | URL prefix for Project Pages           |
| `node-version` | `24`                | Node.js version used by the Action     |

The Action outputs `output-path` and `post-count`.

## Develop The Source

```bash
npm ci
npm run engine   # compile the Eliscript engine
npm test
npm run build    # build the example site
npm run dev      # development server
```

The generator is written in [Eliscript](https://github.com/liuchong/eliscript)
and lives in `engine/`; `npm run engine` compiles it to `dist/engine/`. To work
against another content repository, point the compiled entry at its checkout:

```bash
node dist/engine/builder/main.mjs --workspace ../my-site
node dist/engine/builder/main.mjs --workspace ../my-site --output dist
```

The build recursively discovers Markdown and MDX, renders React on the server,
hydrates the generated pages in the browser, copies article-local assets, and
writes RSS and a web manifest. Nothing prevents replacing any part of that
pipeline; all implementation source ships with the Action.

`npm run package` compiles the Action into a single file under `dist/action/`
with a manifest of the digest of every engine source, which is what a consumer
of a fork can verify against.

## Layout

| Path             | Purpose                                                                 |
| ---------------- | ----------------------------------------------------------------------- |
| `engine/`        | The generator: builder, renderer, site components, and the Action entry |
| `engine/ui/`     | The minimal element and store layer over React                          |
| `tests/`         | Contract, rendering, and browser tests                                  |
| `docs/`          | The engine-swap roadmap and the acceptance record                       |
| `examples/basic` | A workspace to build and test against                                   |

## License

[0PL](https://license.pub/0pl/) ([full text](LICENSE))
