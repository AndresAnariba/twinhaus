package com.twinhaus.house

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.UIKitView
import kotlinx.cinterop.BetaInteropApi
import kotlinx.cinterop.ExperimentalForeignApi
import kotlinx.cinterop.ObjCSignatureOverride
import kotlinx.cinterop.readValue
import platform.CoreGraphics.CGRectZero
import platform.Foundation.NSData
import platform.Foundation.NSError
import platform.Foundation.NSURL
import platform.Foundation.NSURLRequest
import platform.Foundation.NSURLResponse
import platform.Foundation.dataWithContentsOfFile
import platform.WebKit.WKURLSchemeHandlerProtocol
import platform.WebKit.WKURLSchemeTaskProtocol
import platform.WebKit.WKWebView
import platform.WebKit.WKWebViewConfiguration
import platform.darwin.NSObject
import twinhauscmp.shared.generated.resources.Res

// NOTE: compiles for both iOS targets (checked on Windows), but has not been linked or run on a Mac yet.

/**
 * The viewer uses `fetch`, which WKWebView refuses on `file://` URLs. This custom scheme
 * serves the files of the bundled `files/house/` folder instead, without any network access.
 */
private const val HOUSE_SCHEME = "twinhaus-house"
private const val VIEWER_FILE = "viewer/index.html"

private val MIME_TYPES = mapOf(
    "html" to "text/html",
    "js" to "text/javascript",
    "json" to "application/json",
    "png" to "image/png",
    "glb" to "model/gltf-binary",
)

@OptIn(ExperimentalForeignApi::class)
@Composable
actual fun HouseViewer(modifier: Modifier, resetSignal: Int, night: Boolean) {
    val webView = remember { createHouseWebView() }
    UIKitView(factory = { webView }, modifier = modifier)
    LaunchedEffect(resetSignal) {
        if (resetSignal > 0) webView.evaluateJavaScript(HOUSE_RESET_SCRIPT, completionHandler = null)
    }
    LaunchedEffect(night) {
        webView.evaluateJavaScript(houseDaylightScript(night), completionHandler = null)
    }
}

@OptIn(ExperimentalForeignApi::class)
private fun createHouseWebView(): WKWebView {
    // Res.getUri returns a file URL inside the app bundle; the house folder is two levels above the viewer page.
    val viewerPath = NSURL.URLWithString(Res.getUri(HOUSE_VIEWER_PATH))?.path ?: ""
    val houseFolder = viewerPath.removeSuffix(VIEWER_FILE)

    val configuration = WKWebViewConfiguration()
    configuration.setURLSchemeHandler(HouseSchemeHandler(houseFolder), forURLScheme = HOUSE_SCHEME)
    val webView = WKWebView(frame = CGRectZero.readValue(), configuration = configuration)
    webView.scrollView.scrollEnabled = false
    webView.scrollView.bounces = false
    val url = NSURL.URLWithString("$HOUSE_SCHEME://local/$VIEWER_FILE?$HOUSE_VIEWER_QUERY")
    if (url != null) webView.loadRequest(NSURLRequest.requestWithURL(url))
    return webView
}

@OptIn(ExperimentalForeignApi::class, BetaInteropApi::class)
private class HouseSchemeHandler(private val houseFolder: String) : NSObject(), WKURLSchemeHandlerProtocol {

    @ObjCSignatureOverride
    override fun webView(webView: WKWebView, startURLSchemeTask: WKURLSchemeTaskProtocol) {
        val url = startURLSchemeTask.request.URL
        val relativePath = url?.path?.removePrefix("/") ?: ""
        val data = if (relativePath.contains("..")) null else NSData.dataWithContentsOfFile(houseFolder + relativePath)
        if (url == null || data == null) {
            startURLSchemeTask.didFailWithError(NSError.errorWithDomain("twinhaus.house", code = 404, userInfo = null))
            return
        }
        val mimeType = MIME_TYPES[relativePath.substringAfterLast('.', "").lowercase()] ?: "application/octet-stream"
        val response = NSURLResponse(
            uRL = url,
            MIMEType = mimeType,
            expectedContentLength = data.length.toLong(),
            textEncodingName = null,
        )
        startURLSchemeTask.didReceiveResponse(response)
        startURLSchemeTask.didReceiveData(data)
        startURLSchemeTask.didFinish()
    }

    @ObjCSignatureOverride
    override fun webView(webView: WKWebView, stopURLSchemeTask: WKURLSchemeTaskProtocol) {
        // Responses are delivered synchronously, so there is nothing to cancel.
    }
}
