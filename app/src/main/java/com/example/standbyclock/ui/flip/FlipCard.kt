package com.example.standbyclock.ui.flip

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import com.example.standbyclock.ui.theme.Nunito
import com.example.standbyclock.ui.theme.StandbyColors

/** A single static flip card (animation is added in FlipCard stage 2). */
@Composable
fun FlipCard(
    value: String,
    width: Dp,
    height: Dp,
    modifier: Modifier = Modifier,
    cornerLabel: String? = null,
) {
    CardFace(value, width, height, cornerLabel, modifier)
}

/** Full card face: rounded background, big digits, split line, optional corner label. */
@Composable
internal fun CardFace(
    value: String,
    width: Dp,
    height: Dp,
    cornerLabel: String?,
    modifier: Modifier = Modifier,
) {
    val density = LocalDensity.current
    Box(
        modifier
            .size(width, height)
            .background(StandbyColors.Card, RoundedCornerShape(height * 0.08f)),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = value,
            textAlign = TextAlign.Center,
            style = TextStyle(
                fontFamily = Nunito,
                fontWeight = FontWeight.ExtraBold,
                fontSize = with(density) { (height * 0.78f).toSp() },
                lineHeight = with(density) { (height * 0.78f).toSp() },
                lineHeightStyle = LineHeightStyle(
                    alignment = LineHeightStyle.Alignment.Center,
                    trim = LineHeightStyle.Trim.Both,
                ),
                letterSpacing = with(density) { (-height * 0.02f).toSp() },
                color = StandbyColors.Digit,
            ),
        )
        if (cornerLabel != null) {
            Text(
                text = cornerLabel,
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(start = height * 0.08f, bottom = height * 0.07f),
                style = TextStyle(
                    fontFamily = Nunito,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = with(density) { (height * 0.075f).toSp() },
                    color = StandbyColors.Accent,
                ),
            )
        }
        // Thin horizontal split across the middle of the card.
        Box(
            Modifier
                .fillMaxWidth()
                .height(height * 0.008f)
                .background(StandbyColors.CardSplit),
        )
    }
}
