package com.example.standbyclock.ui.common

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.layout
import androidx.compose.ui.unit.Constraints

/**
 * A screen saver cannot lock its orientation. If the window ends up portrait (e.g. auto-rotate
 * is off), lay the content out in landscape and rotate it by [portraitRotation] degrees
 * (+90 or -90) so it matches how the phone is physically standing. Touch input follows the
 * rotation, so gestures keep their on-screen meaning.
 */
@Composable
fun ForceLandscape(portraitRotation: Float, content: @Composable () -> Unit) {
    BoxWithConstraints(Modifier.fillMaxSize()) {
        if (maxWidth >= maxHeight) {
            content()
        } else {
            Box(
                Modifier
                    .layout { measurable, constraints ->
                        val w = constraints.maxWidth
                        val h = constraints.maxHeight
                        val placeable = measurable.measure(Constraints.fixed(h, w))
                        layout(w, h) {
                            placeable.place((w - h) / 2, (h - w) / 2)
                        }
                    }
                    .graphicsLayer { rotationZ = portraitRotation },
            ) { content() }
        }
    }
}
