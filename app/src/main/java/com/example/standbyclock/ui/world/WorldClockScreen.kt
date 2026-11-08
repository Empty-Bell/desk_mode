package com.example.standbyclock.ui.world

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.standbyclock.core.world.City
import com.example.standbyclock.core.world.LandMask
import com.example.standbyclock.core.world.Solar
import com.example.standbyclock.ui.common.SunMoonIcon
import com.example.standbyclock.ui.theme.Nunito
import com.example.standbyclock.ui.theme.StandbyColors
import java.time.Instant
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.abs

/** "Home" location: a catalog city, or just a zone when the system zone has no catalog city. */
data class HomeLocation(val name: String, val zoneId: ZoneId, val city: City?)

/** Everything one clock block needs, precomputed. */
data class CityTime(
    val name: String,
    val time: String,
    val amPm: String?,
    val subtitle: String,
    val isDay: Boolean,
)

private val dowFormatter = DateTimeFormatter.ofPattern("EEE", Locale.ENGLISH)
private val homeDateFormatter = DateTimeFormatter.ofPattern("EEE, MMM d", Locale.ENGLISH)

fun formatTime(t: ZonedDateTime, is24Hour: Boolean): Pair<String, String?> = if (is24Hour) {
    "%02d:%02d".format(t.hour, t.minute) to null
} else {
    val h = t.hour % 12
    "%d:%02d".format(if (h == 0) 12 else h, t.minute) to (if (t.hour < 12) "AM" else "PM")
}

/** Offset of [zone] relative to [home] at [instant], e.g. "-13H", "+1H", "-3.5H", "+0H". */
fun formatOffset(instant: Instant, zone: ZoneId, home: ZoneId): String {
    val diff = zone.rules.getOffset(instant).totalSeconds - home.rules.getOffset(instant).totalSeconds
    val sign = if (diff < 0) "-" else "+"
    val minutes = abs(diff) / 60
    val body = if (minutes % 60 == 0) "${minutes / 60}" else "%.1f".format(Locale.ENGLISH, minutes / 60.0).trimEnd('0')
    return "$sign${body}H"
}

fun cityTime(instant: Instant, city: City, home: ZoneId, sun: Solar.SubSolarPoint, is24Hour: Boolean): CityTime {
    val local = instant.atZone(city.zoneId)
    val (time, amPm) = formatTime(local, is24Hour)
    val dow = local.format(dowFormatter).uppercase(Locale.ENGLISH)
    return CityTime(
        name = city.name,
        time = time,
        amPm = amPm,
        subtitle = "$dow  ·  ${formatOffset(instant, city.zoneId, home)}",
        isDay = Solar.isDay(sun, city.lat, city.lon),
    )
}

fun homeTime(instant: Instant, home: HomeLocation, sun: Solar.SubSolarPoint, is24Hour: Boolean): CityTime {
    val local = instant.atZone(home.zoneId)
    val (time, amPm) = formatTime(local, is24Hour)
    val isDay = home.city?.let { Solar.isDay(sun, it.lat, it.lon) } ?: (local.hour in 6..17)
    return CityTime(home.name, time, amPm, local.format(homeDateFormatter).uppercase(Locale.ENGLISH), isDay)
}

@Composable
fun WorldClockScreen(
    instant: Instant,
    is24Hour: Boolean,
    home: HomeLocation,
    cities: List<City>,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val mask = remember { LandMask.load(context) }
    val sun = remember(instant) { Solar.subSolarPoint(instant) }
    val homeClock = homeTime(instant, home, sun, is24Hour)
    val clocks = cities.map { cityTime(instant, it, home.zoneId, sun, is24Hour) }
    val markers = cities.map { MapMarker(it.name, it.lat, it.lon, highlighted = false) } +
        listOfNotNull(home.city?.let { MapMarker(it.name, it.lat, it.lon, highlighted = true) })

    Column(modifier.fillMaxSize().padding(start = 28.dp, end = 28.dp, top = 22.dp, bottom = 10.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Top) {
            Row(horizontalArrangement = Arrangement.spacedBy(22.dp)) {
                clocks.forEach { SmallCityClock(it) }
            }
            Spacer(Modifier.weight(1f))
            HomeClock(homeClock)
        }
        Spacer(Modifier.height(6.dp))
        DotMap(mask, sun, markers, Modifier.fillMaxWidth().weight(1f))
    }
}

private fun style(size: TextUnit, color: Color, weight: FontWeight = FontWeight.ExtraBold, spacing: TextUnit = 0.sp) =
    TextStyle(fontFamily = Nunito, fontWeight = weight, fontSize = size, color = color, letterSpacing = spacing)

@Composable
private fun CityHeader(name: String, isDay: Boolean, size: TextUnit, color: Color) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(
            name,
            style = style(size, color, FontWeight.Bold),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1f, fill = false),
        )
        Spacer(Modifier.width(4.dp))
        SunMoonIcon(isDay, size = (size.value * 0.95f).dp)
    }
}

@Composable
private fun SmallCityClock(c: CityTime) {
    Column(Modifier.width(104.dp)) {
        CityHeader(c.name, c.isDay, 11.sp, StandbyColors.Digit)
        Row(verticalAlignment = Alignment.Bottom) {
            Text(c.time, style = style(26.sp, StandbyColors.Digit))
            if (c.amPm != null) {
                Text(
                    c.amPm,
                    modifier = Modifier.padding(start = 3.dp, bottom = 5.dp),
                    style = style(9.sp, StandbyColors.Secondary),
                )
            }
        }
        Text(c.subtitle, style = style(8.sp, StandbyColors.Tertiary, FontWeight.Bold, 0.6.sp))
    }
}

@Composable
private fun HomeClock(c: CityTime) {
    Column {
        CityHeader(c.name, c.isDay, 14.sp, StandbyColors.Accent)
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(c.time, style = style(50.sp, StandbyColors.Digit))
            Column(Modifier.padding(start = 8.dp)) {
                if (c.amPm != null) Text(c.amPm, style = style(18.sp, StandbyColors.Accent))
                Text(c.subtitle, style = style(8.sp, StandbyColors.Tertiary, FontWeight.Bold, 0.6.sp))
            }
        }
    }
}
