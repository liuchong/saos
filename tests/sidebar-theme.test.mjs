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

  const rightWorkspace = await createFixtureWorkspace(
    `export default {
  title: "Test Site",
  description: "Testing sidebar and themes",
  siteUrl: "https://example.com",
  author: { name: "Ada", summary: "writes software." },
  sidebar: {
    position: "right",
    sections: [
      {
        type: "links",
        title: "Bookmarks",
        limit: 1,
        items: [
          { label: "SAOS Engine", href: "https://github.com/liuchong/saos", description: "Static blog engine" },
          { label: "Hidden Bookmark", href: "https://example.com/hidden" },
        ],
      },
      {
        type: "recent-posts",
        title: "Latest Writing",
        limit: 2,
        moreLabel: "All Posts",
        moreHref: "/",
      },
      {
        type: "links",
        title: "Personal Projects",
        moreLabel: "GitHub Profile",
        moreHref: "https://github.com/example",
        items: [
          { label: "First Archive", href: "/first-post/" },
          { label: "External Repo", href: "https://example.com/repo", description: "Open source tool" },
        ],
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

  const leftDisabledWorkspaces = await Promise.all([
    createFixtureWorkspace(`export default {
  title: "Left Sidebar Site",
  sidebar: {
    position: "left",
    sections: [
      { type: "recent-posts", title: "Posts", limit: 3 },
    ],
  },
  theme: "midnight",
}
`),
    createFixtureWorkspace(`export default {
  title: "No Sidebar Site",
  sidebar: false,
  theme: false,
}
`),
  ])

  const [leftWorkspace, disabledWorkspace] = leftDisabledWorkspaces

  let server
  let browser

  try {
    const html = await fs.readFile(
      path.join(rightWorkspace.output, "index.html"),
      "utf8",
    )
    assert.match(html, /data-theme="paper"/)
    assert.match(html, /<style data-saos-theme="custom">/)
    assert.match(html, /--maxWidth-wrapper: 44rem/)
    assert.match(html, /--saos-custom-css-loaded/)

    const disabledHtml = await fs.readFile(
      path.join(disabledWorkspace.output, "index.html"),
      "utf8",
    )
    assert.doesNotMatch(disabledHtml, /data-theme=/)
    assert.doesNotMatch(disabledHtml, /data-saos-theme=/)
    assert.doesNotMatch(disabledHtml, /site-sidebar/)
    assert.doesNotMatch(disabledHtml, /theme-switcher/)

    const leftHtml = await fs.readFile(
      path.join(leftWorkspace.output, "index.html"),
      "utf8",
    )
    assert.match(leftHtml, /global-wrapper--sidebar-left/)
    assert.match(leftHtml, /data-theme="midnight"/)

    server = await serve(rightWorkspace.output)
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

    // Verify section order, titles, limits, and link attributes on desktop.
    const sidebarState = await page.evaluate(() => {
      const aside = document.querySelector(".site-sidebar")
      const main = document.querySelector("main")
      const sections = [...aside.querySelectorAll(".sidebar-section")].map(
        sec => ({
          title: sec.querySelector(".sidebar-title")?.textContent,
          className: sec.className,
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
          more: sec.querySelector(".sidebar-more")?.textContent ?? null,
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
    assert.equal(sidebarState.sections.length, 3)
    assert.deepEqual(
      sidebarState.sections.map(s => s.title),
      ["Bookmarks", "Latest Writing", "Personal Projects"],
    )
    assert.equal(sidebarState.sections[0].linkButtons.length, 1)
    assert.equal(sidebarState.sections[0].linkButtons[0].label, "SAOS Engine")
    assert.equal(sidebarState.sections[0].linkButtons[0].target, "_blank")
    assert.equal(sidebarState.sections[0].linkButtons[0].rel, "noreferrer")
    assert.deepEqual(sidebarState.sections[1].postLinks, [
      "/third-post/",
      "/second-post/",
    ])
    assert.equal(sidebarState.sections[1].more, "All Posts")
    assert.equal(sidebarState.sections[2].linkButtons.length, 2)
    assert.equal(sidebarState.sections[2].linkButtons[0].target, null)
    assert.equal(sidebarState.sections[2].linkButtons[1].target, "_blank")
    assert.equal(sidebarState.sections[2].more, "GitHub Profile")

    // Visit /third-post/ and confirm active post marker in sidebar.
    await page.goto(`${server.origin}/third-post/`, {
      waitUntil: "networkidle",
    })
    const activePostHref = await page.evaluate(() =>
      document
        .querySelector(".sidebar-post-link[aria-current='page']")
        ?.getAttribute("href"),
    )
    assert.equal(activePostHref, "/third-post/")

    // Cycle all 10 built-in themes through ThemeSwitcher and verify distinct backgrounds.
    const backgrounds = new Map()
    for (const theme of builtinThemes) {
      await page.selectOption("#saos-theme-select", theme)
      const visual = await page.evaluate(() => ({
        theme: document.documentElement.getAttribute("data-theme"),
        bg: getComputedStyle(document.body).backgroundColor,
      }))
      assert.equal(visual.theme, theme)
      backgrounds.set(theme, visual.bg)
    }
    assert.ok(new Set(backgrounds.values()).size >= 8)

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

    // Check mobile collapse (< 56rem) places sidebar cleanly below main content.
    await page.setViewportSize({ width: 375, height: 800 })
    const mobileBoxes = await page.evaluate(() => ({
      mainBottom: document.querySelector("main").getBoundingClientRect().bottom,
      asideTop: document.querySelector(".site-sidebar").getBoundingClientRect()
        .top,
    }))
    assert.ok(mobileBoxes.asideTop >= mobileBoxes.mainBottom - 1)

    // Also inspect left sidebar workspace visually in browser.
    const leftServer = await serve(leftWorkspace.output)
    try {
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.goto(`${leftServer.origin}/`, { waitUntil: "networkidle" })
      const leftPositions = await page.evaluate(() => ({
        asideLeft: document
          .querySelector(".site-sidebar")
          .getBoundingClientRect().left,
        mainLeft: document.querySelector("main").getBoundingClientRect().left,
        theme: document.documentElement.getAttribute("data-theme"),
      }))
      assert.ok(leftPositions.asideLeft < leftPositions.mainLeft)
      assert.equal(leftPositions.theme, "midnight")
    } finally {
      await leftServer.close()
    }

    assert.deepEqual(errors, [])
    assert.deepEqual(warnings, [])
  } finally {
    if (browser) await browser.close()
    if (server) await server.close()
    await fs.rm(rightWorkspace.workspace, { recursive: true, force: true })
    await fs.rm(rightWorkspace.output, { recursive: true, force: true })
    await fs.rm(leftWorkspace.workspace, { recursive: true, force: true })
    await fs.rm(leftWorkspace.output, { recursive: true, force: true })
    await fs.rm(disabledWorkspace.workspace, { recursive: true, force: true })
    await fs.rm(disabledWorkspace.output, { recursive: true, force: true })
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
    valid_theme_name_QMARK_: validThemeName,
    sanitize_style_text: sanitizeStyleText,
    theme_tokens_css: themeTokensCss,
  } = themesMod

  assert.deepEqual(themeNames, builtinThemes)
  assert.equal(validThemeName("brutalist"), true)
  assert.equal(validThemeName("unknown"), false)

  // Missing or false sidebar/theme keep those properties absent.
  const plain = mergeSiteConfig({})
  assert.equal("sidebar" in plain, false)
  assert.equal("theme" in plain, false)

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

  // Recent-posts default labels & explicit disabling of moreLabel.
  const withMoreDisabled = mergeSiteConfig({
    sidebar: {
      position: "left",
      sections: [{ type: "recent-posts", moreLabel: false }],
    },
  })
  assert.equal(withMoreDisabled.sidebar.position, "left")
  assert.equal(withMoreDisabled.sidebar.sections[0].limit, 5)
  assert.equal(withMoreDisabled.sidebar.sections[0].moreLabel, "")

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
