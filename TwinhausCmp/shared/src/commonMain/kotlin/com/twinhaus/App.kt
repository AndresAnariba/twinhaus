package com.twinhaus

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.twinhaus.house.HOUSE_BACKGROUND_ARGB
import com.twinhaus.house.HOUSE_MANIFEST_PATH
import com.twinhaus.house.HouseViewer
import org.jetbrains.compose.resources.MissingResourceException
import twinhauscmp.shared.generated.resources.Res

/**
 * The screen: the 3D dollhouse of the home. Drag to rotate, drag two fingers up or down to
 * tilt, pinch to zoom, tap a room to move into it and tap it again to move back out.
 * "Reset view" returns to the whole house at the default angle.
 */
@Composable
fun App() {
    MaterialTheme {
        // The house model is private and git-ignored, so a fresh clone has none.
        val houseAvailable by produceState<Boolean?>(initialValue = null) {
            value = try {
                Res.readBytes(HOUSE_MANIFEST_PATH).isNotEmpty()
            } catch (_: MissingResourceException) {
                false
            }
        }
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(HOUSE_BACKGROUND_ARGB))
                .windowInsetsPadding(WindowInsets.safeDrawing),
        ) {
            when (houseAvailable) {
                true -> HouseScreen()
                false -> MissingHouseHint(Modifier.align(Alignment.Center))
                null -> Unit
            }
        }
    }
}

@Composable
private fun HouseScreen() {
    var resetSignal by remember { mutableIntStateOf(0) }
    Box(Modifier.fillMaxSize()) {
        HouseViewer(modifier = Modifier.fillMaxSize(), resetSignal = resetSignal)
        FilledTonalButton(
            onClick = { resetSignal += 1 },
            modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 24.dp),
        ) {
            Text("Reset view")
        }
    }
}

@Composable
private fun MissingHouseHint(modifier: Modifier = Modifier) {
    Text(
        text = "No house model found.\n\nBuild the artifacts and run\npython 3d-house-renderer/tools/copy_to_app.py\nthen rebuild the app.",
        modifier = modifier.padding(32.dp),
        style = MaterialTheme.typography.bodyLarge,
        textAlign = TextAlign.Center,
    )
}
