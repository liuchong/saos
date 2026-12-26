# bio

Run `npm ci` and `npm run studio` in the engine checkout. Open
[bio](http://127.0.0.1:4317) in a browser. The server binds only to loopback.
No account, plugin or GitHub connection is needed to write and preview locally.

## Read the published blog

Set `BIO_SITE_URL` to the public blog's HTTPS address on a different origin.
Include the site path if necessary. Credentials, query strings and fragments
are rejected. Choose **浏览** to read the deployed site, then **写作** to
return to the same draft. If embedding is blocked, choose **在浏览器打开**.
Without this setting the reader is hidden. Installing bio on the home screen
does not host the publishing server. Publication requires that connection.

## Optional Pages writing link

In **站点设置**, enter the HTTPS authoring site and enable **在公开首页显示「写作」入口**.
The next build displays **写作** on the home page. You can also put the following
settings in the content repository's `bio.settings.json`.

```json
{
  "writingEnabled": true,
  "writingUrl": "https://write.example.org/"
}
```

Leave the switch off to hide the link. This does not grant or revoke access.
The URL is public. Never include credentials. GitHub Pages hosts the public
blog. The authoring service needs a separate HTTPS origin and the GitHub App
configuration below. Keep its address bookmarked even if the link is hidden.

## Write and preview

Use **富文本** for visual editing or **Markdown** for source. Both modes
edit one draft. Select text to add bold, italics, code or an HTTP(S) link.
Headings, lists, undo and redo are also available. Pasted text uses plain
text. New attachments appear inline. External images appear as placeholders.
**预览** renders the Markdown independently of the active editing mode.

Switching modes alone keeps the original source intact. A visual edit
serializes Markdown and can normalize whitespace, list markers and escaping.
For tables, tasks, HTML, MDX and extensions outside the visual editor's
supported subset, use source mode. The original Markdown stays editable.

Create a draft with **新建**. The title, article path, date, description,
Markdown and pending images are saved in IndexedDB in this browser. Use
**文章设置** to choose a path such as `content/blog/welcome/index.md`. The
export button saves Markdown. Images remain in the draft until published.
On narrow screens open **文章** to reach drafts, and **预览** to switch views.
The installable app caches the editor shell. Writing can continue offline after
first load. Markdown preview works locally. Publishing and sync require the server.

Previews use the blog Markdown renderer inside a script-disabled sandbox.
They do not run repository configuration, MDX components or remote resources.
MDX opens as source. Check custom components with a trusted site build.
Existing front matter fields are retained as data, not as YAML formatting.
Hiding an existing article only excludes its body from generated pages. Files,
history and attachments in a public repository remain public.

## Connect your site

1. Use a content repository configured with the [Pages workflow](../README.md#use-it).
   bio edits standard `content/blog` Markdown and MDX paths. Set
   `BIO_REPOSITORY` to the repository slug, e.g. `octo/writing`. The defaults are
   `BIO_BRANCH=site`, `BIO_WORKFLOW=publish.yml` and `BIO_PORT=4317`.
2. On a trusted single-user computer only, supply `BIO_TOKEN` through your secret
   manager to the bio process. Grant repository contents read/write and Actions
   read on the content repository. Never put credentials in the content repository,
   browser storage, screenshots, logs or the public build environment.
3. For a phone or tablet host the server behind an HTTPS proxy on a dedicated
   origin. Preserve the incoming Host and Origin. Set `BIO_ORIGIN` to the external
   HTTPS origin without a trailing slash. Register a GitHub App with callback
   `/callback` on that origin, install it for the selected repositories and set
   `BIO_CLIENT_ID`, `BIO_CLIENT_SECRET` and `BIO_AUTHOR` (the exact allowed login).
   With an external origin bio ignores the local token. The login cookie holds
   a random session ID. Server-side sessions expire after eight hours or a restart.
   Sign in again if the upstream credential expires. Logout leaves local drafts
   on this device. Use a private browser profile and protect the device.
4. Optionally set `BIO_DRAFTS` to a separate initialized private repository that
   only the author can access. Grant the same app contents access to it. Download
   before switching devices. Sync shares one current draft at
   `studio/draft.json` with history. Downloading makes a new local copy. A newer
   remote head blocks overwrites. Never expose this repository as a site.
   Keep the complete sync payload below 12 MB including encoded attachments.

Use **发布** to review the repository, branch, paths and text. Confirmation
writes the article and new images together using the observed branch head.
A conflict leaves the draft intact. Refresh, open the current repository copy
and reconcile edits before publishing. The history button loads an earlier
article into a separate local draft. Publishing it creates a new commit.
bio follows a push workflow for that SHA and reports the site live only if
the workflow and its job named `deploy` succeed. Use the run link for logs and
retries. Branch protection remains in effect. bio does not create PRs.

**站点设置** commits a small `bio.settings.json` file in the content root.
Nonempty title, description, author name, summary and built-in theme override
those fields for the build. Blank fields inherit the site's normal configuration.
Custom configuration code stays in the repository. No plugin is required.

Run `npm run test:integration` on a machine with a local Playwright Chromium
installation and an available loopback port 4317. The suite uses synthetic GitHub
responses and never needs real account credentials.
