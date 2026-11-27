package com.twinhaus.house

import android.annotation.SuppressLint
import android.content.Context
import android.util.Log
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalInspectionMode
import androidx.compose.ui.viewinterop.AndroidView
import androidx.webkit.WebViewAssetLoader
import twinhauscmp.shared.generated.resources.Res

/** Compose resources are packaged as Android assets; `Res.getUri` returns them with this prefix. */
private const val ASSET_URI_PREFIX = "file:///android_asset/"

/**
 * The viewer uses `fetch`, which does not work on `file://` URLs. WebViewAssetLoader serves
 * the app's assets under this https origin without any network access.
 */
private const val ASSET_ORIGIN = "https://appassets.androidplatform.net/assets/"

private const val LOG_TAG = "TwinhausViewer"
private const val STATUS_DELAY_MS = 6000L
private const val STATUS_SCRIPT =
    "(function(){var c=document.getElementById('twinhaus-canvas');" +
        "return JSON.stringify({ready:!!(window.twinhaus&&window.twinhaus.ready),canvas:[c.clientWidth,c.clientHeight,c.width,c.height]," +
        "window:[window.innerWidth,window.innerHeight,window.devicePixelRatio]," +
        "webgl:!!(c.getContext('webgl2')||c.getContext('webgl')),state:window.twinhaus&&window.twinhaus.getState&&window.twinhaus.getState()});})()"

@Composable
actual fun HouseViewer(modifier: Modifier, resetSignal: Int, night: Boolean) {
    if (LocalInspectionMode.current) { // IDE previews cannot host a WebView
        Box(modifier.background(Color(HOUSE_BACKGROUND_ARGB)))
        return
    }
    var webView by remember { mutableStateOf<WebView?>(null) }
    val currentNight by rememberUpdatedState(night)
    AndroidView(
        modifier = modifier,
        factory = { context -> createHouseWebView(context) { currentNight }.also { webView = it } },
        onRelease = { view ->
            webView = null
            view.destroy()
        },
    )
    LaunchedEffect(resetSignal) {
        if (resetSignal > 0) webView?.evaluateJavascript(HOUSE_RESET_SCRIPT, null)
    }
    LaunchedEffect(night, webView) {
        webView?.evaluateJavascript(houseDaylightScript(night), null)
    }
}

@SuppressLint("SetJavaScriptEnabled") // the page is the app's own bundled viewer, loaded from assets only
private fun createHouseWebView(context: Context, isNight: () -> Boolean): WebView {
    val assetLoader = WebViewAssetLoader.Builder()
        .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
        .build()
    val assetPath = Res.getUri(HOUSE_VIEWER_PATH).removePrefix(ASSET_URI_PREFIX)

    return WebView(context).apply {
        // Required inside Compose: with the default wrap-content parameters a WebView lays the
        // page out with zero height, and everything sized in percent of the page disappears.
        layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        setBackgroundColor(HOUSE_BACKGROUND_ARGB.toInt())
        isVerticalScrollBarEnabled = false
        isHorizontalScrollBarEnabled = false
        overScrollMode = WebView.OVER_SCROLL_NEVER
        settings.javaScriptEnabled = true
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                assetLoader.shouldInterceptRequest(request.url)

            override fun onPageFinished(view: WebView, url: String) {
                // The page starts by day. If night was chosen while it loaded, apply it now.
                if (isNight()) view.evaluateJavascript(houseDaylightScript(true), null)
                // One line in logcat that tells whether the viewer came up.
                view.postDelayed({ view.evaluateJavascript(STATUS_SCRIPT) { status -> Log.d(LOG_TAG, "viewer status $status") } }, STATUS_DELAY_MS)
            }

            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                Log.w(LOG_TAG, "load error ${error.errorCode} ${error.description}: ${request.url.path}")
            }

            override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, errorResponse: WebResourceResponse) {
                Log.w(LOG_TAG, "http ${errorResponse.statusCode}: ${request.url.path}")
            }
        }
        // The viewer reports problems on the JavaScript console; pass them on to logcat.
        webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(message: ConsoleMessage): Boolean {
                Log.d(LOG_TAG, "${message.messageLevel()}: ${message.message()} (${message.sourceId().substringAfterLast('/')}:${message.lineNumber()})")
                return true
            }
        }
        val url = "$ASSET_ORIGIN$assetPath?$HOUSE_VIEWER_QUERY"
        Log.d(LOG_TAG, "loading $url")
        loadUrl(url)
    }
}
