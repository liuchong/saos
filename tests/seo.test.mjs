// Integration checks for the SEO surface: titles, descriptions, canonical
// URLs, social cards, structured data, sitemaps, robots, and article
// frontmatter metadata.

import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
)

const compileEngine = () => {
  const build = spawnSync(
    path.join(repositoryRoot, "node_modules", ".bin", "eliscript-build"),
    ["--config", "eliscript.json"],
    { cwd: repositoryRoot, encoding: "utf8" },
  )

  assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`)
}

const buildFixtureSite = async ({ config, files, staticFiles = {} }) => {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "saos-seo-ws-"))
  const blogDir = path.join(workspace, "content", "blog")

  for (const [relative, contents] of Object.entries(files)) {
    const target = path.join(blogDir, relative)
    await fs.mkdir(path.dirname(target), { recursive: true })
    await fs.writeFile(target, contents)
  }

  for (const [relative, contents] of Object.entries(staticFiles)) {
    const target = path.join(workspace, "static", relative)
    await fs.mkdir(path.dirname(target), { recursive: true })
    await fs.writeFile(target, contents)
  }

  await fs.writeFile(path.join(workspace, "saos.config.mjs"), config)

  const output = await fs.mkdtemp(path.join(os.tmpdir(), "saos-seo-out-"))
  const run = spawnSync(
    process.execPath,
    [
      path.join(repositoryRoot, "dist", "engine", "builder", "main.mjs"),
      "--workspace",
      workspace,
      "--output",
      output,
    ],
    { cwd: repositoryRoot, encoding: "utf8" },
  )

  assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`)

  return { workspace, output }
}

const readPage = async (site, relative) =>
  fs.readFile(path.join(site.output, relative), "utf8")

const extractStructuredData = html => {
  const match = html.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
  )

  assert.ok(match, "a JSON-LD script is present")
  return JSON.parse(match[1])
}

const graphOfType = (document, type) =>
  document["@graph"].find(item => item["@type"] === type)

test("pages carry titles, social cards, structured data, sitemap and robots", async () => {
  compileEngine()

  const fullSite = await buildFixtureSite({
    config: `export default {
  title: "SEO Test Site",
  description: "Site description for search.",
  siteUrl: "https://example.com",
  basePath: "/blog/",
  language: "zh-CN",
  author: {
    name: "测试作者",
    summary: "作者简介",
    avatar: "/images/avatar.png",
    avatarAlt: "测试作者头像",
    link: { label: "GitHub", href: "https://github.com/example" },
    sameAs: ["https://x.com/example"],
    url: "https://example.com/about",
    jobTitle: "软件工程师",
    knowsAbout: ["软件工程", "Rust"],
    email: "author@example.com",
  },
  rss: { title: "SEO Feed" },
  seo: {
    homeTitle: "SEO 测试站 · 首页",
    keywords: ["测试", "SEO", "测试"],
    image: "/images/share.png",
    imageAlt: "分享图",
    twitter: "@example",
    verification: {
      google: "google-code",
      bing: "bing-code",
      baidu: "baidu-code",
      yandex: "yandex-code",
    },
  },
}
`,
    files: {
      "alpha/index.md": `---
title: "Alpha Post"
date: "2026-01-02"
updated: "2026-02-03"
description: "Alpha description."
keywords:
  - alpha
  - 测试
image: "/images/alpha.png"
imageAlt: "Alpha image"
---

Alpha body.
`,
      "beta/index.md": `---
title: "Beta Post"
date: "2026-01-01"
description: "Beta description."
keywords: "beta, 测试"
---

Beta body.
`,
    },
  })

  const staticRobotsSite = await buildFixtureSite({
    config: `export default {
  title: "Minimal Site",
  description: "Minimal description.",
  siteUrl: "https://minimal.example",
  language: "en",
}
`,
    files: {
      "gamma/index.md": `---
title: "Gamma Post"
date: "2026-03-04"
description: "Gamma description."
---

Gamma body.
`,
    },
    staticFiles: {
      "robots.txt": "User-agent: *\nDisallow: /admin\n",
    },
  })

  try {
    const home = await readPage(fullSite, "index.html")
    const alpha = await readPage(fullSite, "alpha/index.html")
    const beta = await readPage(fullSite, "beta/index.html")
    const notFound = await readPage(fullSite, "404/index.html")
    const sitemap = await readPage(fullSite, "sitemap.xml")
    const robots = await readPage(fullSite, "robots.txt")

    // Home page: no hardcoded "All posts", complete metadata, and the site as
    // the title instead of a list-page label.
    assert.doesNotMatch(home, /All posts/)
    assert.match(home, /<title>SEO 测试站 · 首页<\/title>/)
    assert.match(
      home,
      /<meta name="description" content="Site description for search\."\/>/,
    )
    assert.match(home, /<meta name="keywords" content="测试, SEO"\/>/)
    assert.match(home, /<meta name="author" content="测试作者"\/>/)
    assert.match(
      home,
      /<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"\/>/,
    )
    assert.match(
      home,
      /<link rel="canonical" href="https:\/\/example\.com\/blog\/"\/>/,
    )
    assert.match(
      home,
      /<link rel="alternate" type="application\/rss\+xml" title="SEO Feed" href="\/blog\/rss\.xml"\/>/,
    )
    assert.match(
      home,
      /<link rel="manifest" href="\/blog\/manifest\.webmanifest"\/>/,
    )
    assert.match(
      home,
      /<meta property="og:site_name" content="SEO Test Site"\/>/,
    )
    assert.match(home, /<meta property="og:type" content="website"\/>/)
    assert.match(home, /<meta property="og:locale" content="zh_CN"\/>/)
    assert.match(
      home,
      /<meta property="og:url" content="https:\/\/example\.com\/blog\/"\/>/,
    )
    assert.match(
      home,
      /<meta property="og:image" content="https:\/\/example\.com\/blog\/images\/share\.png"\/>/,
    )
    assert.match(home, /<meta property="og:image:alt" content="分享图"\/>/)
    assert.match(
      home,
      /<meta name="twitter:card" content="summary_large_image"\/>/,
    )
    assert.match(home, /<meta name="twitter:site" content="@example"\/>/)
    assert.match(home, /<meta name="twitter:creator" content="@example"\/>/)
    assert.match(
      home,
      /<meta name="google-site-verification" content="google-code"\/>/,
    )
    assert.match(home, /<meta name="msvalidate.01" content="bing-code"\/>/)
    assert.match(
      home,
      /<meta name="baidu-site-verification" content="baidu-code"\/>/,
    )
    assert.match(
      home,
      /<meta name="yandex-verification" content="yandex-code"\/>/,
    )

    const homeData = extractStructuredData(home)
    const website = graphOfType(homeData, "WebSite")
    const person = graphOfType(homeData, "Person")

    assert.equal(website.name, "SEO Test Site")
    assert.equal(website.url, "https://example.com/blog/")
    assert.equal(website.inLanguage, "zh-CN")
    assert.equal(website.publisher["@id"], "https://example.com/blog/#person")
    assert.equal(person.name, "测试作者")
    assert.equal(person.description, "作者简介")
    assert.equal(person.url, "https://example.com/about")
    assert.equal(person.email, "author@example.com")
    assert.equal(person.jobTitle, "软件工程师")
    assert.deepEqual(person.knowsAbout, ["软件工程", "Rust"])
    assert.deepEqual(person.sameAs, [
      "https://x.com/example",
      "https://github.com/example",
    ])
    assert.equal(person.image, "https://example.com/blog/images/avatar.png")

    // Article page: article title, updated date, specific keywords and image,
    // plus BlogPosting and breadcrumb structured data.
    assert.match(alpha, /<title>Alpha Post · SEO Test Site<\/title>/)
    assert.match(alpha, /<meta name="keywords" content="alpha, 测试"\/>/)
    assert.match(
      alpha,
      /<link rel="canonical" href="https:\/\/example\.com\/blog\/alpha\/"\/>/,
    )
    assert.match(alpha, /<meta property="og:type" content="article"\/>/)
    assert.match(
      alpha,
      /<meta property="og:image" content="https:\/\/example\.com\/blog\/images\/alpha\.png"\/>/,
    )
    assert.match(
      alpha,
      /<meta property="og:image:alt" content="Alpha image"\/>/,
    )
    assert.match(
      alpha,
      /<meta property="article:published_time" content="2026-01-02T00:00:00\.000Z"\/>/,
    )
    assert.match(
      alpha,
      /<meta property="article:modified_time" content="2026-02-03T00:00:00\.000Z"\/>/,
    )

    const alphaData = extractStructuredData(alpha)
    const posting = graphOfType(alphaData, "BlogPosting")
    const breadcrumb = graphOfType(alphaData, "BreadcrumbList")

    assert.equal(posting.headline, "Alpha Post")
    assert.equal(posting.url, "https://example.com/blog/alpha/")
    assert.equal(posting.datePublished, "2026-01-02T00:00:00.000Z")
    assert.equal(posting.dateModified, "2026-02-03T00:00:00.000Z")
    assert.equal(posting.keywords, "alpha, 测试")
    assert.deepEqual(posting.image, [
      "https://example.com/blog/images/alpha.png",
    ])
    assert.equal(posting.author["@id"], "https://example.com/blog/#person")
    assert.equal(posting.publisher["@id"], "https://example.com/blog/#person")
    assert.equal(posting.isPartOf["@id"], "https://example.com/blog/#website")
    assert.equal(breadcrumb.itemListElement.length, 2)
    assert.equal(breadcrumb.itemListElement[0].name, "SEO Test Site")
    assert.equal(
      breadcrumb.itemListElement[1].item,
      "https://example.com/blog/alpha/",
    )

    // An article without explicit keywords or share image falls back to the
    // site defaults, and a missing `updated` reuses the publish date.
    assert.match(beta, /<meta name="keywords" content="beta, 测试"\/>/)
    assert.match(
      beta,
      /<meta property="og:image" content="https:\/\/example\.com\/blog\/images\/share\.png"\/>/,
    )
    assert.match(
      beta,
      /<meta property="article:modified_time" content="2026-01-01T00:00:00\.000Z"\/>/,
    )

    // Not found pages must not advertise themselves to crawlers.
    assert.match(notFound, /<meta name="robots" content="noindex, follow"\/>/)
    assert.doesNotMatch(notFound, /rel="canonical"/)
    assert.doesNotMatch(notFound, /application\/ld\+json/)

    assert.match(robots, /Sitemap: https:\/\/example\.com\/blog\/sitemap\.xml/)
    assert.match(sitemap, /<loc>https:\/\/example\.com\/blog\/<\/loc>/)
    assert.match(sitemap, /<loc>https:\/\/example\.com\/blog\/alpha\/<\/loc>/)
    assert.match(sitemap, /<loc>https:\/\/example\.com\/blog\/beta\/<\/loc>/)
    assert.match(sitemap, /<lastmod>2026-02-03T00:00:00\.000Z<\/lastmod>/)
    assert.doesNotMatch(sitemap, /404/)

    // A site without an seo block still gets sensible defaults, and a custom
    // robots file is preserved instead of overwritten.
    const minimalHome = await readPage(staticRobotsSite, "index.html")
    const minimalPost = await readPage(staticRobotsSite, "gamma/index.html")

    assert.match(minimalHome, /<title>Minimal Site<\/title>/)
    assert.doesNotMatch(minimalHome, /All posts/)
    assert.doesNotMatch(minimalHome, /name="keywords"/)
    assert.doesNotMatch(minimalHome, /og:image/)
    assert.match(minimalHome, /<meta name="twitter:card" content="summary"\/>/)
    assert.match(minimalPost, /<title>Gamma Post · Minimal Site<\/title>/)
    assert.match(
      minimalHome,
      /<link rel="canonical" href="https:\/\/minimal\.example\/"\/>/,
    )
    assert.equal(
      await readPage(staticRobotsSite, "robots.txt"),
      "User-agent: *\nDisallow: /admin\n",
    )
    assert.match(
      await readPage(staticRobotsSite, "sitemap.xml"),
      /<loc>https:\/\/minimal\.example\/gamma\/<\/loc>/,
    )
  } finally {
    await fs.rm(fullSite.workspace, { recursive: true, force: true })
    await fs.rm(fullSite.output, { recursive: true, force: true })
    await fs.rm(staticRobotsSite.workspace, { recursive: true, force: true })
    await fs.rm(staticRobotsSite.output, { recursive: true, force: true })
  }
})
