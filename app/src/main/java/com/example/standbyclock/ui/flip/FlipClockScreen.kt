package com.example.standbyclock.ui.flip

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.min
import com.example.standbyclock.ui.theme.Nunito
import com.example.standbyclock.ui.theme.StandbyColors
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale

/** Formatted pieces needed by the flip clock. */
data class FlipClockState(
    val hour: CardContent,
    val minute: CardContent,
    val dateLine: String,
)

private val dayFormatter = DateTimeFormatter.ofPattern("EEEE", Locale.ENGLISH)
private val dateFormatter = DateTimeFormatter.ofPattern("MMM d", Locale.ENGLISH)

fun flipClockState(now: LocalDateTime, is24Hour: Boolean): FlipClockState {
    // 12h: "4" (no leading zero) + AM/PM; 24h: "16", "09" and no AM/PM.
    val hour = if (is24Hour) {
        "%02d".format(now.hour)
    } else {
        val h = now.hour % 12
        (if (h == 0) 12 else h).toString()
    }
    val amPm = if (is24Hour) null else if (now.hour < 12) "AM" else "PM"
    val dateLine = "${now.format(dayFormatter)}  ·  ${now.format(dateFormatter)}".uppercase(Locale.ENGLISH)
    return FlipClockState(CardContent(hour, amPm), CardContent("%02d".format(now.minute)), dateLine)
}

@Composable
fun FlipClockScreen(
    state: FlipClockState,
    modifier: Modifier = Modifier,
    minuteFlipOverride: Pair<CardContent, Float>? = null,
) {
    BoxWithConstraints(modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        val colonWidth = maxWidth * 0.06f
        val dateBlock = maxHeight * 0.16f
        // Card is slightly taller than wide, as in the reference.
        val cardHeight: Dp = min(maxHeight * 0.74f - dateBlock * 0.2f, (maxWidth * 0.9f - colonWidth) / 2f / 0.96f)
        val cardWidth = cardHeight * 0.96f

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                FlipCard(
                    content = state.hour,
                    width = cardWidth,
                    height = cardHeight,
                )
                Colon(width = colonWidth, cardHeight = cardHeight)
                FlipCard(
                    content = state.minute,
                    width = cardWidth,
                    height = cardHeight,
                    progressOverride = minuteFlipOverride,
                )
            }
            Spacer(Modifier.height(cardHeight * 0.1f))
            Text(
                text = state.dateLine,
                style = TextStyle(
                    fontFamily = Nunito,
                    fontWeight = FontWeight.Bold,
                    fontSize = with(LocalDensity.current) { (cardHeight * 0.075f).toSp() },
                    letterSpacing = with(LocalDensity.current) { (cardHeight * 0.012f).toSp() },
                    color = StandbyColors.Secondary,
                ),
            )
        }
    }
}

@Composable
private fun Colon(width: Dp, cardHeight: Dp) {
    val dot = cardHeight * 0.075f
    Column(
        modifier = Modifier.width(width),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(cardHeight * 0.17f),
    ) {
        repeat(2) {
            Box(Modifier.size(dot).background(StandbyColors.Colon, CircleShape))
        }
    }
}
