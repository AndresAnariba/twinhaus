package com.twinhaus.house

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

/**
 * The 3D dollhouse: the three.js viewer from the artifacts, shown in a platform WebView.
 *
 * The files live in `composeResources/files/house/` (git-ignored, copied there with
 * `python 3d-house-renderer/tools/copy_to_app.py`). The bridge between this app and the
 * viewer is documented in `files/house/viewer/BRIDGE.md`.
 *
 * @param resetSignal increase this number to return to the whole house in its default angle.
 */
@Composable
expect fun HouseViewer(modifier: Modifier = Modifier, resetSignal: Int = 0)

/** Resource paths of the copied artifacts, relative to `composeResources/`. */
internal const val HOUSE_MANIFEST_PATH = "files/house/manifest.json"
internal const val HOUSE_VIEWER_PATH = "files/house/viewer/index.html"

/** Viewer options (see BRIDGE.md): drag to rotate around the vertical axis. */
internal const val HOUSE_VIEWER_QUERY = "rotate=1"

/** Background of the viewer page; the surrounding screen uses the same color. */
internal const val HOUSE_BACKGROUND_ARGB = 0xFFF4F1EC

/** Bridge calls that return to the home view in the default isometric angle. */
internal const val HOUSE_RESET_SCRIPT =
    "if (window.twinhaus && window.twinhaus.ready) { window.twinhaus.focusRoom(null); window.twinhaus.resetCamera(); }"
