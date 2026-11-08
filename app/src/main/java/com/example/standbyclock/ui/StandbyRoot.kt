package com.example.standbyclock.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.standbyclock.core.rememberBatteryInfo
import com.example.standbyclock.core.rememberClockSnapshot
import com.example.standbyclock.ui.common.BatteryIndicator
import com.example.standbyclock.ui.common.burnInShift
import com.example.standbyclock.ui.flip.FlipClockScreen
import com.example.standbyclock.ui.flip.flipClockState
import com.example.standbyclock.ui.theme.StandbyColors

/** Root UI shared by the Activity and the DreamService. */
@Composable
fun StandbyRoot(onExit: () -> Unit) {
    val clock by rememberClockSnapshot()
    val battery by rememberBatteryInfo()
    Box(
        Modifier
            .fillMaxSize()
            .background(StandbyColors.Background),
    ) {
        Box(Modifier.fillMaxSize().burnInShift()) {
            FlipClockScreen(flipClockState(clock.now.toLocalDateTime(), clock.is24Hour))
            BatteryIndicator(
                battery,
                Modifier.align(Alignment.BottomEnd).padding(end = 20.dp, bottom = 12.dp),
            )
        }
    }
}
