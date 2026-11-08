package com.example.standbyclock

import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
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
        applyBrightness()
        setContent { StandbyRoot(onExit = ::finish) }
    }

    private fun applyBrightness() {
        window.attributes = window.attributes.apply { screenBrightness = DEFAULT_BRIGHTNESS }
    }

    companion object {
        const val DEFAULT_BRIGHTNESS = 0.15f
    }
}
