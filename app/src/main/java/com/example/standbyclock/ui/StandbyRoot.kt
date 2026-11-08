package com.example.standbyclock.ui

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import com.example.standbyclock.core.Prefs
import com.example.standbyclock.core.rememberBatteryInfo
import com.example.standbyclock.core.rememberClockSnapshot
import com.example.standbyclock.core.rememberSettings
import com.example.standbyclock.ui.common.BatteryIndicator
import com.example.standbyclock.ui.common.burnInShift
import com.example.standbyclock.ui.flip.FlipClockScreen
import com.example.standbyclock.ui.flip.flipClockState
import com.example.standbyclock.ui.theme.StandbyColors
import com.example.standbyclock.ui.world.WorldClockScreen
import kotlinx.coroutines.launch

private const val PAGE_FLIP = 0
private const val PAGE_WORLD = 1
private const val PAGE_COUNT = 2

/**
 * Root UI shared by the Activity and the DreamService.
 * - swipe left/right: switch between flip clock and world clock
 * - swipe down: [onExit]
 * - long press: [onOpenSettings]
 */
@Composable
fun StandbyRoot(onExit: () -> Unit, onOpenSettings: () -> Unit) {
    val context = LocalContext.current
    val clock by rememberClockSnapshot()
    val battery by rememberBatteryInfo()
    val settings by rememberSettings()
    val pager = rememberPagerState(initialPage = Prefs.read(context).lastPage.coerceIn(0, PAGE_COUNT - 1)) { PAGE_COUNT }
    LaunchedEffect(pager.settledPage) { Prefs.setLastPage(context, pager.settledPage) }

    val dragY = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()

    BoxWithConstraints(
        Modifier
            .fillMaxSize()
            .background(StandbyColors.Background),
    ) {
        val exitThreshold = with(LocalDensity.current) { maxHeight.toPx() } * 0.25f
        Box(
            Modifier
                .fillMaxSize()
                .graphicsLayer {
                    translationY = dragY.value
                    alpha = 1f - (dragY.value / (exitThreshold * 2.5f)).coerceIn(0f, 0.7f)
                }
                .pointerInput(Unit) {
                    detectVerticalDragGestures(
                        onVerticalDrag = { change, amount ->
                            change.consume()
                            scope.launch { dragY.snapTo((dragY.value + amount).coerceAtLeast(0f)) }
                        },
                        onDragEnd = {
                            scope.launch {
                                if (dragY.value > exitThreshold) {
                                    dragY.animateTo(exitThreshold * 3f, tween(180))
                                    onExit()
                                } else {
                                    dragY.animateTo(0f, tween(200))
                                }
                            }
                        },
                        onDragCancel = { scope.launch { dragY.animateTo(0f) } },
                    )
                }
                .pointerInput(Unit) { detectTapGestures(onLongPress = { onOpenSettings() }) },
        ) {
            HorizontalPager(state = pager, modifier = Modifier.fillMaxSize()) { page ->
                Box(Modifier.fillMaxSize().burnInShift()) {
                    when (page) {
                        PAGE_FLIP -> {
                            FlipClockScreen(flipClockState(clock.now.toLocalDateTime(), clock.is24Hour))
                            BatteryIndicator(
                                battery,
                                Modifier.align(Alignment.BottomEnd).padding(end = 20.dp, bottom = 12.dp),
                            )
                        }
                        PAGE_WORLD -> {
                            WorldClockScreen(
                                instant = clock.now.toInstant(),
                                is24Hour = clock.is24Hour,
                                home = settings.home(clock.now.zone),
                                cities = settings.worldCities,
                            )
                            BatteryIndicator(
                                battery,
                                Modifier.align(Alignment.TopEnd).padding(end = 20.dp, top = 6.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}
