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
    private Button write, browse, connection;
    private volatile boolean connected;
    private ValueCallback<Uri[]> photo;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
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
        LinearLayout nav = new LinearLayout(this);
        nav.setBackgroundColor(Color.rgb(245,247,250));
        root.addView(nav, -1, -2);
        write = tab(nav, "写作", v -> show(false));
        browse = tab(nav, "浏览", v -> show(true));
        connection = tab(nav, "连接发布", v -> {
            if (connected) setConnection(false);
            else new AlertDialog.Builder(this).setTitle("连接本机发布服务")
                .setMessage("请先通过 USB 连接运行 bio 的受信任电脑。本次连接可读取仓库，只有确认提交后才会写入。")
                .setPositiveButton("连接", (dialog, which) -> setConnection(true))
                .setNegativeButton("取消", null).show();
        });
        setContentView(root);
        reader.setWebViewClient(new WebViewClient() {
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
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri link = request.getUrl();
                if (request.isForMainFrame() && "https".equals(link.getScheme()) &&
                        "github.com".equals(link.getHost())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, link)); }
                    catch (ActivityNotFoundException ignored) { }
                }
                return !"about".equals(link.getScheme());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (connected && "POST".equals(request.getMethod()) && url.startsWith(EDITOR + "api/")) return null;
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
                        "Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"),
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

    private void show(boolean reading) {
        editor.setVisibility(reading ? View.GONE : View.VISIBLE);
        reader.setVisibility(reading ? View.VISIBLE : View.GONE);
        write.setTextColor(reading ? Color.DKGRAY : Color.rgb(0, 96, 188));
        browse.setTextColor(reading ? Color.rgb(0, 96, 188) : Color.DKGRAY);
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

    @Override public void onBackPressed() {
        if (reader.getVisibility() != View.VISIBLE) super.onBackPressed();
        else if (reader.canGoBack()) reader.goBack();
        else show(false);
    }

    @Override protected void onDestroy() {
        editor.destroy();
        reader.destroy();
        super.onDestroy();
    }
}
