package com.example.standbyclock.core

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.State
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.edit
import com.example.standbyclock.core.world.City
import com.example.standbyclock.core.world.CityCatalog
import com.example.standbyclock.ui.world.HomeLocation
import java.time.ZoneId

/** User settings, stored in plain SharedPreferences (no extra library). */
data class StandbySettings(
    val worldCityIds: List<String>,
    /** null = follow the system time zone. */
    val homeCityId: String?,
    val brightness: Float,
    val lastPage: Int,
) {
    val worldCities: List<City> get() = worldCityIds.mapNotNull { CityCatalog.byId(it) }

    fun home(systemZone: ZoneId = ZoneId.systemDefault()): HomeLocation {
        homeCityId?.let { CityCatalog.byId(it) }?.let { return HomeLocation(it.name, it.zoneId, it) }
        CityCatalog.forZone(systemZone)?.let { return HomeLocation(it.name, systemZone, it) }
        val fallbackName = systemZone.id.substringAfterLast('/').replace('_', ' ')
        return HomeLocation(fallbackName, systemZone, null)
    }
}

object Prefs {
    private const val FILE = "standby"
    private const val KEY_CITIES = "world_cities"
    private const val KEY_HOME = "home_city"
    private const val KEY_BRIGHTNESS = "brightness"
    private const val KEY_LAST_PAGE = "last_page"

    const val DEFAULT_BRIGHTNESS = 0.15f
    const val MIN_BRIGHTNESS = 0.02f

    fun prefs(context: Context): SharedPreferences =
        context.applicationContext.getSharedPreferences(FILE, Context.MODE_PRIVATE)

    fun read(context: Context): StandbySettings {
        val p = prefs(context)
        val ids = p.getString(KEY_CITIES, null)?.split(',')?.filter { CityCatalog.byId(it) != null }
            ?.takeIf { it.size == 3 } ?: CityCatalog.defaultWorldCities
        return StandbySettings(
            worldCityIds = ids,
            homeCityId = p.getString(KEY_HOME, null)?.takeIf { CityCatalog.byId(it) != null },
            brightness = p.getFloat(KEY_BRIGHTNESS, DEFAULT_BRIGHTNESS).coerceIn(MIN_BRIGHTNESS, 1f),
            lastPage = p.getInt(KEY_LAST_PAGE, 0),
        )
    }

    fun setWorldCity(context: Context, slot: Int, cityId: String) {
        val ids = read(context).worldCityIds.toMutableList()
        ids[slot] = cityId
        prefs(context).edit { putString(KEY_CITIES, ids.joinToString(",")) }
    }

    fun setHomeCity(context: Context, cityId: String?) {
        prefs(context).edit { putString(KEY_HOME, cityId) }
    }

    fun setBrightness(context: Context, value: Float) {
        prefs(context).edit { putFloat(KEY_BRIGHTNESS, value.coerceIn(MIN_BRIGHTNESS, 1f)) }
    }

    fun setLastPage(context: Context, page: Int) {
        prefs(context).edit { putInt(KEY_LAST_PAGE, page) }
    }
}

/** Settings as Compose state, updated live when preferences change. */
@Composable
fun rememberSettings(): State<StandbySettings> {
    val context = LocalContext.current
    val state = remember { mutableStateOf(Prefs.read(context)) }
    DisposableEffect(context) {
        val p = Prefs.prefs(context)
        val listener = SharedPreferences.OnSharedPreferenceChangeListener { _, _ -> state.value = Prefs.read(context) }
        p.registerOnSharedPreferenceChangeListener(listener)
        onDispose { p.unregisterOnSharedPreferenceChangeListener(listener) }
    }
    return state
}
