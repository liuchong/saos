# bio for Android

The Android app has a native activity, navigation bar, system photo picker and
a separate WebView for the public blog. It bundles the Eliscript editor and
Markdown renderer. The browser app can be installed separately. Drafts stay in
the storage of the app that created them. Removing the app removes those drafts.

## Build and install a development APK

Use Android SDK platform 36, build-tools 36.0.0, a JDK with Java 17 support,
zip, and the Android debug keystore. Set `ANDROID_HOME`, `ANDROID_DEBUG_KEYSTORE`
(the path to that keystore) and `BIO_SITE_URL` (the public blog HTTPS URL).
Run from the checkout.

```sh
npm ci
npm run android
adb -d install -r dist/android/bio.apk
```

The Java activity uses the system WebView without exposing native objects. The app
is debuggable and intended for the author's trusted device. Do not distribute
the debug APK. **本文** returns to the current article in read-only mode.
**浏览** loads the public site. Android Back dismisses the current overlay or
returns to reading before leaving the app. Only **编辑** and **新建文章** start editing.
**文章** opens the library and **管理** opens settings. A message port carries
the current preset and three colors for the navigation bar. Local appearance
works offline. Repository and Pages changes require a connection.
Use the browser app for Markdown downloads.

## Optional public library

Set `BIO_PUBLIC_REPOSITORY` to a public GitHub repository such as
`octo/writing` before building. `BIO_BRANCH` defaults to `site`. The build
reads a public directory snapshot from GitHub and packages paths and file
versions only. The phone can then download one article or sync the full
library without a computer using anonymous GitHub requests. These requests
are subject to GitHub rate limits. Publishing and private repositories
still require the publishing service. Without this option the APK starts
with local drafts only.

## Publish over USB

Start [bio](studio.md) on your trusted computer with `BIO_PORT=45863`, the
target repository, branch and a server-side credential. Do not put a token
into the APK. Connect a single trusted phone with USB debugging enabled.

```sh
adb -d reverse tcp:45863 tcp:45863
```

Choose **连接发布** when the tunnel is active. This reloads the saved draft.
Check the repository and file path before confirming a post. While connected,
other apps on this phone can reach the same local publishing server. Use
**断开发布**, remove the tunnel and stop the server when finished.

```sh
adb -d reverse --remove tcp:45863
```

To verify, launch with no server running, write a draft, preview it, reopen
the app, and confirm that the draft survives a trip to **浏览**. Then connect
and inspect the submission dialog. A real publication writes to the configured
branch. Verify the workflow for the resulting commit and the public article.
