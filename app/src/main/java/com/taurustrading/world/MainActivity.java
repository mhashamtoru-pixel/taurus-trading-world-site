package com.taurustrading.world;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import com.google.android.gms.tasks.OnSuccessListener;
import com.google.firebase.messaging.FirebaseMessaging;

import org.json.JSONObject;

/** Shows the Taurus site. The address is fixed at build time; a build without one asks for it. */
public class MainActivity extends Activity {
    private static final int PICK_FILE = 1;
    private WebView web;
    private LinearLayout panel;
    private String site;
    private ValueCallback<Uri[]> fileResult;
    private boolean failed;
    private long lastBack;
    private String pushCode = "";

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0A1626);
        root.addView(web);
        panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setBackgroundColor(0xFFFFFFFF);
        int pad = Math.round(28 * getResources().getDisplayMetrics().density);
        panel.setPadding(pad, pad, pad, pad);
        panel.setVisibility(View.GONE);
        root.addView(panel);
        setContentView(root);
        setUpWeb();
        String fixed = getString(R.string.site_url).trim();
        site = fixed.isEmpty() ? getPreferences(MODE_PRIVATE).getString("site", "") : fixed;
        if (site.isEmpty()) askAddress(); else open();
        setUpPush(state == null);
    }

    /** Asks once for permission to notify, and hands this phone's code to the site. */
    private void setUpPush(boolean first) {
        PushService.channel(this);
        if (first && Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2);
        try {
            FirebaseMessaging.getInstance().getToken().addOnSuccessListener(this, new OnSuccessListener<String>() {
                @Override public void onSuccess(String code) { pushCode = code; tellSite(); }
            });
        } catch (RuntimeException e) {
            // A phone without Google services still works, only without notifications.
        }
    }

    private void tellSite() {
        String at = web.getUrl();
        if (pushCode.isEmpty() || at == null || !isOurs(Uri.parse(at))) return;
        web.evaluateJavascript("window.taurusPush&&window.taurusPush(" + JSONObject.quote(pushCode) + ")", null);
    }

    /** The page named by a tapped notification, or an empty text. */
    private static String pageOf(Intent intent) {
        String page = intent == null ? null : intent.getStringExtra("page");
        return page != null && page.matches("[a-z-]{1,30}") ? page : "";
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String page = pageOf(intent), at = web.getUrl();
        if (page.isEmpty() || site.isEmpty()) return;
        if (!failed && at != null && isOurs(Uri.parse(at))) web.evaluateJavascript("location.hash='';location.hash='" + page + "'", null);
        else web.loadUrl(site + "#" + page);
    }

    private void setUpWeb() {
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false);
        s.setUserAgentString(s.getUserAgentString() + " TaurusApp/2");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                // Embedded chart frames load normally; only page-level links to other sites leave the app.
                // The app file itself is downloaded by the browser.
                if (!request.isForMainFrame() || isOurs(uri) && !String.valueOf(uri.getPath()).endsWith(".apk")) return false;
                openOutside(uri);
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    failed = true;
                    showOffline();
                }
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (!failed) panel.setVisibility(View.GONE);
                CookieManager.getInstance().flush();
                tellSite();
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileResult != null) fileResult.onReceiveValue(null);
                fileResult = callback;
                Intent pick = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(pick, PICK_FILE);
                    return true;
                } catch (ActivityNotFoundException e) {
                    fileResult = null;
                    return false;
                }
            }
        });
    }

    private boolean isOurs(Uri uri) {
        Uri home = Uri.parse(site);
        return "https".equals(uri.getScheme()) && home.getHost() != null && home.getHost().equalsIgnoreCase(uri.getHost());
    }

    private void openOutside(Uri uri) {
        String scheme = uri.getScheme();
        if (!"https".equals(scheme) && !"http".equals(scheme) && !"mailto".equals(scheme) && !"tel".equals(scheme)) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No app can open this link", Toast.LENGTH_SHORT).show();
        }
    }

    private void open() {
        failed = false;
        String page = pageOf(getIntent());
        web.loadUrl(page.isEmpty() ? site : site + "#" + page);
    }

    private TextView line(String text, int size) {
        TextView t = new TextView(this);
        t.setText(text);
        t.setTextSize(size);
        t.setTextColor(0xFF142238);
        t.setPadding(0, 0, 0, 24);
        return t;
    }

    private void showOffline() {
        panel.removeAllViews();
        panel.addView(line("Cannot reach Taurus", 22));
        panel.addView(line("Check your internet connection, then try again.", 16));
        Button retry = new Button(this);
        retry.setText("Try again");
        retry.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { open(); }
        });
        panel.addView(retry);
        if (getString(R.string.site_url).trim().isEmpty()) {
            Button change = new Button(this);
            change.setText("Change address");
            change.setOnClickListener(new View.OnClickListener() {
                @Override public void onClick(View v) { askAddress(); }
            });
            panel.addView(change);
        }
        panel.setVisibility(View.VISIBLE);
    }

    private void askAddress() {
        panel.removeAllViews();
        panel.addView(line("Connect to your Taurus website", 22));
        panel.addView(line("This is a test build. Enter the https address of your website.", 16));
        final EditText box = new EditText(this);
        box.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        box.setHint("https://");
        box.setText(site);
        panel.addView(box);
        Button go = new Button(this);
        go.setText("Connect");
        go.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                String typed = box.getText().toString().trim();
                if (!typed.contains("://")) typed = "https://" + typed;
                Uri uri = Uri.parse(typed);
                if (!"https".equals(uri.getScheme()) || uri.getHost() == null || uri.getHost().isEmpty()) {
                    box.setError("Enter a full https:// address");
                    return;
                }
                site = typed;
                getPreferences(MODE_PRIVATE).edit().putString("site", typed).apply();
                open();
            }
        });
        panel.addView(go);
        panel.setVisibility(View.VISIBLE);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == PICK_FILE && fileResult != null) {
            Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
            fileResult.onReceiveValue(uri != null && "content".equals(uri.getScheme()) ? new Uri[]{uri} : null);
            fileResult = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (panel.getVisibility() != View.VISIBLE && web.canGoBack()) {
            web.goBack();
        } else if (System.currentTimeMillis() - lastBack < 2000) {
            super.onBackPressed();
        } else {
            lastBack = System.currentTimeMillis();
            Toast.makeText(this, "Press back again to close", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
