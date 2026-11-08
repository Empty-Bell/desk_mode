package com.example.standbyclock.ui.world

import androidx.compose.foundation.layout.Spacer
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PointMode
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.standbyclock.core.world.LandMask
import com.example.standbyclock.core.world.Solar
import com.example.standbyclock.ui.theme.Nunito
import com.example.standbyclock.ui.theme.StandbyColors
import kotlin.math.min
import kotlin.math.roundToInt

/** A labelled marker on the map. */
data class MapMarker(val label: String, val lat: Double, val lon: Double, val highlighted: Boolean)

private const val SHADE_LEVELS = 12

/**
 * Dot-matrix world map. Each land cell is a dot whose brightness follows the local sun
 * elevation (soft day/night terminator). Dots are grouped into a few brightness levels so the
 * whole map costs ~[SHADE_LEVELS] drawPoints calls, and it only redraws when [sun] changes.
 */
@Composable
fun DotMap(
    mask: LandMask,
    sun: Solar.SubSolarPoint,
    markers: List<MapMarker>,
    modifier: Modifier = Modifier,
) {
    val measurer = rememberTextMeasurer()
    val labelStyle = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.ExtraBold, fontSize = 10.sp)

    Spacer(
        modifier.drawWithCache {
            val cell = min(size.width / mask.cols, size.height / mask.rows)
            val origin = Offset(
                (size.width - cell * mask.cols) / 2f,
                (size.height - cell * mask.rows) / 2f,
            )
            fun toScreen(gx: Double, gy: Double) =
                Offset(origin.x + ((gx + 0.5) * cell).toFloat(), origin.y + ((gy + 0.5) * cell).toFloat())

            // Bucket land dots by daylight level.
            val buckets = Array(SHADE_LEVELS) { ArrayList<Offset>() }
            for (r in 0 until mask.rows) {
                val lat = mask.latOf(r)
                for (c in 0 until mask.cols) {
                    if (!mask.isLand(c, r)) continue
                    val light = Solar.daylight(Solar.elevation(sun, lat, mask.lonOf(c)))
                    val level = (light * (SHADE_LEVELS - 1)).roundToInt()
                    buckets[level].add(toScreen(c.toDouble(), r.toDouble()))
                }
            }
            val colors = List(SHADE_LEVELS) { i ->
                lerp(StandbyColors.MapNight, StandbyColors.MapDay, i / (SHADE_LEVELS - 1f))
            }
            val dot = cell * 0.58f

            // Markers and labels, placed to avoid overlapping each other.
            val placed = ArrayList<Rect>()
            val markerLayouts = markers.map { m ->
                val p = toScreen(mask.gridX(m.lon), mask.gridY(m.lat))
                val color = if (m.highlighted) StandbyColors.Accent else StandbyColors.Marker
                val text = measurer.measure(m.label, labelStyle.copy(color = color))
                val w = text.size.width.toFloat()
                val h = text.size.height.toFloat()
                val gap = 4.dp.toPx() + cell
                val candidates = listOf(
                    Offset(p.x - w / 2f, p.y - gap - h), // above
                    Offset(p.x + gap, p.y - h / 2f), // right
                    Offset(p.x - w / 2f, p.y + gap), // below
                    Offset(p.x - gap - w, p.y - h / 2f), // left
                )
                val pos = candidates.firstOrNull { o ->
                    val r = Rect(o, Size(w, h)).inflate(2.dp.toPx())
                    placed.none { it.overlaps(r) }
                } ?: candidates.first()
                placed += Rect(pos, Size(w, h)).inflate(2.dp.toPx())
                Triple(p, color, text to pos)
            }

            onDrawBehind {
                buckets.forEachIndexed { i, pts ->
                    if (pts.isNotEmpty()) {
                        drawPoints(pts, PointMode.Points, colors[i], strokeWidth = dot, cap = StrokeCap.Round)
                    }
                }
                val ring = cell * 1.05f
                for ((p, color, label) in markerLayouts) {
                    drawCircle(Color.Black, radius = ring + 2.dp.toPx(), center = p)
                    drawCircle(color, radius = ring, center = p, style = Stroke(1.5.dp.toPx()))
                    drawCircle(color, radius = cell * 0.42f, center = p)
                    val (text, pos) = label
                    drawRoundRect(
                        Color.Black.copy(alpha = 0.75f),
                        topLeft = pos - Offset(3.dp.toPx(), 1.dp.toPx()),
                        size = Size(text.size.width + 6.dp.toPx(), text.size.height + 2.dp.toPx()),
                        cornerRadius = CornerRadius(3.dp.toPx()),
                    )
                    drawText(text, topLeft = pos)
                }
            }
        },
    )
}
