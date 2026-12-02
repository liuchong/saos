// Integration, browser, and unit tests for configurable multi-section
// sidebars and the 10-theme customization system.

import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { createServer } from "node:http"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath, pathToFileURL } from "node:url"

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

const builtinThemes = [
  "classic",
  "paper",
  "ink",
  "midnight",
  "forest",
  "nordic",
  "terminal",
  "sunset",
  "obsidian",
  "brutalist",
]

const compileEngine = () => {
  const build = spawnSync(
    path.join(repositoryRoot, "node_modules", ".bin", "eliscript-build"),
    ["--config", "eliscript.json"],
    { cwd: repositoryRoot, encoding: "utf8" },
  )

  assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`)
}

const createFixtureWorkspace = async (configSource, customCss = null) => {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "saos-st-ws-"))
  const blogDir = path.join(workspace, "content", "blog")

  await fs.mkdir(path.join(blogDir, "first-post"), { recursive: true })
  await fs.mkdir(path.join(blogDir, "second-post"), { recursive: true })
  await fs.mkdir(path.join(blogDir, "third-post"), { recursive: true })
  await fs.mkdir(path.join(blogDir, "fourth-post"), { recursive: true })
  await fs.mkdir(path.join(blogDir, "fifth-post"), { recursive: true })
  await fs.mkdir(path.join(blogDir, "sixth-post"), { recursive: true })

  await fs.writeFile(
    path.join(blogDir, "first-post", "index.md"),
    `---
title: "First Post"
date: "2026-01-01"
description: "First post summary"
---

Hello from the first post with \`inlineCode()\`.

\`\`\`js
const greeting = "hello"
\`\`\`
`,
  )

  await fs.writeFile(
    path.join(blogDir, "second-post", "index.md"),
    `---
title: "Second Post"
date: "2026-02-01"
description: "Second post summary"
---

Hello from the second post.
`,
  )

  await fs.writeFile(
    path.join(blogDir, "third-post", "index.md"),
    `---
title: "Third Post"
date: "2026-03-01"
description: "Third post summary"
---

Hello from the third post.
`,
  )

  await fs.writeFile(
    path.join(blogDir, "fourth-post", "index.md"),
    `---
title: "Fourth Post"
date: "2026-04-01"
description: "Fourth post summary"
---

Hello from the fourth post.
`,
  )

  await fs.writeFile(
    path.join(blogDir, "fifth-post", "index.md"),
    `---
title: "Fifth Post"
date: "2026-05-01"
description: "Fifth post summary"
---

Hello from the fifth post.
`,
  )

  await fs.writeFile(
    path.join(blogDir, "sixth-post", "index.md"),
    `---
title: "Sixth Post"
date: "2026-06-01"
description: "Sixth post summary"
---

Hello from the sixth post.
`,
  )

  if (customCss) {
    await fs.writeFile(path.join(workspace, "custom-theme.css"), customCss)
  }

  await fs.writeFile(path.join(workspace, "saos.config.mjs"), configSource)

  const output = await fs.mkdtemp(path.join(os.tmpdir(), "saos-st-out-"))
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

test("multi-section sidebar, 10 built-in themes, custom tokens/cssFile, and ThemeSwitcher work end-to-end in Chromium", async () => {
  compileEngine()

  const autoWorkspace = await createFixtureWorkspace(
    `export default {
  title: "Test Site",
  description: "Testing sidebar and themes",
  siteUrl: "https://example.com",
  author: { name: "Ada", summary: "writes software." },
  sidebar: {
    collapsible: true,
    autoHide: false,
    sections: [
      {
        type: "links",
        title: "Bookmarks",
        limit: 1,
        moreLabel: false,
        items: [
          { label: "SAOS Engine", href: "https://github.com/liuchong/saos", description: "Static blog engine" },
          { label: "Hidden Bookmark", href: "https://example.com/hidden" },
        ],
      },
      {
        type: "recent-posts",
        title: "Latest Writing",
        titleHref: "/",
        limit: 2,
        moreLabel: "All Posts",
        endLabel: "View All",
        endHref: "/",
      },
      {
        type: "links",
        title: "Personal Projects",
        titleHref: "https://github.com/example",
        endLabel: "GitHub Profile",
        endHref: "https://github.com/example",
        items: [
          { label: "First Archive", href: "/first-post/" },
          { label: "External Repo", href: "https://example.com/repo", description: "Open source tool" },
          { label: "Project Three", href: "https://example.com/three" },
          { label: "Project Four", href: "https://example.com/four" },
          { label: "Project Five", href: "https://example.com/five" },
          { label: "Project Six", href: "https://example.com/six" },
        ],
      },
      {
        type: "links",
        title: "Resources",
        endLabel: "Browse Archive",
        endHref: "/first-post/",
        items: [],
      },
    ],
  },
  theme: {
    name: "paper",
    switcher: true,
    tokens: {
      maxWidth: "44rem",
    },
    cssFile: "./custom-theme.css",
  },
}
`,
    `:root { --saos-custom-css-loaded: "yes"; }`,
  )

  const [rightDividerWorkspace, leftBorderlessWorkspace, disabledWorkspace] =
    await Promise.all([
      createFixtureWorkspace(`export default {
  title: "Explicit Right Divider Site",
  sidebar: {
    position: "right",
    divider: true,
    autoHide: false,
    sections: [
      { type: "recent-posts", title: "Posts", limit: 3 },
    ],
  },
  theme: "paper",
}
`),
      createFixtureWorkspace(`export default {
  title: "Explicit Left Borderless Site",
  sidebar: {
    position: "left",
    divider: false,
    hideOnHome: true,
    autoHide: false,
    sections: [
      { type: "recent-posts", title: "Posts", limit: 3 },
    ],
  },
  theme: "nordic",
}
`),
      createFixtureWorkspace(`export default {
  title: "No Sidebar Site",
  sidebar: false,
  theme: false,
}
`),
    ])

  let server
  let browser

  try {
    const html = await fs.readFile(
      path.join(autoWorkspace.output, "index.html"),
      "utf8",
    )
    assert.match(html, /data-theme="paper"/)
    assert.match(html, /<style data-saos-theme="custom">/)
    assert.match(html, /--maxWidth-wrapper: 44rem/)
    assert.match(html, /--saos-custom-css-loaded/)
    assert.doesNotMatch(html, /data-sidebar-position=/)
    assert.doesNotMatch(html, /data-sidebar-divider=/)

    const disabledHtml = await fs.readFile(
      path.join(disabledWorkspace.output, "index.html"),
      "utf8",
    )
    assert.doesNotMatch(disabledHtml, /data-theme=/)
    assert.doesNotMatch(disabledHtml, /data-saos-theme=/)
    assert.doesNotMatch(disabledHtml, /site-sidebar/)
    assert.doesNotMatch(disabledHtml, /theme-switcher/)

    const rightDividerHtml = await fs.readFile(
      path.join(rightDividerWorkspace.output, "index.html"),
      "utf8",
    )
    assert.match(rightDividerHtml, /data-theme="paper"/)
    assert.doesNotMatch(rightDividerHtml, /theme-switcher/)
    assert.doesNotMatch(rightDividerHtml, /localStorage\.getItem/)

    const leftPostHtml = await fs.readFile(
      path.join(leftBorderlessWorkspace.output, "first-post", "index.html"),
      "utf8",
    )
    assert.match(leftPostHtml, /data-sidebar-position="left"/)
    assert.match(leftPostHtml, /data-sidebar-divider="false"/)
    assert.match(leftPostHtml, /data-theme="nordic"/)
    assert.doesNotMatch(leftPostHtml, /theme-switcher/)

    server = await serve(autoWorkspace.output)
    browser = await launchChromium()
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    })
    const page = await context.newPage()

    const errors = []
    const warnings = []
    page.on("pageerror", error => errors.push(error.message))
    page.on("console", msg => {
      if (msg.type() === "error") errors.push(msg.text())
      if (msg.type() === "warning") warnings.push(msg.text())
    })

    await page.goto(`${server.origin}/`, { waitUntil: "networkidle" })

    // Verify section order, titles, clickable title links, default limits, and progressive More controls.
    const sidebarState = await page.evaluate(() => {
      const aside = document.querySelector(".site-sidebar")
      const main = document.querySelector("main")
      const sections = [...aside.querySelectorAll(".sidebar-section")].map(
        sec => ({
          title: sec.querySelector(".sidebar-title")?.textContent,
          titleHref:
            sec.querySelector(".sidebar-title-link")?.getAttribute("href") ??
            null,
          titleTarget:
            sec.querySelector(".sidebar-title-link")?.getAttribute("target") ??
            null,
          postLinks: [...sec.querySelectorAll(".sidebar-post-link")].map(a =>
            a.getAttribute("href"),
          ),
          linkButtons: [...sec.querySelectorAll(".sidebar-link-button")].map(
            a => ({
              label: a.querySelector(".sidebar-link-label")?.textContent,
              href: a.getAttribute("href"),
              target: a.getAttribute("target"),
              rel: a.getAttribute("rel"),
            }),
          ),
          moreButton:
            sec.querySelector(".sidebar-more-button")?.textContent ?? null,
          endLink: sec.querySelector(".sidebar-end-link")?.textContent ?? null,
          endHref:
            sec.querySelector(".sidebar-end-link")?.getAttribute("href") ??
            null,
        }),
      )

      const asideBox = aside.getBoundingClientRect()
      const mainBox = main.getBoundingClientRect()
      const rootStyles = getComputedStyle(document.documentElement)

      return {
        theme: document.documentElement.getAttribute("data-theme"),
        customMarker: rootStyles
          .getPropertyValue("--saos-custom-css-loaded")
          .trim(),
        asideLeft: asideBox.left,
        mainLeft: mainBox.left,
        sections,
      }
    })

    assert.equal(sidebarState.theme, "paper")
    assert.equal(sidebarState.customMarker, '"yes"')
    assert.ok(sidebarState.asideLeft > sidebarState.mainLeft)
    assert.equal(sidebarState.sections.length, 4)
    assert.deepEqual(
      sidebarState.sections.map(s => s.title),
      ["Bookmarks", "Latest Writing", "Personal Projects", "Resources"],
    )
    assert.equal(sidebarState.sections[0].linkButtons.length, 1)
    assert.equal(sidebarState.sections[0].linkButtons[0].label, "SAOS Engine")
    assert.equal(sidebarState.sections[0].linkButtons[0].target, "_blank")
    assert.equal(sidebarState.sections[0].linkButtons[0].rel, "noreferrer")
    assert.equal(sidebarState.sections[0].moreButton, null)
    assert.equal(sidebarState.sections[0].endLink, null)

    assert.equal(sidebarState.sections[1].titleHref, "/")
    assert.equal(sidebarState.sections[1].titleTarget, null)
    assert.deepEqual(sidebarState.sections[1].postLinks, [
      "/sixth-post/",
      "/fifth-post/",
    ])
    assert.equal(sidebarState.sections[1].moreButton, "All Posts")

    assert.equal(
      sidebarState.sections[2].titleHref,
      "https://github.com/example",
    )
    assert.equal(sidebarState.sections[2].titleTarget, "_blank")
    assert.equal(sidebarState.sections[2].linkButtons.length, 5)
    assert.equal(sidebarState.sections[2].linkButtons[0].target, null)
    assert.equal(sidebarState.sections[2].linkButtons[1].target, "_blank")
    assert.equal(sidebarState.sections[2].moreButton, "More")

    assert.equal(sidebarState.sections[3].linkButtons.length, 0)
    assert.equal(sidebarState.sections[3].endLink, "Browse Archive")
    assert.equal(sidebarState.sections[3].endHref, "/first-post/")

    // Progressively load more recent posts in place (2 -> 4 -> 6) and omit self endLink on "/".
    await page.click(".sidebar-recent-posts .sidebar-more-button")
    assert.equal(await page.locator(".sidebar-post-link").count(), 4)
    await page.click(".sidebar-recent-posts .sidebar-more-button")
    assert.equal(await page.locator(".sidebar-post-link").count(), 6)
    assert.equal(
      await page.locator(".sidebar-recent-posts .sidebar-more-button").count(),
      0,
    )
    assert.equal(
      await page.locator(".sidebar-recent-posts .sidebar-end-link").count(),
      0,
    )

    // Progressively load more project links in place (5 -> 6) and reveal tail link.
    await page.click(".sidebar-links .sidebar-more-button")
    const projectsExpanded = await page.evaluate(() => {
      const sec = document.querySelectorAll(".sidebar-links")[1]
      return {
        links: sec.querySelectorAll(".sidebar-link-button").length,
        hasMoreButton: Boolean(sec.querySelector(".sidebar-more-button")),
        endLabel: sec.querySelector(".sidebar-end-link")?.textContent ?? null,
        endHref:
          sec.querySelector(".sidebar-end-link")?.getAttribute("href") ?? null,
      }
    })
    assert.deepEqual(projectsExpanded, {
      links: 6,
      hasMoreButton: false,
      endLabel: "GitHub Profile",
      endHref: "https://github.com/example",
    })

    // Collapse the entire sidebar via header toggle, verify centering & persistence across reload, then restore.
    const switcherControls = await page.evaluate(() => ({
      hasLabel: Boolean(document.querySelector(".theme-switcher-label")),
      selectAriaLabel: document
        .querySelector("#saos-theme-select")
        ?.getAttribute("aria-label"),
    }))
    assert.deepEqual(switcherControls, {
      hasLabel: false,
      selectAriaLabel: "Theme",
    })

    const wrapperWidthBefore = await page.evaluate(
      () =>
        document.querySelector(".global-wrapper").getBoundingClientRect().width,
    )
    await page.click(".sidebar-toggle")
    await page.reload({ waitUntil: "networkidle" })
    const collapsedState = await page.evaluate(() => {
      const asideStyles = getComputedStyle(
        document.querySelector(".site-sidebar"),
      )
      return {
        attr: document.documentElement.getAttribute("data-sidebar-hidden"),
        storage: localStorage.getItem("saos-sidebar-hidden"),
        visibility: asideStyles.visibility,
        opacity: asideStyles.opacity,
        wrapperWidthAfter: document
          .querySelector(".global-wrapper")
          .getBoundingClientRect().width,
      }
    })
    assert.equal(collapsedState.attr, "true")
    assert.equal(collapsedState.storage, "true")
    assert.equal(collapsedState.visibility, "hidden")
    assert.equal(collapsedState.opacity, "0")
    assert.ok(collapsedState.wrapperWidthAfter < wrapperWidthBefore)

    await page.click(".sidebar-toggle")
    await page.waitForTimeout(860)
    const restoredAside = await page.evaluate(() => {
      const asideStyles = getComputedStyle(
        document.querySelector(".site-sidebar"),
      )
      return {
        attr: document.documentElement.getAttribute("data-sidebar-hidden"),
        visibility: asideStyles.visibility,
        opacity: asideStyles.opacity,
      }
    })
    assert.deepEqual(restoredAside, {
      attr: null,
      visibility: "visible",
      opacity: "1",
    })

    // Visit /sixth-post/, confirm active post marker, and confirm tail link points to "/" after expansion.
    await page.goto(`${server.origin}/sixth-post/`, {
      waitUntil: "networkidle",
    })
    const activePostHref = await page.evaluate(() =>
      document
        .querySelector(".sidebar-post-link[aria-current='page']")
        ?.getAttribute("href"),
    )
    assert.equal(activePostHref, "/sixth-post/")
    await page.click(".sidebar-recent-posts .sidebar-more-button")
    await page.click(".sidebar-recent-posts .sidebar-more-button")
    const postTail = await page.evaluate(() => {
      const a = document.querySelector(
        ".sidebar-recent-posts .sidebar-end-link",
      )
      return a ? { text: a.textContent, href: a.getAttribute("href") } : null
    })
    assert.deepEqual(postTail, { text: "View All", href: "/" })

    // Cycle all 10 built-in themes through ThemeSwitcher and verify auto layout + divider behavior.
    const backgrounds = new Map()
    const autoLayouts = new Map()
    for (const theme of builtinThemes) {
      await page.selectOption("#saos-theme-select", theme)
      const visual = await page.evaluate(() => {
        const aside = document.querySelector(".site-sidebar")
        const main = document.querySelector("main")
        const asideStyles = getComputedStyle(aside)
        return {
          theme: document.documentElement.getAttribute("data-theme"),
          bg: getComputedStyle(document.body).backgroundColor,
          side:
            aside.getBoundingClientRect().left <
            main.getBoundingClientRect().left
              ? "left"
              : "right",
          borderLeftWidth: asideStyles.borderLeftWidth,
          borderRightWidth: asideStyles.borderRightWidth,
        }
      })
      assert.equal(visual.theme, theme)
      backgrounds.set(theme, visual.bg)
      autoLayouts.set(theme, visual)
    }
    assert.ok(new Set(backgrounds.values()).size >= 8)

    const classicState = autoLayouts.get("classic")
    assert.equal(classicState.side, "left")
    assert.equal(classicState.borderLeftWidth, "0px")
    assert.equal(classicState.borderRightWidth, "0px")

    for (const rightBorderless of ["paper", "obsidian"]) {
      const state = autoLayouts.get(rightBorderless)
      assert.equal(state.side, "right")
      assert.equal(state.borderLeftWidth, "0px")
      assert.equal(state.borderRightWidth, "0px")
    }

    assert.equal(autoLayouts.get("nordic").side, "left")
    assert.equal(autoLayouts.get("nordic").borderRightWidth, "1px")
    assert.equal(autoLayouts.get("ink").side, "left")
    assert.equal(autoLayouts.get("ink").borderRightWidth, "1px")
    assert.equal(autoLayouts.get("brutalist").side, "left")
    assert.equal(autoLayouts.get("brutalist").borderRightWidth, "2px")

    // Check mobile collapse (< 56rem) on both left-affinity (classic) and right-affinity (paper) themes.
    for (const mobileTheme of ["classic", "paper"]) {
      await page.selectOption("#saos-theme-select", mobileTheme)
      await page.setViewportSize({ width: 375, height: 800 })
      const mobileBoxes = await page.evaluate(() => ({
        mainBottom: document.querySelector("main").getBoundingClientRect()
          .bottom,
        asideTop: document
          .querySelector(".site-sidebar")
          .getBoundingClientRect().top,
      }))
      assert.ok(mobileBoxes.asideTop >= mobileBoxes.mainBottom - 1)
    }
    await page.setViewportSize({ width: 1280, height: 800 })

    // Switch to brutalist, reload, and verify localStorage persistence.
    await page.selectOption("#saos-theme-select", "brutalist")
    await page.reload({ waitUntil: "networkidle" })
    const persisted = await page.evaluate(() => ({
      attr: document.documentElement.getAttribute("data-theme"),
      selected: document.querySelector("#saos-theme-select")?.value,
      storage: localStorage.getItem("saos-theme"),
    }))
    assert.deepEqual(persisted, {
      attr: "brutalist",
      selected: "brutalist",
      storage: "brutalist",
    })

    // Check explicit overrides in browser:
    // 1) paper + position: "right" + divider: true
    // 2) nordic + position: "left" + divider: false
    const rightServer = await serve(rightDividerWorkspace.output)
    const leftServer = await serve(leftBorderlessWorkspace.output)
    try {
      await page.goto(`${rightServer.origin}/`, { waitUntil: "networkidle" })
      const rightOverride = await page.evaluate(() => {
        const aside = document.querySelector(".site-sidebar")
        const main = document.querySelector("main")
        return {
          side:
            aside.getBoundingClientRect().left >
            main.getBoundingClientRect().left
              ? "right"
              : "left",
          borderLeftWidth: getComputedStyle(aside).borderLeftWidth,
          theme: document.documentElement.getAttribute("data-theme"),
        }
      })
      assert.equal(rightOverride.side, "right")
      assert.notEqual(rightOverride.borderLeftWidth, "0px")
      assert.equal(rightOverride.theme, "paper")

      // Verify hideOnHome hides the entire sidebar on "/" and keeps it centered, while /first-post/ shows it.
      await page.goto(`${leftServer.origin}/`, { waitUntil: "networkidle" })
      const homeHidden = await page.evaluate(() => ({
        hasAside: Boolean(document.querySelector(".site-sidebar")),
        hasWithSidebarClass: document
          .querySelector(".global-wrapper")
          .classList.contains("global-wrapper--with-sidebar"),
      }))
      assert.deepEqual(homeHidden, {
        hasAside: false,
        hasWithSidebarClass: false,
      })

      await page.goto(`${leftServer.origin}/first-post/`, {
        waitUntil: "networkidle",
      })
      const leftOverride = await page.evaluate(() => {
        const aside = document.querySelector(".site-sidebar")
        const main = document.querySelector("main")
        return {
          side:
            aside.getBoundingClientRect().left <
            main.getBoundingClientRect().left
              ? "left"
              : "right",
          borderRightWidth: getComputedStyle(aside).borderRightWidth,
          theme: document.documentElement.getAttribute("data-theme"),
        }
      })
      assert.equal(leftOverride.side, "left")
      assert.equal(leftOverride.borderRightWidth, "0px")
      assert.equal(leftOverride.theme, "nordic")
    } finally {
      await rightServer.close()
      await leftServer.close()
    }

    assert.deepEqual(errors, [])
    assert.deepEqual(warnings, [])
  } finally {
    if (browser) await browser.close()
    if (server) await server.close()
    await fs.rm(autoWorkspace.workspace, { recursive: true, force: true })
    await fs.rm(autoWorkspace.output, { recursive: true, force: true })
    await fs.rm(rightDividerWorkspace.workspace, {
      recursive: true,
      force: true,
    })
    await fs.rm(rightDividerWorkspace.output, { recursive: true, force: true })
    await fs.rm(leftBorderlessWorkspace.workspace, {
      recursive: true,
      force: true,
    })
    await fs.rm(leftBorderlessWorkspace.output, {
      recursive: true,
      force: true,
    })
    await fs.rm(disabledWorkspace.workspace, { recursive: true, force: true })
    await fs.rm(disabledWorkspace.output, { recursive: true, force: true })
  }
})

test("sidebar auto-hide inactivity timeout, edge-swipe reveal, defaultHidden, directional controls, and transition centering in Chromium", async () => {
  compileEngine()

  const [autoHideWorkspace, defaultHiddenWorkspace] = await Promise.all([
    createFixtureWorkspace(`export default {
  title: "Auto Hide Site",
  sidebar: {
    collapsible: true,
    autoHide: { timeout: 1200, leaveDelay: 200, revealDelay: 80, edgeSize: 48 },
    sections: [
      { type: "recent-posts", title: "Posts", limit: 3 },
    ],
  },
  theme: {
    name: "classic",
    switcher: true,
  },
}
`),
    createFixtureWorkspace(`export default {
  title: "Default Hidden Site",
  sidebar: {
    defaultHidden: true,
    collapsible: true,
    sections: [
      { type: "recent-posts", title: "Posts", limit: 6 },
      {
        type: "links",
        title: "Projects",
        limit: 14,
        items: Array.from({ length: 14 }, (_, i) => ({
          label: "Project " + (i + 1),
          href: "https://example.com/p-" + (i + 1),
          description: "Long sidebar item description " + (i + 1),
        })),
      },
    ],
  },
  theme: "classic",
}
`),
  ])

  let autoServer
  let defaultServer
  let browser

  try {
    const defaultHiddenHtml = await fs.readFile(
      path.join(defaultHiddenWorkspace.output, "index.html"),
      "utf8",
    )
    assert.match(defaultHiddenHtml, /data-sidebar-hidden="true"/)

    autoServer = await serve(autoHideWorkspace.output)
    defaultServer = await serve(defaultHiddenWorkspace.output)
    browser = await launchChromium()

    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    })
    const page = await context.newPage()

    const errors = []
    const warnings = []
    page.on("pageerror", error => errors.push(error.message))
    page.on("console", msg => {
      if (msg.type() === "error") errors.push(msg.text())
      if (msg.type() === "warning") warnings.push(msg.text())
    })

    // 1. Spatial toggle position + directional arrow tooltip + smooth transition + inactivity timeout on classic (left).
    await page.goto(`${autoServer.origin}/`, { waitUntil: "load" })
    await page.waitForSelector(".sidebar-edge-handle")
    const initial = await page.evaluate(() => {
      const aside = document.querySelector(".site-sidebar")
      const styles = getComputedStyle(aside)
      const toggle = document.querySelector(".sidebar-toggle")
      const brand = document.querySelector(".header-brand")
      const handle = document.querySelector(".sidebar-edge-handle")
      return {
        attr: document.documentElement.getAttribute("data-sidebar-hidden"),
        visibility: styles.visibility,
        transitionDuration: styles.transitionDuration,
        toggleLeft: toggle.getBoundingClientRect().left,
        brandLeft: brand.getBoundingClientRect().left,
        toggleTooltip: toggle.getAttribute("data-tooltip"),
        handleTooltip: handle.getAttribute("data-tooltip"),
      }
    })
    assert.equal(initial.attr, null)
    assert.equal(initial.visibility, "visible")
    assert.ok(parseFloat(initial.transitionDuration) >= 0.7)
    assert.ok(initial.toggleLeft < initial.brandLeft)
    assert.equal(initial.toggleTooltip, "Hide left sidebar ←")
    assert.equal(initial.handleTooltip, "Show left sidebar →")

    // Wait past 1200ms timeout + 680ms transition to settle.
    await page.waitForTimeout(1950)
    const afterTimeout = await page.evaluate(() => {
      const aside = document.querySelector(".site-sidebar")
      const styles = getComputedStyle(aside)
      const handle = document.querySelector(".sidebar-edge-handle")
      return {
        attr: document.documentElement.getAttribute("data-sidebar-hidden"),
        visibility: styles.visibility,
        opacity: styles.opacity,
        wrapperRect: document
          .querySelector(".global-wrapper")
          .getBoundingClientRect(),
        handleLeft: handle.getBoundingClientRect().left,
      }
    })
    assert.equal(afterTimeout.attr, "true")
    assert.equal(afterTimeout.visibility, "hidden")
    assert.equal(afterTimeout.opacity, "0")
    assert.ok(afterTimeout.wrapperRect.width < 760)
    assert.ok(afterTimeout.handleLeft < 640)

    // Move cursor into the sidebar footprint corridor beside the centered article (not all the way to 10px edge!).
    const corridorX = Math.max(60, afterTimeout.wrapperRect.left - 40)
    await page.mouse.move(corridorX, 300)
    await page.waitForTimeout(280)
    await page.mouse.move(Math.max(40, corridorX - 10), 310)
    const midReveal = await page.evaluate(() => {
      const aside = document.querySelector(".site-sidebar")
      const styles = getComputedStyle(aside)
      return {
        attr: document.documentElement.getAttribute("data-sidebar-hidden"),
        width: aside.getBoundingClientRect().width,
        opacity: styles.opacity,
      }
    })
    assert.equal(midReveal.attr, null)
    assert.ok(midReveal.width > 0 && midReveal.width < 210)
    assert.ok(parseFloat(midReveal.opacity) < 0.65)

    await page.waitForTimeout(700)
    const afterCorridorReveal = await page.evaluate(() => {
      const styles = getComputedStyle(document.querySelector(".site-sidebar"))
      return {
        attr: document.documentElement.getAttribute("data-sidebar-hidden"),
        visibility: styles.visibility,
        opacity: styles.opacity,
      }
    })
    assert.deepEqual(afterCorridorReveal, {
      attr: null,
      visibility: "visible",
      opacity: "1",
    })

    // Park cursor inside #saos-sidebar and keep it completely motionless past the 1200ms timeout -> never hides.
    const box = await page.locator("#saos-sidebar").boundingBox()
    assert.ok(box && box.width > 100)
    await page.mouse.move(box.x + 40, box.y + 40)
    await page.waitForTimeout(1600)
    assert.equal(
      await page.evaluate(() =>
        document.documentElement.getAttribute("data-sidebar-hidden"),
      ),
      null,
    )

    // Move cursor onto <main> and keep wiggling over <main> -> leaveDelay (200ms) still hides smoothly!
    await page.mouse.move(640, 300)
    await page.waitForTimeout(80)
    await page.mouse.move(655, 315)
    await page.waitForTimeout(80)
    await page.mouse.move(670, 330)
    await page.waitForTimeout(950)
    assert.equal(
      await page.evaluate(() =>
        document.documentElement.getAttribute("data-sidebar-hidden"),
      ),
      "true",
    )

    // Switch to right-affinity theme (paper): verify toggle flips right, tooltip mirrors, and right corridor reveals.
    await page.selectOption("#saos-theme-select", "paper")
    await page.waitForTimeout(450)
    const paperHiddenState = await page.evaluate(() => {
      const toggle = document.querySelector(".sidebar-toggle")
      const brand = document.querySelector(".header-brand")
      const handle = document.querySelector(".sidebar-edge-handle")
      return {
        attr: document.documentElement.getAttribute("data-sidebar-hidden"),
        toggleLeft: toggle.getBoundingClientRect().left,
        brandLeft: brand.getBoundingClientRect().left,
        toggleTooltip: toggle.getAttribute("data-tooltip"),
        handleTooltip: handle.getAttribute("data-tooltip"),
        handleLeft: handle.getBoundingClientRect().left,
        wrapperRect: document
          .querySelector(".global-wrapper")
          .getBoundingClientRect(),
      }
    })
    assert.equal(paperHiddenState.attr, "true")
    assert.ok(paperHiddenState.toggleLeft > paperHiddenState.brandLeft)
    assert.equal(paperHiddenState.toggleTooltip, "← Show right sidebar")
    assert.equal(paperHiddenState.handleTooltip, "← Show right sidebar")
    assert.ok(paperHiddenState.handleLeft > 640)

    await page.mouse.move(
      Math.min(1220, paperHiddenState.wrapperRect.right + 40),
      300,
    )
    await page.waitForTimeout(1600)
    const paperRevealed = await page.evaluate(() => ({
      attr: document.documentElement.getAttribute("data-sidebar-hidden"),
      toggleTooltip: document
        .querySelector(".sidebar-toggle")
        .getAttribute("data-tooltip"),
    }))
    assert.deepEqual(paperRevealed, {
      attr: null,
      toggleTooltip: "Hide right sidebar →",
    })

    // 2. defaultHidden: true renders hidden & centered at frame 0 and reveals on edge-handle click.
    await page.goto(`${defaultServer.origin}/`, { waitUntil: "load" })
    await page.waitForSelector(".sidebar-edge-handle")
    const defaultHiddenState = await page.evaluate(() => ({
      attr: document.documentElement.getAttribute("data-sidebar-hidden"),
      visibility: getComputedStyle(document.querySelector(".site-sidebar"))
        .visibility,
      wrapperWidth: document
        .querySelector(".global-wrapper")
        .getBoundingClientRect().width,
    }))
    assert.equal(defaultHiddenState.attr, "true")
    assert.equal(defaultHiddenState.visibility, "hidden")
    assert.ok(defaultHiddenState.wrapperWidth < 760)

    await page.click(".sidebar-edge-handle")
    await page.waitForTimeout(860)
    assert.equal(
      await page.evaluate(() =>
        document.documentElement.getAttribute("data-sidebar-hidden"),
      ),
      null,
    )

    // 3. Tall sidebar scrolls independently on wheel without scrolling <main>, and bottom items fit inside viewport at scrollY=0.
    const sidebarBox = await page.locator("#saos-sidebar").boundingBox()
    assert.ok(sidebarBox && sidebarBox.width > 100)
    const preWheel = await page.evaluate(() => {
      const aside = document.querySelector("#saos-sidebar")
      return {
        scrollHeight: aside.scrollHeight,
        clientHeight: aside.clientHeight,
        bottom: aside.getBoundingClientRect().bottom,
        innerHeight: window.innerHeight,
        docScrollable:
          document.documentElement.scrollHeight > window.innerHeight,
        scrollY: window.scrollY,
      }
    })
    assert.ok(preWheel.scrollHeight > preWheel.clientHeight)
    assert.ok(preWheel.bottom <= preWheel.innerHeight)
    assert.ok(preWheel.docScrollable)
    assert.equal(preWheel.scrollY, 0)

    await page.mouse.move(sidebarBox.x + 60, sidebarBox.y + 80)
    await page.mouse.wheel(0, 320)
    await page.waitForTimeout(150)
    const afterSidebarWheel = await page.evaluate(() => ({
      asideScrollTop: document.querySelector("#saos-sidebar").scrollTop,
      windowScrollY: window.scrollY,
      hidden: document.documentElement.getAttribute("data-sidebar-hidden"),
    }))
    assert.ok(afterSidebarWheel.asideScrollTop > 0)
    assert.equal(afterSidebarWheel.windowScrollY, 0)
    assert.equal(afterSidebarWheel.hidden, null)

    await page.mouse.wheel(0, 2400)
    await page.waitForTimeout(150)
    const afterSidebarBottom = await page.evaluate(() => {
      const links = document.querySelectorAll(
        "#saos-sidebar .sidebar-link-button",
      )
      const lastLink = links[links.length - 1]
      return {
        windowScrollY: window.scrollY,
        lastLinkBottom: lastLink.getBoundingClientRect().bottom,
        innerHeight: window.innerHeight,
      }
    })
    assert.equal(afterSidebarBottom.windowScrollY, 0)
    assert.ok(
      afterSidebarBottom.lastLinkBottom <= afterSidebarBottom.innerHeight,
    )

    await page.mouse.move(760, 320)
    await page.mouse.wheel(0, 300)
    await page.waitForTimeout(150)
    assert.ok((await page.evaluate(() => window.scrollY)) > 0)

    // Reduced-motion browser setting must not cancel reveal transitions into a 0ms snap.
    await page.emulateMedia({ reducedMotion: "reduce" })
    const reducedMotionDurations = await page.evaluate(() => ({
      aside: parseFloat(
        getComputedStyle(document.querySelector(".site-sidebar"))
          .transitionDuration,
      ),
      wrapper: parseFloat(
        getComputedStyle(document.querySelector(".global-wrapper"))
          .transitionDuration,
      ),
    }))
    assert.ok(reducedMotionDurations.aside >= 0.7)
    assert.ok(reducedMotionDurations.wrapper >= 0.7)
    await page.emulateMedia({ reducedMotion: "no-preference" })

    assert.deepEqual(errors, [])
    assert.deepEqual(warnings, [])
  } finally {
    if (browser) await browser.close()
    if (autoServer) await autoServer.close()
    if (defaultServer) await defaultServer.close()
    await fs.rm(autoHideWorkspace.workspace, { recursive: true, force: true })
    await fs.rm(autoHideWorkspace.output, { recursive: true, force: true })
    await fs.rm(defaultHiddenWorkspace.workspace, {
      recursive: true,
      force: true,
    })
    await fs.rm(defaultHiddenWorkspace.output, {
      recursive: true,
      force: true,
    })
  }
})

test("protective unit checks for config and theme normalization", async () => {
  compileEngine()

  const configMod = await import(
    pathToFileURL(
      path.join(repositoryRoot, "dist", "engine", "support", "config.mjs"),
    ).href
  )
  const themesMod = await import(
    pathToFileURL(
      path.join(repositoryRoot, "dist", "engine", "site", "themes.mjs"),
    ).href
  )

  const { merge_site_config: mergeSiteConfig } = configMod
  const {
    theme_names: themeNames,
    theme_layouts: themeLayouts,
    valid_theme_name_QMARK_: validThemeName,
    sanitize_style_text: sanitizeStyleText,
    theme_tokens_css: themeTokensCss,
  } = themesMod

  assert.deepEqual(themeNames, builtinThemes)
  assert.deepEqual(Object.keys(themeLayouts).sort(), [...builtinThemes].sort())
  assert.deepEqual(themeLayouts.classic, { position: "left", divider: false })
  for (const name of builtinThemes) {
    assert.ok(["left", "right"].includes(themeLayouts[name].position))
    assert.equal(typeof themeLayouts[name].divider, "boolean")
  }
  assert.equal(validThemeName("brutalist"), true)
  assert.equal(validThemeName("unknown"), false)

  // Missing or false sidebar/theme keep those properties absent.
  const plain = mergeSiteConfig({})
  assert.equal("sidebar" in plain, false)
  assert.equal("theme" in plain, false)

  // Theme switcher is opt-in (off by default) unless explicitly enabled.
  const stringTheme = mergeSiteConfig({ theme: "classic" })
  assert.equal("switcher" in stringTheme.theme, false)
  const objectThemeNoSwitcher = mergeSiteConfig({ theme: { name: "classic" } })
  assert.equal("switcher" in objectThemeNoSwitcher.theme, false)
  const objectThemeWithSwitcher = mergeSiteConfig({
    theme: { name: "classic", switcher: true },
  })
  assert.deepEqual(objectThemeWithSwitcher.theme.switcher, builtinThemes)

  const emptySidebar = mergeSiteConfig({
    sidebar: {
      position: "left",
      sections: [
        { type: "recent-posts", limit: 0 },
        { type: "links", items: [] },
        { type: "unknown" },
      ],
    },
  })
  assert.equal("sidebar" in emptySidebar, false)

  // Default sidebar position/divider are "auto"; links limit defaults to 5; autoHide defaults enabled; empty links kept iff tail link exists.
  const autoSidebar = mergeSiteConfig({
    sidebar: {
      hideOnHome: true,
      collapsible: true,
      defaultHidden: true,
      sections: [
        { type: "recent-posts", titleHref: "/", endLabel: "All", endHref: "/" },
        {
          type: "links",
          titleHref: "https://example.com",
          items: [{ label: "One", href: "https://example.com/1" }],
        },
        {
          type: "links",
          title: "Tail Only",
          endLabel: "More",
          endHref: "https://example.com/more",
          items: [],
        },
      ],
    },
  })
  assert.equal(autoSidebar.sidebar.position, "auto")
  assert.equal(autoSidebar.sidebar.divider, "auto")
  assert.equal(autoSidebar.sidebar.hideOnHome, true)
  assert.equal(autoSidebar.sidebar.collapsible, true)
  assert.equal(autoSidebar.sidebar.defaultHidden, true)
  assert.deepEqual(autoSidebar.sidebar.autoHide, {
    enabled: true,
    timeout: 3000,
    leaveDelay: 450,
    revealDelay: 120,
    edgeSize: 48,
  })
  assert.equal(autoSidebar.sidebar.sections.length, 3)
  assert.equal(autoSidebar.sidebar.sections[0].titleHref, "/")
  assert.equal(autoSidebar.sidebar.sections[1].limit, 5)
  assert.equal(autoSidebar.sidebar.sections[1].moreLabel, "More")
  assert.equal(autoSidebar.sidebar.sections[1].titleHref, "https://example.com")
  assert.equal(autoSidebar.sidebar.sections[2].title, "Tail Only")

  const withOverrides = mergeSiteConfig({
    sidebar: {
      position: "left",
      divider: false,
      autoHide: false,
      sections: [{ type: "recent-posts", moreLabel: false }],
    },
  })
  assert.equal(withOverrides.sidebar.position, "left")
  assert.equal(withOverrides.sidebar.divider, false)
  assert.equal(withOverrides.sidebar.hideOnHome, false)
  assert.equal(withOverrides.sidebar.collapsible, false)
  assert.equal(withOverrides.sidebar.defaultHidden, false)
  assert.deepEqual(withOverrides.sidebar.autoHide, {
    enabled: false,
    timeout: 0,
    leaveDelay: 0,
    revealDelay: 0,
    edgeSize: 0,
  })
  assert.equal(withOverrides.sidebar.sections[0].limit, 5)
  assert.equal(withOverrides.sidebar.sections[0].moreLabel, "")

  const withCustomAutoHide = mergeSiteConfig({
    sidebar: {
      autoHide: {
        timeout: 2500,
        leaveDelay: 300,
        revealDelay: 0,
        edgeSize: 32,
      },
      sections: [{ type: "recent-posts" }],
    },
  })
  assert.deepEqual(withCustomAutoHide.sidebar.autoHide, {
    enabled: true,
    timeout: 2500,
    leaveDelay: 300,
    revealDelay: 0,
    edgeSize: 32,
  })

  const withDividerTrue = mergeSiteConfig({
    sidebar: {
      position: "right",
      divider: true,
      sections: [{ type: "recent-posts" }],
    },
  })
  assert.equal(withDividerTrue.sidebar.position, "right")
  assert.equal(withDividerTrue.sidebar.divider, true)

  // Switcher filtering, deduplication, and CSS injection sanitization.
  const themed = mergeSiteConfig({
    theme: {
      name: "invalid-name",
      switcher: ["paper", "invalid", "ink", "paper"],
      tokens: {
        primary: "#123456; } body { color: red",
        borderWidth: "2px",
      },
      css: "body { opacity: 1; }</style><script>alert(1)</script>",
    },
  })
  assert.equal(themed.theme.name, "classic")
  assert.deepEqual(themed.theme.switcher, ["paper", "ink"])
  assert.match(themed.theme.customCss, /--border-width: 2px;/)
  assert.doesNotMatch(themed.theme.customCss, /<\/style/i)
  assert.equal(sanitizeStyleText("   "), "")
  assert.equal(themeTokensCss(null), "")
})
