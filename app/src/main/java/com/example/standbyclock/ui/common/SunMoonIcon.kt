package com.example.standbyclock.ui.common

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.standbyclock.ui.theme.StandbyColors
import kotlin.math.cos
import kotlin.math.sin

/** Small sun (day) or crescent moon (night) glyph. */
@Composable
fun SunMoonIcon(isDay: Boolean, modifier: Modifier = Modifier, size: Dp = 10.dp) {
    Canvas(
        modifier
            .size(size)
            .graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen },
    ) {
        val r = this.size.minDimension / 2f
        val c = center
        if (isDay) {
            drawCircle(StandbyColors.Sun, radius = r * 0.42f, center = c)
            for (i in 0 until 8) {
                val a = Math.PI * i / 4
                val dir = Offset(cos(a).toFloat(), sin(a).toFloat())
                drawLine(
                    StandbyColors.Sun,
                    start = c + dir * (r * 0.62f),
                    end = c + dir * (r * 0.95f),
                    strokeWidth = r * 0.16f,
                    cap = StrokeCap.Round,
                )
            }
        } else {
            drawCircle(StandbyColors.Moon, radius = r * 0.78f, center = c)
            // Cut out an offset disc to form the crescent.
            drawCircle(
                StandbyColors.Moon,
                radius = r * 0.68f,
                center = c + Offset(r * 0.42f, -r * 0.30f),
                blendMode = BlendMode.Clear,
            )
        }
    }
}
