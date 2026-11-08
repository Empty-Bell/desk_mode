package com.example.standbyclock

import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeDown
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipeUp
import androidx.test.core.app.ApplicationProvider
import com.example.standbyclock.core.Prefs
import com.example.standbyclock.ui.StandbyRoot
import org.junit.Assert.assertEquals
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w832dp-h384dp-land-xxhdpi")
class GestureTest {
    @get:Rule val rule = createComposeRule()
    private val context get() = ApplicationProvider.getApplicationContext<android.content.Context>()

    @Before fun reset() = Prefs.setLastPage(context, 0)

    @Test fun swipeDownExits() {
        var exits = 0
        rule.setContent { StandbyRoot(onExit = { exits++ }, onOpenSettings = {}) }
        rule.onRoot().performTouchInput { swipeDown(startY = top + 20f, endY = bottom - 20f) }
        rule.waitForIdle()
        assertEquals(1, exits)
    }

    @Test fun shortOrUpwardSwipeDoesNotExit() {
        var exits = 0
        rule.setContent { StandbyRoot(onExit = { exits++ }, onOpenSettings = {}) }
        rule.onRoot().performTouchInput { swipeDown(startY = centerY, endY = centerY + height * 0.1f) }
        rule.onRoot().performTouchInput { swipeUp() }
        rule.waitForIdle()
        assertEquals(0, exits)
    }

    @Test fun swipeLeftShowsWorldClock() {
        rule.setContent { StandbyRoot(onExit = {}, onOpenSettings = {}) }
        rule.onRoot().performTouchInput { swipeLeft() }
        rule.waitForIdle()
        assertEquals(1, Prefs.read(context).lastPage)
    }
}
