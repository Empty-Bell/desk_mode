package com.example.standbyclock.core

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.database.ContentObserver
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.text.format.DateFormat
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.State
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat
import java.time.ZonedDateTime
import kotlinx.coroutines.delay

/** Current wall-clock time (minute resolution) plus the system 12/24h preference. */
data class ClockSnapshot(val now: ZonedDateTime, val is24Hour: Boolean)

/**
 * Emits a new [ClockSnapshot] at each minute boundary only (no per-frame or per-second work),
 * and immediately when the time, time zone, or 12/24h setting changes.
 */
@Composable
fun rememberClockSnapshot(): State<ClockSnapshot> {
    val context = LocalContext.current
    val state = remember { mutableStateOf(ClockSnapshot(ZonedDateTime.now(), DateFormat.is24HourFormat(context))) }
    var refreshToken by remember { mutableStateOf(0) }

    fun refresh() {
        state.value = ClockSnapshot(ZonedDateTime.now(), DateFormat.is24HourFormat(context))
    }

    // Minute-aligned ticker. Restarts whenever an external change forces a refresh.
    LaunchedEffect(refreshToken) {
        while (true) {
            refresh()
            val now = System.currentTimeMillis()
            delay(60_000L - now % 60_000L + 50L)
        }
    }

    DisposableEffect(context) {
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(c: Context, intent: Intent) {
                refreshToken++
            }
        }
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_TIME_CHANGED)
            addAction(Intent.ACTION_TIMEZONE_CHANGED)
            addAction(Intent.ACTION_DATE_CHANGED)
        }
        ContextCompat.registerReceiver(context, receiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED)
        val observer = object : ContentObserver(Handler(Looper.getMainLooper())) {
            override fun onChange(selfChange: Boolean) {
                refreshToken++
            }
        }
        context.contentResolver.registerContentObserver(
            Settings.System.getUriFor(Settings.System.TIME_12_24), false, observer,
        )
        onDispose {
            context.unregisterReceiver(receiver)
            context.contentResolver.unregisterContentObserver(observer)
        }
    }
    return state
}
