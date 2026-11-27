package com.twinhaus

import androidx.compose.runtime.Composable

/**
 * Keeps the icons of the system bars (clock, battery, navigation) readable on the screen's
 * background: light icons on a dark background, dark icons on a light one.
 */
@Composable
expect fun SystemBarIcons(darkBackground: Boolean)
