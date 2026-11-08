package com.example.standbyclock

import android.graphics.Bitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeLeft
import com.example.standbyclock.ui.StandbyRoot
import com.example.standbyclock.ui.common.ForceLandscape
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Screen saver window that came up in portrait: content is rotated into landscape. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w384dp-h832dp-port-xxhdpi")
class PortraitDreamTest {
    @get:Rule val rule = createComposeRule()

    @Test fun rotatedContentAndGestures() {
        var exits = 0
        rule.setContent { ForceLandscape(90f) { StandbyRoot(onExit = { exits++ }, onOpenSettings = {}) } }
        val bmp = rule.onRoot().captureToImage().asAndroidBitmap()
        File("build/screenshots").apply { mkdirs() }.resolve("dream_portrait_rot90.png").outputStream().use {
            bmp.compress(Bitmap.CompressFormat.PNG, 100, it)
        }
        // With +90° rotation, the content's "down" points to the screen's left.
        rule.onRoot().performTouchInput { swipeLeft(startX = right - 10f, endX = left + 10f) }
        rule.waitForIdle()
        assertEquals(1, exits)
    }
}
