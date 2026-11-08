package com.example.standbyclock.ui.common

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.offset
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Burn-in protection: every [intervalMs] the content drifts to the next point of a fixed
 * path inside a ±[maxShiftDp] box, gliding there slowly so the motion is not noticeable.
 * The offset is applied in the layout phase, so it never triggers recomposition.
 */
@Composable
fun Modifier.burnInShift(maxShiftDp: Float = 4f, intervalMs: Long = 90_000L): Modifier {
    val x = remember { Animatable(0f) }
    val y = remember { Animatable(0f) }
    LaunchedEffect(maxShiftDp, intervalMs) {
        // Visits a 5x5 grid of positions in a scrambled order (unit coordinates in [-1, 1]).
        val path = (0 until 25).map { i -> (i * 7) % 25 }.map { k ->
            ((k % 5) - 2) / 2f to ((k / 5) - 2) / 2f
        }
        var i = 0
        while (true) {
            delay(intervalMs)
            i = (i + 1) % path.size
            val (tx, ty) = path[i]
            launch { x.animateTo(tx, tween(4_000, easing = LinearEasing)) }
            launch { y.animateTo(ty, tween(4_000, easing = LinearEasing)) }
        }
    }
    val maxPx = with(LocalDensity.current) { maxShiftDp.dp.toPx() }
    return this.offset { IntOffset((x.value * maxPx).roundToInt(), (y.value * maxPx).roundToInt()) }
}
