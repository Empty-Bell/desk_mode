package com.example.standbyclock

import android.content.Intent
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.example.standbyclock.core.rememberSettings
import com.example.standbyclock.settings.SettingsActivity
import com.example.standbyclock.ui.StandbyRoot

/** Launcher / Quick Settings entry point. Fallback for devices where the screen saver does not start. */
class StandbyActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            hide(WindowInsetsCompat.Type.systemBars())
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }
        setContent {
            val settings by rememberSettings()
            LaunchedEffect(settings.brightness) {
                window.attributes = window.attributes.apply { screenBrightness = settings.brightness }
            }
            StandbyRoot(
                onExit = ::finish,
                onOpenSettings = { startActivity(Intent(this, SettingsActivity::class.java)) },
            )
        }
    }
}
