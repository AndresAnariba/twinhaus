package com.twinhaus.house

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

/**
 * The 3D dollhouse: the three.js viewer from the artifacts, shown in a platform WebView.
 *
 * The files live in `composeResources/files/house/` (git-ignored, copied there with
 * `python 3d-house-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              renderer/tools/copy_to_app.py`). The bridge between this app and the
 * viewer is documented in `files/house/viewer/BRIDGE.md`.
 *
 * @param resetSignal increase this number to return to the whole house in its default angle.
 * @param night true shows the house at night: dark, with the lamps that are on standing out.
 */
@Composable
expect fun HouseViewer(modifier: Modifier = Modifier, resetSignal: Int = 0, night: Boolean = false)

/** Resource paths of the copied artifacts, relative to `composeResources/`. */
internal const val HOUSE_MANIFEST_PATH = "files/house/manifest.json"
internal const val HOUSE_VIEWER_PATH = "files/house/viewer/index.html"

/**
 * Viewer options (see BRIDGE.md).
 * - `rotate=1`: the camera gestures (rotate, tilt, zoom).
 * - `demo=1`: until the app is connected to Home Assistant, a tap on a lamp switches it on and
 *   off inside the viewer only. Remove it when the app handles `deviceTapped` itself.
 * - `nightBackground`: the page background at night, the same color as [HOUSE_NIGHT_BACKGROUND_ARGB].
 */
internal const val HOUSE_VIEWER_QUERY = "rotate=1&demo=1&nightBackground=%231e2028"

/** Background of the viewer page by day and at night; the surrounding screen uses the same colors. */
internal const val HOUSE_BACKGROUND_ARGB = 0xFFF4F1EC
internal const val HOUSE_NIGHT_BACKGROUND_ARGB = 0xFF1E2028

/** How long the viewer fades between day and night. The screen around it fades in step. */
internal const val HOUSE_DAYLIGHT_FADE_MS = 600

/** Bridge call that turns the house to night or to day. If the viewer is still loading, it happens once it is ready. */
internal fun houseDaylightScript(night: Boolean): String {
    val level = if (night) 0 else 1
    return "(function(){var apply=function(){window.twinhaus.setDaylight($level);};" +
        "if(window.twinhaus&&window.twinhaus.ready){apply();}else{window.addEventListener('twinhaus:ready',apply,{once:true});}})()"
}

/** Bridge calls that return to the home view in the default isometric angle. */
internal const val HOUSE_RESET_SCRIPT =
    "if (window.twinhaus && window.twinhaus.ready) { window.twinhaus.focusRoom(null); window.twinhaus.resetCamera(); }"
