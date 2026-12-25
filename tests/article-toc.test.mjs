// Integration and browser tests for heading anchors and the opposite-side
// article table-of-contents sidebar.

import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { createServer } from "node:http"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

import { launchChromium } from "./browser.mjs"

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
)

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
}

const compileEngine = () => {
  const build = spawnSync(
    path.join(repositoryRoot, "node_modules", ".bin", "eliscript-build"),
    ["--config", "eliscript.json"],
    { cwd: repositoryRoot, encoding: "utf8" },
  )

  assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`)
}

const buildFixtureSite = async configSource => {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "saos-toc-ws-"))
  const blogDir = path.join(workspace, "content", "blog")

  await fs.mkdir(path.join(blogDir, "rich-post"), { recursive: true })
  await fs.mkdir(path.join(blogDir, "h3-only"), { recursive: true })
  await fs.mkdir(path.join(blogDir, "plain-post"), { recursive: true })

  await fs.writeFile(
    path.join(blogDir, "rich-post", "index.md"),
    `---
title: "Rich Article"
date: "2026-12-20"
description: "An article with nested headings, duplicates, and CJK."
---

Intro paragraph.

## 第一节 Overview

${Array.from({ length: 12 }, (_, i) => `Paragraph one line ${i + 1} with enough vertical height to scroll past the first heading.`).join("\n\n")}

### Details

Detail content here.

#### Deep Note

Deep content here.

## Overview

Duplicate heading check.

## Overview

Second duplicate check.

<h2 id="custom-anchor">Custom Heading</h2>

Final paragraph with footnote.[^fn1]

${Array.from({ length: 10 }, (_, i) => `Closing line ${i + 1} ensuring scroll space at the bottom of the page.`).join("\n\n")}

[^fn1]: Footnote text should not add an sr-only entry to the TOC.
`,
  )

  await fs.writeFile(
    path.join(blogDir, "h3-only", "index.md"),
    `---
title: "H3 Only"
date: "2026-12-19"
description: "Only h3 headings."
---

### Alpha

Content A.

### Beta

Content B.
`,
  )

  await fs.writeFile(
    path.join(blogDir, "mdx-post.mdx"),
    `---
title: "MDX Article"
date: "2026-12-18"
description: "MDX headings."
---

## MDX Section

Rendered value: {2 + 3}.

### Nested MDX

More content.
`,
  )

  await fs.writeFile(
    path.join(blogDir, "plain-post", "index.md"),
    `---
title: "No Headings"
date: "2026-12-17"
description: "No section headings."
---

Just a short paragraph without headings.
`,
  )

  await fs.writeFile(path.join(workspace, "saos.config.mjs"), configSource)

  const output = await fs.mkdtemp(path.join(os.tmpdir(), "saos-toc-out-"))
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

const serve = async root => {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://127.0.0.1")
      let relative = decodeURIComponent(url.pathname)

      if (relative === "" || relative.endsWith("/")) {
        relative = `${relative}index.html`
      }

      const body = await fs.readFile(path.join(root, relative))
      const type =
        contentTypes[path.extname(relative)] ?? "application/octet-stream"

      response.writeHead(200, { "Content-Type": type })
      response.end(body)
    } catch {
      response.writeHead(404)
      response.end()
    }
  })

  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve))
  const address = server.address()

  return {
    origin: `http://127.0.0.1:${address.port}`,
    close: () => new Promise(resolve => server.close(resolve)),
  }
}

test("article TOC renders opposite the sidebar, tracks scroll, flips with theme switcher, and handles Markdown/MDX anchors", async () => {
  compileEngine()

  const [defaultSite, disabledSite, customSite] = await Promise.all([
    buildFixtureSite(`export default {
  title: "TOC Test Site",
  description: "Testing article TOC",
  siteUrl: "https://example.com",
  language: "zh-CN",
  sidebar: {
    collapsible: true,
    autoHide: false,
    sections: [
      { type: "recent-posts", title: "最近文章", limit: 5 },
    ],
  },
  theme: {
    name: "classic",
    switcher: true,
  },
}
`),
    buildFixtureSite(`export default {
  title: "TOC Disabled Site",
  language: "en",
  toc: false,
  sidebar: {
    autoHide: false,
    sections: [
      { type: "recent-posts", title: "Recent", limit: 5 },
    ],
  },
  theme: "paper",
}
`),
    buildFixtureSite(`export default {
  title: "TOC Custom Site",
  language: "en",
  toc: { title: "Contents", minLevel: 2, maxLevel: 3 },
  sidebar: {
    position: "right",
    autoHide: false,
    sections: [
      { type: "recent-posts", title: "Recent", limit: 5 },
    ],
  },
  theme: "classic",
}
`),
  ])

  let server
  let browser

  try {
    // 1. Check static HTML for disabled TOC (no aside, but deep-link ids still exist)
    const disabledHtml = await fs.readFile(
      path.join(disabledSite.output, "rich-post", "index.html"),
      "utf8",
    )
    assert.doesNotMatch(disabledHtml, /id="saos-article-toc"/)
    assert.match(disabledHtml, /id="第一节-overview"/)
    assert.match(disabledHtml, /id="custom-anchor"/)

    // 2. Check custom title and maxLevel filtering in static HTML
    const customHtml = await fs.readFile(
      path.join(customSite.output, "rich-post", "index.html"),
      "utf8",
    )
    assert.match(customHtml, />Contents</)
    assert.doesNotMatch(customHtml, /Deep Note<\/a>/)
    assert.match(customHtml, /data-toc-position="left"/)

    // 3. Check home page and no-heading post omit TOC
    const homeHtml = await fs.readFile(
      path.join(defaultSite.output, "index.html"),
      "utf8",
    )
    assert.doesNotMatch(homeHtml, /id="saos-article-toc"/)
    const plainHtml = await fs.readFile(
      path.join(defaultSite.output, "plain-post", "index.html"),
      "utf8",
    )
    assert.doesNotMatch(plainHtml, /id="saos-article-toc"/)

    // 4. Browser verification across viewports, themes, clicks, scroll spy, and collapse
    server = await serve(defaultSite.output)
    browser = await launchChromium()
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    })
    const page = await context.newPage()

    const errors = []
    const warnings = []
    page.on("pageerror", error => errors.push(error.message))
    page.on("console", msg => {
      if (msg.type() === "error") errors.push(msg.text())
      if (msg.type() === "warning") warnings.push(msg.text())
    })

    await page.goto(`${server.origin}/rich-post/`, { waitUntil: "networkidle" })

    const initialState = await page.evaluate(() => {
      const sidebar = document.querySelector("#saos-sidebar")
      const main = document.querySelector("main")
      const toc = document.querySelector("#saos-article-toc")
      const links = [...toc.querySelectorAll(".toc-link")].map(a => ({
        text: a.textContent,
        href: a.getAttribute("href"),
        depthClass: a.parentElement.className,
      }))
      const sbRect = sidebar.getBoundingClientRect()
      const mainRect = main.getBoundingClientRect()
      const tocRect = toc.getBoundingClientRect()
      return {
        tocTitle: toc.querySelector(".toc-title")?.textContent,
        links,
        orderOk:
          sbRect.right <= mainRect.left + 1 &&
          mainRect.right <= tocRect.left + 1,
        hasFootnoteHeadingInToc: links.some(l => /footnote/i.test(l.text)),
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
      }
    })

    assert.equal(initialState.tocTitle, "本文目录")
    assert.equal(initialState.orderOk, true)
    assert.equal(initialState.hasFootnoteHeadingInToc, false)
    assert.equal(initialState.overflowX, false)
    assert.deepEqual(
      initialState.links.map(l => l.href),
      [
        "#第一节-overview",
        "#details",
        "#deep-note",
        "#overview",
        "#overview-2",
        "#custom-anchor",
      ],
    )
    assert.equal(initialState.links[0].depthClass, "toc-item toc-depth-0")
    assert.equal(initialState.links[1].depthClass, "toc-item toc-depth-1")
    assert.equal(initialState.links[2].depthClass, "toc-item toc-depth-2")

    // Switch to right-sidebar theme (paper) and confirm TOC flips to the left
    await page.selectOption("#saos-theme-select", "paper")
    const flipped = await page.evaluate(() => {
      const sidebar = document.querySelector("#saos-sidebar")
      const main = document.querySelector("main")
      const toc = document.querySelector("#saos-article-toc")
      const sbRect = sidebar.getBoundingClientRect()
      const mainRect = main.getBoundingClientRect()
      const tocRect = toc.getBoundingClientRect()
      return {
        tocPos: document
          .querySelector(".global-wrapper")
          .getAttribute("data-toc-position"),
        orderOk:
          tocRect.right <= mainRect.left + 1 &&
          mainRect.right <= sbRect.left + 1,
      }
    })
    assert.equal(flipped.tocPos, "left")
    assert.equal(flipped.orderOk, true)

    // Switch back to classic, click #custom-anchor link, verify jump and active marker
    await page.selectOption("#saos-theme-select", "classic")
    await page.click('.toc-link[href="#custom-anchor"]')
    await page.waitForTimeout(150)
    const afterClick = await page.evaluate(() => ({
      hash: window.location.hash,
      activeHref: document
        .querySelector(".toc-link.is-active")
        ?.getAttribute("href"),
      ariaCurrent: document
        .querySelector(".toc-link.is-active")
        ?.getAttribute("aria-current"),
    }))
    assert.equal(afterClick.hash, "#custom-anchor")
    assert.equal(afterClick.activeHref, "#custom-anchor")
    assert.equal(afterClick.ariaCurrent, "location")

    // Scroll back to top (simulate user wheel freeing click-lock) and verify scroll spy updates active item
    await page.evaluate(() => {
      window.dispatchEvent(new WheelEvent("wheel", { deltaY: -500 }))
      window.scrollTo({ top: 0, behavior: "instant" })
    })
    await page.waitForTimeout(150)
    const afterScrollTop = await page.evaluate(() =>
      document.querySelector(".toc-link.is-active")?.getAttribute("href"),
    )
    assert.equal(afterScrollTop, "#第一节-overview")

    // Collapse primary sidebar and confirm TOC remains visible
    await page.click(".sidebar-toggle")
    await page.waitForTimeout(200)
    const afterCollapse = await page.evaluate(() => ({
      hidden: document.documentElement.getAttribute("data-sidebar-hidden"),
      tocVisible:
        getComputedStyle(document.querySelector("#saos-article-toc"))
          .visibility === "visible",
    }))
    assert.deepEqual(afterCollapse, { hidden: "true", tocVisible: true })
    await page.click(".sidebar-toggle")

    // Check h3-only post has flat depth-0 items
    await page.goto(`${server.origin}/h3-only/`, { waitUntil: "networkidle" })
    const h3Levels = await page.evaluate(() =>
      [...document.querySelectorAll("#saos-article-toc .toc-item")].map(
        li => li.className,
      ),
    )
    assert.deepEqual(h3Levels, ["toc-item toc-depth-0", "toc-item toc-depth-0"])

    // Check MDX post also produces anchors and TOC
    await page.goto(`${server.origin}/mdx-post/`, { waitUntil: "networkidle" })
    const mdxLinks = await page.evaluate(() =>
      [...document.querySelectorAll("#saos-article-toc .toc-link")].map(a =>
        a.getAttribute("href"),
      ),
    )
    assert.deepEqual(mdxLinks, ["#mdx-section", "#nested-mdx"])

    // Check medium (1024px) and mobile (375px) viewports stack TOC above main cleanly
    for (const width of [1024, 375]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(`${server.origin}/rich-post/`, {
        waitUntil: "networkidle",
      })
      const layout = await page.evaluate(() => {
        const toc = document
          .querySelector("#saos-article-toc")
          .getBoundingClientRect()
        const main = document.querySelector("main").getBoundingClientRect()
        return {
          tocAboveMain: toc.bottom <= main.top + 1,
          overflowX:
            document.documentElement.scrollWidth > window.innerWidth + 1,
        }
      })
      assert.equal(layout.tocAboveMain, true, `width=${width}`)
      assert.equal(layout.overflowX, false, `width=${width}`)
    }

    assert.deepEqual(errors, [])
    assert.deepEqual(warnings, [])
  } finally {
    if (browser) await browser.close()
    if (server) await server.close()
    await fs.rm(defaultSite.workspace, { recursive: true, force: true })
    await fs.rm(defaultSite.output, { recursive: true, force: true })
    await fs.rm(disabledSite.workspace, { recursive: true, force: true })
    await fs.rm(disabledSite.output, { recursive: true, force: true })
    await fs.rm(customSite.workspace, { recursive: true, force: true })
    await fs.rm(customSite.output, { recursive: true, force: true })
  }
})
