# Optional build plugins

A site with no `bio.plugins.json` has no plugin pages. To enable a plugin, add
a JSON array at the content repository root. Remove the entry to disable it.
The builder reads the manifest during a site build. The workbench and the blog
do not depend on any data provider.

## Public project report

The bundled `stats` plugin reads a public JSON file at build time. Put the input
outside both the article and static directories. The manifest can be as small
as the following example.

```json
[{ "module": "stats", "options": { "source": "reports/public.json" } }]
```

The file below is a complete fictional report. Generate a replacement elsewhere
or prepare one by hand.

```json
{
  "account": "octo",
  "year": 2025,
  "partial": false,
  "repositories": [
    {
      "name": "demo/forest",
      "visibility": "public",
      "stars": 820,
      "forks": 3,
      "language": "Rust",
      "commits": 11,
      "mergedPrs": 1,
      "reviewedPrs": 0,
      "issues": 0,
      "activeMonths": 1,
      "evidence": [{ "kind": "mergedPR", "number": 284, "date": "2025-09-14" }]
    }
  ]
}
```

Build as usual. The homepage links to `/contributions/` under the configured
base path. Change the optional `slug` to select another route. Pick a measure
to reorder projects and change the horizontal axis. The vertical scale is
logarithmic in stars. Select a point to locate its project, expand the row
to see evidence, or follow the related articles. An article that links to
a project URL such as `https://github.com/demo/forest/pull/284` is included
automatically. Evidence kinds are `mergedPR`, `review` and `issue`.
An incomplete report shows a warning. Unrecognized fields and nonpublic rows
fail the build. No token, API call, remote checkout or private data is required.
The profile home page also shows the three public projects with the most
merged pull requests, including stars and commit counts.

## Supply your own page

Install a trusted ECMAScript module in the content repository, for example
`plugins/about.mjs`. Use a relative filename such as `./plugins/about.mjs` for
`module`. A bare name resolves a bundled module. Both export the same
`page(context, options)` function. It may return a promise.

- `context.basePath` is the normalized site URL prefix.
- `context.posts` contains a copy of published articles.
- `context.readJson(relativePath)` reads a workspace file. Absolute paths and
  symlinks escaping the workspace are rejected.
- `options` is the plugin's configuration object.
- Return `{ slug, title, html }`. Supply a complete HTML document and a single
  lowercase slug beginning with a letter, containing letters, digits or hyphens.
  Duplicate pages and output file collisions fail the build.
- Optional `highlights` is an array of nonempty text lines for the profile home
  page below the plugin link. They are rendered as text.

See [the standalone example](../engine/integration_test/example.eli) for a
page written in Eliscript. The integration suite loads its compiled module as a
site plugin alongside the official one. Build plugins run as trusted code with
the builder's permissions. Review them and their dependencies before enabling
them. The path helper is not a sandbox. Do not give a site build private tokens.
