package com.example.standbyclock

import android.graphics.Bitmap
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import com.example.standbyclock.ui.flip.CardContent
import com.example.standbyclock.ui.flip.FlipClockScreen
import com.example.standbyclock.ui.flip.flipClockState
import com.example.standbyclock.ui.theme.StandbyColors
import java.io.File
import com.example.standbyclock.core.world.CityCatalog
import com.example.standbyclock.ui.world.HomeLocation
import com.example.standbyclock.ui.world.WorldClockScreen
import java.time.LocalDateTime
import java.time.ZoneId
import java.time.ZonedDateTime
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Renders screens to PNG (build/screenshots) for visual review without a device.
 * Approximates an S26 Ultra in landscape at the default FHD+ resolution.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w832dp-h384dp-land-xxhdpi")
class ScreenshotTest {
    @get:Rule val rule = createComposeRule()

    private val sample = LocalDateTime.of(2026, 10, 29, 16, 42)

    private fun shoot(name: String, content: @Composable () -> Unit) {
        rule.setContent(content)
        val bmp = rule.onRoot().captureToImage().asAndroidBitmap()
        val dir = File("build/screenshots").apply { mkdirs() }
        File(dir, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    @Test fun flipClock12h() = shoot("flip_12h") {
        FlipClockScreen(flipClockState(sample, false), Modifier.fillMaxSize().background(StandbyColors.Background))
    }

    @Test fun flipClockMidFlipTop() = shoot("flip_anim_25") {
        FlipClockScreen(
            flipClockState(sample, false), Modifier.fillMaxSize().background(StandbyColors.Background),
            minuteFlipOverride = CardContent("41") to 0.25f,
        )
    }

    @Test fun flipClockMidFlipBottom() = shoot("flip_anim_75") {
        FlipClockScreen(
            flipClockState(sample, false), Modifier.fillMaxSize().background(StandbyColors.Background),
            minuteFlipOverride = CardContent("41") to 0.75f,
        )
    }

    private val seoulInstant = ZonedDateTime.of(2026, 10, 29, 16, 38, 0, 0, ZoneId.of("Asia/Seoul")).toInstant()
    private val seoul = HomeLocation("Seoul", ZoneId.of("Asia/Seoul"), CityCatalog.byId("seoul"))
    private val defaults = CityCatalog.defaultWorldCities.map { CityCatalog.byId(it)!! }

    @Test fun worldClock() = shoot("world_12h") {
        WorldClockScreen(seoulInstant, false, seoul, defaults, Modifier.background(StandbyColors.Background))
    }

    @Test fun worldClockJune24h() = shoot("world_24h_june") {
        val june = ZonedDateTime.of(2026, 6, 21, 9, 5, 0, 0, ZoneId.of("Asia/Seoul")).toInstant()
        val cities = listOf("sydney", "los_angeles", "sao_paulo").map { CityCatalog.byId(it)!! }
        WorldClockScreen(june, true, seoul, cities, Modifier.background(StandbyColors.Background))
    }

    @Test fun flipClock24h() = shoot("flip_24h") {
        FlipClockScreen(flipClockState(sample, true), Modifier.fillMaxSize().background(StandbyColors.Background))
    }
}
