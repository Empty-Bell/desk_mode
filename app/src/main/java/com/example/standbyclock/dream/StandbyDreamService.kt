package com.example.standbyclock.dream

import android.content.Context
import android.content.Intent
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.service.dreams.DreamService
import android.view.WindowManager
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.ui.platform.ComposeView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import com.example.standbyclock.core.rememberSettings
import com.example.standbyclock.settings.SettingsActivity
import com.example.standbyclock.ui.StandbyRoot
import com.example.standbyclock.ui.common.ForceLandscape

/**
 * Screen saver ("Dream") showing the standby clocks. Selected in
 * Settings → Display → Screen saver, and started by the system while charging.
 *
 * DreamService is not a ComponentActivity, so it provides the Lifecycle and SavedState owners
 * that ComposeView needs itself.
 */
class StandbyDreamService : DreamService(), LifecycleOwner, SavedStateRegistryOwner {
    private val lifecycleRegistry = LifecycleRegistry(this)
    private val savedStateController = SavedStateRegistryController.create(this)
    override val lifecycle: Lifecycle get() = lifecycleRegistry
    override val savedStateRegistry: SavedStateRegistry get() = savedStateController.savedStateRegistry

    /** Rotation used when the dream window is portrait; from one accelerometer sample. */
    private val portraitRotation = mutableFloatStateOf(90f)

    override fun onCreate() {
        super.onCreate()
        savedStateController.performRestore(null)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_CREATE)
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        isInteractive = true // receive touches (swipes); otherwise any touch ends the dream
        isFullscreen = true
        isScreenBright = true // actual level comes from the brightness setting below
        window?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        val view = ComposeView(this).apply {
            setViewTreeLifecycleOwner(this@StandbyDreamService)
            setViewTreeSavedStateRegistryOwner(this@StandbyDreamService)
            setContent {
                val settings by rememberSettings()
                LaunchedEffect(settings.brightness) {
                    window?.let { w -> w.attributes = w.attributes.apply { screenBrightness = settings.brightness } }
                }
                val rotation by portraitRotation
                ForceLandscape(rotation) {
                    StandbyRoot(onExit = ::finish, onOpenSettings = ::openSettings)
                }
            }
        }
        setContentView(view)
    }

    override fun onDreamingStarted() {
        super.onDreamingStarted()
        samplePortraitRotation()
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_START)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_RESUME)
    }

    override fun onDreamingStopped() {
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_PAUSE)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_STOP)
        super.onDreamingStopped()
    }

    override fun onDetachedFromWindow() {
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_DESTROY)
        super.onDetachedFromWindow()
    }

    private fun openSettings() {
        startActivity(Intent(this, SettingsActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        finish()
    }

    /**
     * Reads gravity once to know which long edge points up, so a portrait dream window can be
     * rotated the right way (+90°: device's right edge is up; -90°: left edge is up).
     */
    private fun samplePortraitRotation() {
        val sm = getSystemService(Context.SENSOR_SERVICE) as? SensorManager ?: return
        val sensor = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER) ?: return
        sm.registerListener(object : SensorEventListener {
            override fun onSensorChanged(event: SensorEvent) {
                portraitRotation.floatValue = if (event.values[0] >= 0f) 90f else -90f
                sm.unregisterListener(this)
            }
            override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
        }, sensor, SensorManager.SENSOR_DELAY_NORMAL)
    }
}
