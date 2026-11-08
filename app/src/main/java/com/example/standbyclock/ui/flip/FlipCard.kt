package com.example.standbyclock.ui.flip

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import com.example.standbyclock.ui.theme.Nunito
import com.example.standbyclock.ui.theme.StandbyColors

/** What a card shows: the big value and the optional corner label (AM/PM). */
data class CardContent(val value: String, val cornerLabel: String? = null)

private const val FLIP_DURATION_MS = 640

/**
 * A split-flap card. When [content] changes, the upper half of the old card folds down
 * (rotationX 0° → -90°) and then the lower half of the new card unfolds (90° → 0°).
 *
 * [progressOverride] pins the animation at a given progress (0..1) — used by screenshot tests.
 */
@Composable
fun FlipCard(
    content: CardContent,
    width: Dp,
    height: Dp,
    modifier: Modifier = Modifier,
    progressOverride: Pair<CardContent, Float>? = null,
) {
    var current by remember { mutableStateOf(content) }
    var previous by remember { mutableStateOf(content) }
    val progress = remember { Animatable(1f) }

    LaunchedEffect(content) {
        if (content != current) {
            previous = current
            current = content
            progress.snapTo(0f)
            progress.animateTo(1f, tween(FLIP_DURATION_MS, easing = CubicBezierEasing(0.45f, 0f, 0.55f, 1f)))
        }
    }

    val (old, new, p) = if (progressOverride != null) {
        Triple(progressOverride.first, content, progressOverride.second)
    } else {
        Triple(previous, current, progress.value)
    }
    val density = LocalDensity.current
    val camera = 14f * density.density * 8f

    Box(modifier.size(width, height)) {
        Column {
            // Upper half: the new value sits underneath; the old value folds down over it.
            Box(Modifier.size(width, height / 2)) {
                HalfFace(new, width, height, top = true)
                if (p < 0.5f) {
                    ShadeOverlay(alpha = 0.45f * (1f - p * 2f))
                    HalfFace(
                        old, width, height, top = true,
                        modifier = Modifier.graphicsLayer {
                            transformOrigin = TransformOrigin(0.5f, 1f)
                            rotationX = -180f * p
                            cameraDistance = camera
                        },
                    )
                }
            }
            // Lower half: the old value stays until the new one unfolds over it.
            Box(Modifier.size(width, height / 2)) {
                HalfFace(old, width, height, top = false)
                if (p < 1f && p >= 0.5f) {
                    ShadeOverlay(alpha = 0.45f * (1f - p) * 2f)
                    HalfFace(
                        new, width, height, top = false,
                        modifier = Modifier.graphicsLayer {
                            transformOrigin = TransformOrigin(0.5f, 0f)
                            rotationX = 180f * (1f - p)
                            cameraDistance = camera
                        },
                    )
                } else if (p >= 1f) {
                    HalfFace(new, width, height, top = false)
                }
            }
        }
        // Thin horizontal split across the middle of the card.
        Box(
            Modifier
                .align(Alignment.Center)
                .fillMaxWidth()
                .height(height * 0.008f)
                .background(StandbyColors.CardSplit),
        )
    }
}

@Composable
private fun ShadeOverlay(alpha: Float) {
    Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = alpha.coerceIn(0f, 1f))))
}

/** Renders the full card face but lays out / clips to only its top or bottom half. */
@Composable
private fun HalfFace(content: CardContent, width: Dp, height: Dp, top: Boolean, modifier: Modifier = Modifier) {
    Layout(
        content = { CardFace(content, width, height) },
        modifier = modifier.clipToBounds(),
    ) { measurables, constraints ->
        val full = measurables.single().measure(Constraints())
        val halfH = full.height / 2
        layout(full.width, halfH) {
            full.place(0, if (top) 0 else -(full.height - halfH))
        }
    }
}

/** Full card face: rounded background, big digits, optional corner label. */
@Composable
internal fun CardFace(content: CardContent, width: Dp, height: Dp, modifier: Modifier = Modifier) {
    val density = LocalDensity.current
    Box(
        modifier
            .size(width, height)
            .background(StandbyColors.Card, RoundedCornerShape(height * 0.08f)),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = content.value,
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
        if (content.cornerLabel != null) {
            Text(
                text = content.cornerLabel,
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
    }
}
