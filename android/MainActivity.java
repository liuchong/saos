package app.bio.writer;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final String EDITOR = "http://127.0.0.1:45863/";
    private WebView editor, reader;
    private Button article, browse, connection;
    private LinearLayout nav, root;
    private WebMessagePort editorPalette, readerPalette;
    private String editorColors, readerColors;
    private int active = Color.rgb(0,91,153), quiet = Color.DKGRAY;
    private volatile boolean connected;
    private ValueCallback<Uri[]> photo;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.WHITE);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets pad = insets.getInsets(WindowInsets.Type.systemBars() |
                    WindowInsets.Type.ime() | WindowInsets.Type.displayCutout());
                view.setPadding(pad.left, pad.top, pad.right, pad.bottom);
            }
            return insets;
        });
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        editor = surface(root);
        reader = surface(root);
        nav = new LinearLayout(this);
        nav.setBackgroundColor(Color.rgb(245,247,250));
        root.addView(nav, -1, -2);
        browse = tab(nav, "浏览", v -> show(true));
        tab(nav, "文章", v -> command("library"));
        article = tab(nav, "本文", v -> command("read"));
        tab(nav, "管理", v -> command("manage"));
        connection = tab(nav, "连接发布", v -> {
            if (connected) setConnection(false);
            else new AlertDialog.Builder(this).setTitle("连接本机发布服务")
                .setMessage("请先通过 USB 连接运行 bio 的受信任电脑。本次连接可读取仓库，只有确认提交后才会写入。")
                .setPositiveButton("连接", (dialog, which) -> setConnection(true))
                .setNegativeButton("取消", null).show();
        });
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
        }
        reader.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                palette(view, Blog.URL);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri link = request.getUrl();
                if (!request.isForMainFrame()) return false;
                if (!"https".equals(link.getScheme())) return true;
                if (Objects.equals(link.getHost(), Uri.parse(Blog.URL).getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, link)); }
                catch (ActivityNotFoundException ignored) { }
                return true;
            }
        });
        editor.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                                        FileChooserParams params) {
                if (photo != null) photo.onReceiveValue(null);
                photo = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                try { startActivityForResult(intent, 7); }
                catch (ActivityNotFoundException err) { photo.onReceiveValue(null); photo = null; }
                return true;
            }
        });
        editor.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                palette(view, EDITOR);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri link = request.getUrl();
                if (request.isForMainFrame() && "https".equals(link.getScheme()) &&
                        "github.com".equals(link.getHost())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, link)); }
                    catch (ActivityNotFoundException ignored) { }
                }
                if (request.isForMainFrame() && "https".equals(link.getScheme()) &&
                    Objects.equals(link.getAuthority(), Uri.parse(Blog.URL).getAuthority())) {
                    reader.loadUrl(link.toString());
                    show(true);
                }
                return !"about".equals(link.getScheme());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (connected && "POST".equals(request.getMethod()) && url.startsWith(EDITOR + "api/")) return null;
                if (!request.isForMainFrame() && "GET".equals(request.getMethod()) &&
                    url.startsWith("https://api.github.com/repos/")) return null;
                try {
                    String name, type;
                    if (url.equals(EDITOR) || url.equals(EDITOR + "?connected")) {
                        name = "index.html"; type = "text/html";
                    } else if (url.equals(EDITOR + "client.js")) {
                        name = "client.js"; type = "text/javascript";
                    } else if (url.equals(EDITOR + "studio.css")) {
                        name = "studio.css"; type = "text/css";
                    } else if (url.equals(EDITOR + "icon.svg")) {
                        name = "icon.svg"; type = "image/svg+xml";
                    } else throw new FileNotFoundException();
                    return new WebResourceResponse(type, "UTF-8", 200, "OK", Collections.singletonMap(
                        "Content-Security-Policy", "default-src 'self'; connect-src 'self' https://api.github.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"),
                        getAssets().open(name));
                } catch (IOException ignored) {
                    return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null, null);
                }
            }
        });
        show(false);
        setConnection(false);
    }

    private WebView surface(LinearLayout root) {
        WebView view = new WebView(this);
        root.addView(view, new LinearLayout.LayoutParams(-1, 0, 1));
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        return view;
    }

    private Button tab(LinearLayout nav, String label, View.OnClickListener handler) {
        Button action = new Button(this);
        action.setText(label);
        action.setTextSize(13);
        action.setPadding(0, 0, 0, 0);
        action.setSingleLine(true);
        action.setOnClickListener(handler);
        action.setBackgroundColor(Color.TRANSPARENT);
        nav.addView(action, new LinearLayout.LayoutParams(0, -2, 1));
        return action;
    }

    private void setConnection(boolean enabled) {
        connected = enabled;
        connection.setText(enabled ? "断开发布" : "连接发布");
        editor.loadUrl(EDITOR + (enabled ? "?connected" : ""));
        show(false);
    }

    private void command(String name) {
        show(false);
        editor.postWebMessage(new WebMessage(name), Uri.parse(EDITOR));
    }

    private void palette(WebView view, String origin) {
        boolean publicPage = view == reader;
        WebMessagePort previous = publicPage ? readerPalette : editorPalette;
        if (previous != null) previous.close();
        WebMessagePort[] ports = view.createWebMessageChannel();
        if (publicPage) readerPalette = ports[0];
        else editorPalette = ports[0];
        ports[0].setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
            @Override public void onMessage(WebMessagePort port, WebMessage message) {
                String data = message.getData();
                if (data == null || !data.matches("[a-z]{1,24}(,#[0-9a-fA-F]{6}){3}")) return;
                if (publicPage) {
                    if (port != readerPalette) return;
                    readerColors = data;
                    editor.postWebMessage(new WebMessage("theme:" + data.split(",")[0]), Uri.parse(EDITOR));
                } else {
                    if (port != editorPalette) return;
                    editorColors = data;
                }
                if (view.getVisibility() == View.VISIBLE) applyPalette(data);
            }
        });
        view.postWebMessage(new WebMessage("bio-palette", new WebMessagePort[]{ports[1]}), Uri.parse(origin));
    }

    private void applyPalette(String data) {
        if (data != null) {
            String[] parts = data.split(",");
            int background = Color.parseColor(parts[1]);
            active = Color.parseColor(parts[2]);
            quiet = Color.parseColor(parts[3]);
            nav.setBackgroundColor(background);
            root.setBackgroundColor(background);
            getWindow().getDecorView().setSystemUiVisibility(Color.luminance(background) > 0.45 ?
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
        }
        for (int i = 0; i < nav.getChildCount(); i++) ((Button)nav.getChildAt(i)).setTextColor(quiet);
        (reader.getVisibility() == View.VISIBLE ? browse : article).setTextColor(active);
    }

    private void show(boolean reading) {
        if (reading) editor.postWebMessage(new WebMessage("read"), Uri.parse(EDITOR));
        editor.setVisibility(reading ? View.GONE : View.VISIBLE);
        reader.setVisibility(reading ? View.VISIBLE : View.GONE);
        applyPalette(reading ? readerColors : editorColors);
        if (reading && reader.getUrl() == null) reader.loadUrl(Blog.URL);
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == 7 && photo != null) {
            Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
            photo.onReceiveValue(uri != null && "content".equals(uri.getScheme()) ? new Uri[]{uri} : null);
            photo = null;
        }
    }

    private void navigateBack() {
        if (reader.getVisibility() == View.VISIBLE) {
            if (reader.canGoBack()) reader.goBack();
            else show(false);
            return;
        }
        // Only the packaged editor can consume Back. Never expose this port to the public reader.
        WebMessagePort[] reply = editor.createWebMessageChannel();
        reply[0].setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
            @Override public void onMessage(WebMessagePort port, WebMessage message) {
                port.close();
                if ("root".equals(message.getData()) && !isDestroyed() &&
                        editor.getVisibility() == View.VISIBLE) moveTaskToBack(true);
            }
        });
        editor.postWebMessage(new WebMessage("back", new WebMessagePort[]{reply[1]}), Uri.parse(EDITOR));
    }

    @Override public void onBackPressed() {
        navigateBack();
    }

    @Override protected void onDestroy() {
        if (editorPalette != null) editorPalette.close();
        if (readerPalette != null) readerPalette.close();
        editor.destroy();
        reader.destroy();
        super.onDestroy();
    }
}
