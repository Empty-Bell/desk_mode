package com.example.standbyclock

import com.example.standbyclock.core.world.CityCatalog
import com.example.standbyclock.core.world.Solar
import com.example.standbyclock.ui.world.formatOffset
import java.time.Instant
import java.time.ZoneId
import java.time.ZonedDateTime
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class WorldMathTest {
    private val seoul = ZoneId.of("Asia/Seoul")

    @Test fun subSolarPointAtMarchEquinoxNoonUtc() {
        val sun = Solar.subSolarPoint(Instant.parse("2026-03-20T12:00:00Z"))
        assertEquals(0.0, sun.lat, 0.5)
        assertEquals(0.0, sun.lon, 2.5) // equation of time ≈ -7 min ≈ 1.8°
    }

    @Test fun juneSolsticeDeclination() {
        val sun = Solar.subSolarPoint(Instant.parse("2026-06-21T12:00:00Z"))
        assertEquals(23.44, sun.lat, 0.3)
    }

    @Test fun dayNightForReferenceScreenshot() {
        // Thu Oct 29 2026, 16:38 in Seoul (07:38 UTC).
        val instant = ZonedDateTime.of(2026, 10, 29, 16, 38, 0, 0, seoul).toInstant()
        val sun = Solar.subSolarPoint(instant)
        fun day(id: String) = CityCatalog.byId(id)!!.let { Solar.isDay(sun, it.lat, it.lon) }
        assertTrue(day("seoul"))
        assertTrue(day("london"))
        assertTrue(day("paris"))
        assertFalse(day("new_york")) // 03:38 local
    }

    @Test fun offsetsRelativeToSeoul() {
        val oct = ZonedDateTime.of(2026, 10, 29, 16, 38, 0, 0, seoul).toInstant()
        assertEquals("-13H", formatOffset(oct, ZoneId.of("America/New_York"), seoul))
        assertEquals("-9H", formatOffset(oct, ZoneId.of("Europe/London"), seoul))
        assertEquals("-8H", formatOffset(oct, ZoneId.of("Europe/Paris"), seoul))
        assertEquals("-3.5H", formatOffset(oct, ZoneId.of("Asia/Kolkata"), seoul))
        assertEquals("+0H", formatOffset(oct, seoul, seoul))
        assertEquals("+2H", formatOffset(oct, ZoneId.of("Australia/Sydney"), seoul))
        // After US/EU DST ends the gap widens.
        val dec = ZonedDateTime.of(2026, 12, 1, 12, 0, 0, 0, seoul).toInstant()
        assertEquals("-14H", formatOffset(dec, ZoneId.of("America/New_York"), seoul))
    }

    @Test fun homeCityFromSystemZone() {
        assertEquals("seoul", CityCatalog.forZone(seoul)?.id)
        assertEquals("tokyo", CityCatalog.forZone(ZoneId.of("Asia/Tokyo"))?.id)
    }
}
