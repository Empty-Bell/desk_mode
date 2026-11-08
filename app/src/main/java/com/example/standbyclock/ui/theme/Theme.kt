package com.example.standbyclock.ui.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import com.example.standbyclock.R

/** Palette tuned for OLED: true black background, low-luminance surfaces. */
object StandbyColors {
    val Background = Color(0xFF000000)
    val Card = Color(0xFF1B1B1D)
    val CardSplit = Color(0xFF000000)
    val Digit = Color(0xFFECECEC)
    val Accent = Color(0xFFD8B65C)
    val Secondary = Color(0xFF8C8C8C)
    val Tertiary = Color(0xFF5C5C5C)
    val Colon = Color(0xFF3A3A3C)
}

private fun nunito(weight: Int) = Font(
    resId = R.font.nunito,
    weight = FontWeight(weight),
    variationSettings = FontVariation.Settings(FontVariation.weight(weight)),
)

/** Bundled Nunito (SIL OFL 1.1) variable font — a bold rounded sans-serif. */
val Nunito = FontFamily(
    nunito(600),
    nunito(700),
    nunito(800),
    nunito(900),
)
