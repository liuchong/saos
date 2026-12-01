import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const cacheDirectories = () => {
  if (process.env.PLAYWRIGHT_BROWSERS_PATH) {
    return [process.env.PLAYWRIGHT_BROWSERS_PATH]
  }

  if (process.platform === "darwin") {
    return [path.join(os.homedir(), "Library", "Caches", "ms-playwright")]
  }

  if (process.platform === "win32") {
    return [
      path.join(
        process.env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local"),
        "ms-playwright",
      ),
    ]
  }

  return [path.join(os.homedir(), ".cache", "ms-playwright")]
}

const shellCandidates = directory => {
  if (process.platform === "darwin") {
    return process.arch === "arm64"
      ? [
          path.join(
            directory,
            "chrome-headless-shell-mac-arm64",
            "chrome-headless-shell",
          ),
        ]
      : [
          path.join(
            directory,
            "chrome-headless-shell-mac-x64",
            "chrome-headless-shell",
          ),
        ]
  }

  if (process.platform === "win32") {
    return [
      path.join(
        directory,
        "chrome-headless-shell-win64",
        "chrome-headless-shell.exe",
      ),
    ]
  }

  return [
    path.join(
      directory,
      "chrome-headless-shell-linux64",
      "chrome-headless-shell",
    ),
    path.join(directory, "chrome-linux", "headless_shell"),
  ]
}

const findNewestCachedShell = () => {
  const candidates = []

  for (const root of cacheDirectories()) {
    if (!fs.existsSync(root)) {
      continue
    }

    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) {
        continue
      }

      const match = /^chromium_headless_shell-(\d+)$/.exec(entry.name)

      if (!match) {
        continue
      }

      const revision = Number(match[1])
      const directory = path.join(root, entry.name)

      for (const executable of shellCandidates(directory)) {
        if (fs.existsSync(executable)) {
          candidates.push({ executable, revision })
          break
        }
      }
    }
  }

  candidates.sort((left, right) => right.revision - left.revision)

  return candidates[0]?.executable ?? null
}

export const launchChromium = async () => {
  const { chromium } = await import("playwright-core")
  const explicit = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH

  if (explicit && fs.existsSync(explicit)) {
    return chromium.launch({ executablePath: explicit })
  }

  const newest = findNewestCachedShell()

  if (newest) {
    try {
      return await chromium.launch({ executablePath: newest })
    } catch (error) {
      const fallback = chromium.executablePath()

      if (fallback && fallback !== newest && fs.existsSync(fallback)) {
        return chromium.launch()
      }

      throw error
    }
  }

  return chromium.launch()
}
