package com.example.standbyclock.ui.common

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.standbyclock.core.BatteryInfo
import com.example.standbyclock.ui.theme.Nunito
import com.example.standbyclock.ui.theme.StandbyColors

/** Small "⚡ 80%" label. */
@Composable
fun BatteryIndicator(info: BatteryInfo, modifier: Modifier = Modifier) {
    if (info.percent < 0) return
    Row(
        modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(3.dp),
    ) {
        if (info.charging) {
            Canvas(Modifier.size(7.dp, 11.dp)) {
                val w = size.width
                val h = size.height
                val bolt = Path().apply {
                    moveTo(w * 0.62f, 0f)
                    lineTo(0f, h * 0.58f)
                    lineTo(w * 0.45f, h * 0.58f)
                    lineTo(w * 0.36f, h)
                    lineTo(w, h * 0.40f)
                    lineTo(w * 0.55f, h * 0.40f)
                    close()
                }
                drawPath(bolt, StandbyColors.Secondary)
            }
        }
        Text(
            text = "${info.percent}%",
            style = TextStyle(
                fontFamily = Nunito,
                fontWeight = FontWeight.Bold,
                fontSize = 12.sp,
                color = StandbyColors.Secondary,
            ),
        )
    }
}
