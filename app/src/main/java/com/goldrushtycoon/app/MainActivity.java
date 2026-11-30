package com.goldrushtycoon.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private static final int REQUEST_EXPORT_SAVE = 4107;
    private static final int BACKGROUND = Color.rgb(13, 18, 25);
    private static final String APP_ASSET_HOST = "appassets.androidplatform.net";

    private WebView webView;
    private WebViewAssetLoader assetLoader;
    private String pendingSaveJson;
    private String pendingAuthCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        window.setStatusBarColor(BACKGROUND);
        window.setNavigationBarColor(BACKGROUND);
        window.getDecorView().setSystemUiVisibility(0);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.setStatusBarContrastEnforced(false);
            window.setNavigationBarContrastEnforced(false);
        }

        if (getIntent() != null && getIntent().getData() != null) {
            pendingAuthCallback = getIntent().getData().toString();
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BACKGROUND);

        assetLoader = new WebViewAssetLoader.Builder()
                .setDomain(APP_ASSET_HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        webView.setBackgroundColor(BACKGROUND);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setLoadsImagesAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setDefaultTextEncodingName("UTF-8");
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setGeolocationEnabled(false);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(true);
        }

        webView.addJavascriptInterface(new AndroidBridge(), "AndroidApp");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equalsIgnoreCase(uri.getScheme()) && APP_ASSET_HOST.equalsIgnoreCase(uri.getHost())) {
                    return false;
                }
                openExternalUri(uri);
                return true;
            }

            @SuppressWarnings("deprecation")
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                Uri uri = Uri.parse(url);
                if ("https".equalsIgnoreCase(uri.getScheme()) && APP_ASSET_HOST.equalsIgnoreCase(uri.getHost())) {
                    return false;
                }
                openExternalUri(uri);
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                deliverPendingAuthCallback();
            }
        });

        root.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        setContentView(root);
        applySystemInsets(root);

        webView.loadUrl("https://" + APP_ASSET_HOST + "/assets/www/index.html");
    }

    private void applySystemInsets(FrameLayout root) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            Window window = getWindow();
            window.setDecorFitsSystemWindows(false);
            window.setStatusBarColor(Color.TRANSPARENT);
            window.setNavigationBarColor(Color.TRANSPARENT);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets safe = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                );
                if (webView != null) {
                    webView.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                }
                return WindowInsets.CONSUMED;
            });
            root.requestApplyInsets();
        }
    }

    private void openExternalUri(Uri uri) {
        if (uri == null) return;
        String scheme = uri.getScheme();
        if (!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme)) return;
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            startActivity(intent);
        } catch (Exception exception) {
            Toast.makeText(this, "Kein Browser für diesen Link verfügbar.", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        Uri uri = intent != null ? intent.getData() : null;
        if (uri != null && "goldrushtycoon".equalsIgnoreCase(uri.getScheme())
                && "auth-callback".equalsIgnoreCase(uri.getHost())) {
            pendingAuthCallback = uri.toString();
            deliverPendingAuthCallback();
        }
    }

    private void deliverPendingAuthCallback() {
        if (webView == null || pendingAuthCallback == null || webView.getProgress() < 100) return;
        final String callback = pendingAuthCallback;
        pendingAuthCallback = null;
        String js = "window.handleNativeAuthCallback && window.handleNativeAuthCallback(" + JSONObject.quote(callback) + ");";
        webView.evaluateJavascript(js, null);
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            webView.evaluateJavascript("(function(){if(window.persistGameNow){window.persistGameNow();}})();", null);
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQUEST_EXPORT_SAVE) return;
        if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingSaveJson != null) {
            Uri destination = data.getData();
            try (OutputStream output = getContentResolver().openOutputStream(destination, "w")) {
                if (output == null) throw new IllegalStateException("Could not open the selected file.");
                output.write(pendingSaveJson.getBytes(StandardCharsets.UTF_8));
                output.flush();
                Toast.makeText(this, "Spielstand exportiert.", Toast.LENGTH_LONG).show();
            } catch (Exception exception) {
                Toast.makeText(this, "Spielstand konnte nicht exportiert werden.", Toast.LENGTH_LONG).show();
            }
        }
        pendingSaveJson = null;
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.evaluateJavascript("(function(){if(window.persistGameNow){window.persistGameNow();}})();", null);
            webView.stopLoading();
            webView.removeJavascriptInterface("AndroidApp");
            webView.setWebChromeClient(null);
            webView.setWebViewClient(null);
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private final class AndroidBridge {
        @JavascriptInterface
        public void vibrate(int durationMs) {
            int duration = Math.max(8, Math.min(60, durationMs));
            runOnUiThread(() -> {
                try {
                    Vibrator vibrator = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                    if (vibrator == null || !vibrator.hasVibrator()) return;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        vibrator.vibrate(VibrationEffect.createOneShot(duration, VibrationEffect.DEFAULT_AMPLITUDE));
                    } else {
                        vibrator.vibrate(duration);
                    }
                } catch (Exception ignored) {
                    // Haptics are optional.
                }
            });
        }

        @JavascriptInterface
        public void exportSave(String json) {
            if (json == null || json.length() > 2_000_000) return;
            runOnUiThread(() -> {
                pendingSaveJson = json;
                Intent createDocument = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                createDocument.addCategory(Intent.CATEGORY_OPENABLE);
                createDocument.setType("application/json");
                createDocument.putExtra(Intent.EXTRA_TITLE, "gold-rush-tycoon-save.json");
                try {
                    startActivityForResult(createDocument, REQUEST_EXPORT_SAVE);
                } catch (Exception exception) {
                    pendingSaveJson = null;
                    Toast.makeText(MainActivity.this, "Keine Datei-App zum Exportieren verfügbar.", Toast.LENGTH_LONG).show();
                }
            });
        }

        @JavascriptInterface
        public void openExternal(String value) {
            if (value == null || value.length() > 4096) return;
            runOnUiThread(() -> openExternalUri(Uri.parse(value)));
        }
    }
}
