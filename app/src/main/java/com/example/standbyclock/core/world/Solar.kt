package com.example.standbyclock.core.world

import java.time.Instant
import kotlin.math.PI
import kotlin.math.asin
import kotlin.math.cos
import kotlin.math.sin

/**
 * Sun position from the NOAA low-precision formulas (accuracy well under 1°, plenty
 * for a dot map). Everything is computed on-device from the current instant.
 */
object Solar {
    private const val DEG = PI / 180.0

    /** Latitude/longitude (degrees) of the point where the sun is directly overhead. */
    data class SubSolarPoint(val lat: Double, val lon: Double)

    fun subSolarPoint(instant: Instant): SubSolarPoint {
        val epochDay = instant.epochSecond / 86_400.0
        // Days since J2000.0 (2000-01-01 12:00 UTC).
        val d = epochDay - 10_957.5
        val g = Math.toRadians(norm360(357.529 + 0.98560028 * d)) // mean anomaly
        val q = norm360(280.459 + 0.98564736 * d) // mean longitude
        val l = Math.toRadians(norm360(q + 1.915 * sin(g) + 0.020 * sin(2 * g))) // ecliptic longitude
        val e = Math.toRadians(23.439 - 0.00000036 * d) // obliquity
        val declination = asin(sin(e) * sin(l))
        val ra = kotlin.math.atan2(cos(e) * sin(l), cos(l)) / DEG
        // Equation of time in minutes.
        var eqTime = (q - norm360(ra)) * 4.0
        if (eqTime > 720) eqTime -= 1440
        if (eqTime < -720) eqTime += 1440
        val utcMinutes = (instant.epochSecond % 86_400) / 60.0
        val lon = -(utcMinutes - 720.0 + eqTime) / 4.0
        return SubSolarPoint(declination / DEG, norm180(lon))
    }

    /** Sun elevation in degrees above the horizon at the given point. */
    fun elevation(sun: SubSolarPoint, lat: Double, lon: Double): Double {
        val phi = lat * DEG
        val dec = sun.lat * DEG
        val h = (lon - sun.lon) * DEG
        return asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(h)) / DEG
    }

    /** Daytime = sun's upper limb above the horizon (standard sunrise/sunset definition). */
    fun isDay(sun: SubSolarPoint, lat: Double, lon: Double): Boolean = elevation(sun, lat, lon) > -0.833

    /**
     * 0 (night) .. 1 (day) for the dot map. The ramp spans civil + nautical twilight
     * (-12° .. +4°) with smoothstep, giving a soft terminator band.
     */
    fun daylight(elevationDeg: Double): Float {
        val t = ((elevationDeg + 12.0) / 16.0).coerceIn(0.0, 1.0)
        return (t * t * (3 - 2 * t)).toFloat()
    }

    private fun norm360(x: Double) = ((x % 360.0) + 360.0) % 360.0
    private fun norm180(x: Double): Double {
        val n = norm360(x + 180.0) - 180.0
        return n
    }
}
