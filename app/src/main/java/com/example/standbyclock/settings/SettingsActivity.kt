package com.example.standbyclock.settings

import android.content.ActivityNotFoundException
import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.standbyclock.core.Prefs
import com.example.standbyclock.core.rememberSettings
import com.example.standbyclock.core.world.City
import com.example.standbyclock.core.world.CityCatalog
import com.example.standbyclock.ui.theme.StandbyColors
import java.time.Instant
import java.util.Locale

/** World-city / home-city / brightness settings. Also linked from the system screen-saver page. */
class SettingsActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme(colorScheme = darkColorScheme(primary = StandbyColors.Accent, background = Color.Black, surface = Color.Black)) {
                Surface(Modifier.fillMaxSize()) { SettingsScreen() }
            }
        }
    }
}

/** Which picker is open: a world-city slot (0..2) or the home city (-1). */
private sealed interface Picker {
    data class Slot(val index: Int) : Picker
    data object Home : Picker
}

@Composable
private fun SettingsScreen() {
    val context = LocalContext.current
    val settings by rememberSettings()
    var picker by remember { mutableStateOf<Picker?>(null) }

    val current = picker
    if (current != null) {
        BackHandler { picker = null }
        CityPicker(
            title = if (current is Picker.Slot) "World city ${current.index + 1}" else "Home city",
            allowAutomatic = current is Picker.Home,
            onPick = { city ->
                when (current) {
                    is Picker.Slot -> city?.let { Prefs.setWorldCity(context, current.index, it.id) }
                    Picker.Home -> Prefs.setHomeCity(context, city?.id)
                }
                picker = null
            },
        )
        return
    }

    Column(
        Modifier
            .fillMaxSize()
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 16.dp),
    ) {
        Text("StandbyClock settings", style = MaterialTheme.typography.headlineSmall)
        Spacer(Modifier.height(20.dp))

        SectionTitle("World clock cities")
        settings.worldCities.forEachIndexed { i, city ->
            SettingRow("City ${i + 1}", city.name) { picker = Picker.Slot(i) }
        }
        val home = settings.home()
        SettingRow(
            "Home city (large clock)",
            if (settings.homeCityId == null) "Automatic — ${home.name}" else home.name,
        ) { picker = Picker.Home }

        Spacer(Modifier.height(16.dp))
        SectionTitle("Brightness")
        Text(
            "Window brightness while the clock is shown: ${(settings.brightness * 100).toInt()}%",
            style = MaterialTheme.typography.bodyMedium,
        )
        Slider(
            value = settings.brightness,
            onValueChange = { Prefs.setBrightness(context, it) },
            valueRange = Prefs.MIN_BRIGHTNESS..1f,
        )

        Spacer(Modifier.height(16.dp))
        SectionTitle("Screen saver")
        Text(
            "Settings → Display → Screen saver → choose StandbyClock, then set it to start while charging.",
            style = MaterialTheme.typography.bodyMedium,
        )
        Spacer(Modifier.height(8.dp))
        OutlinedButton(onClick = {
            try {
                context.startActivity(Intent(Settings.ACTION_DREAM_SETTINGS))
            } catch (_: ActivityNotFoundException) {
                context.startActivity(Intent(Settings.ACTION_DISPLAY_SETTINGS))
            }
        }) { Text("Open screen saver settings") }

        Spacer(Modifier.height(16.dp))
        SectionTitle("Gestures")
        Text(
            "Swipe left/right: switch clocks · Swipe down: close · Long press: open these settings",
            style = MaterialTheme.typography.bodyMedium,
        )
    }
}

@Composable
private fun SectionTitle(text: String) {
    Text(
        text.uppercase(Locale.ENGLISH),
        color = StandbyColors.Accent,
        fontWeight = FontWeight.Bold,
        style = MaterialTheme.typography.labelLarge,
        modifier = Modifier.padding(bottom = 6.dp),
    )
}

@Composable
private fun SettingRow(label: String, value: String, onClick: () -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, Modifier.weight(1f), style = MaterialTheme.typography.bodyLarge)
        Text(value, color = StandbyColors.Secondary, style = MaterialTheme.typography.bodyLarge)
    }
    HorizontalDivider(color = Color(0xFF222222))
}

private fun utcOffsetLabel(city: City): String {
    val secs = city.zoneId.rules.getOffset(Instant.now()).totalSeconds
    val sign = if (secs < 0) "-" else "+"
    val m = kotlin.math.abs(secs) / 60
    return "UTC$sign${m / 60}" + if (m % 60 != 0) ":%02d".format(m % 60) else ""
}

@Composable
private fun CityPicker(title: String, allowAutomatic: Boolean, onPick: (City?) -> Unit) {
    var query by remember { mutableStateOf("") }
    val filtered = remember(query) {
        CityCatalog.all
            .filter { query.isBlank() || it.name.contains(query.trim(), ignoreCase = true) }
            .sortedBy { it.name }
    }
    Column(
        Modifier
            .fillMaxSize()
            .safeDrawingPadding()
            .padding(horizontal = 24.dp, vertical = 16.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(title, Modifier.weight(1f), style = MaterialTheme.typography.headlineSmall)
            // "Automatic" resets the home city; "Cancel" leaves a world-city slot unchanged.
            TextButton(onClick = { onPick(null) }) {
                Text(if (allowAutomatic) "Automatic" else "Cancel")
            }
        }
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            label = { Text("Search") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
        )
        LazyColumn(Modifier.fillMaxSize()) {
            items(filtered, key = { it.id }) { city ->
                SettingRow(city.name, utcOffsetLabel(city)) { onPick(city) }
            }
        }
    }
}
