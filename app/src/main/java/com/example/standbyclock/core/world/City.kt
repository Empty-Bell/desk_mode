package com.example.standbyclock.core.world

import java.time.ZoneId

/** A city that can be shown on the world clock. [id] is stable and used in preferences. */
data class City(
    val id: String,
    val name: String,
    val zoneId: ZoneId,
    val lat: Double,
    val lon: Double,
)

/** Built-in city catalog (no network). Coordinates are approximate city centres. */
object CityCatalog {
    private fun c(id: String, name: String, zone: String, lat: Double, lon: Double) =
        City(id, name, ZoneId.of(zone), lat, lon)

    val all: List<City> = listOf(
        // Asia / Oceania
        c("seoul", "Seoul", "Asia/Seoul", 37.57, 126.98),
        c("tokyo", "Tokyo", "Asia/Tokyo", 35.68, 139.69),
        c("beijing", "Beijing", "Asia/Shanghai", 39.90, 116.40),
        c("shanghai", "Shanghai", "Asia/Shanghai", 31.23, 121.47),
        c("hong_kong", "Hong Kong", "Asia/Hong_Kong", 22.32, 114.17),
        c("taipei", "Taipei", "Asia/Taipei", 25.03, 121.57),
        c("manila", "Manila", "Asia/Manila", 14.60, 120.98),
        c("ho_chi_minh", "Ho Chi Minh", "Asia/Ho_Chi_Minh", 10.82, 106.63),
        c("bangkok", "Bangkok", "Asia/Bangkok", 13.76, 100.50),
        c("singapore", "Singapore", "Asia/Singapore", 1.35, 103.82),
        c("jakarta", "Jakarta", "Asia/Jakarta", -6.21, 106.85),
        c("new_delhi", "New Delhi", "Asia/Kolkata", 28.61, 77.21),
        c("mumbai", "Mumbai", "Asia/Kolkata", 19.08, 72.88),
        c("dubai", "Dubai", "Asia/Dubai", 25.20, 55.27),
        c("sydney", "Sydney", "Australia/Sydney", -33.87, 151.21),
        c("melbourne", "Melbourne", "Australia/Melbourne", -37.81, 144.96),
        c("perth", "Perth", "Australia/Perth", -31.95, 115.86),
        c("auckland", "Auckland", "Pacific/Auckland", -36.85, 174.76),
        // Europe / Africa
        c("istanbul", "Istanbul", "Europe/Istanbul", 41.01, 28.98),
        c("moscow", "Moscow", "Europe/Moscow", 55.76, 37.62),
        c("athens", "Athens", "Europe/Athens", 37.98, 23.73),
        c("berlin", "Berlin", "Europe/Berlin", 52.52, 13.40),
        c("rome", "Rome", "Europe/Rome", 41.90, 12.50),
        c("zurich", "Zurich", "Europe/Zurich", 47.38, 8.54),
        c("amsterdam", "Amsterdam", "Europe/Amsterdam", 52.37, 4.90),
        c("paris", "Paris", "Europe/Paris", 48.86, 2.35),
        c("madrid", "Madrid", "Europe/Madrid", 40.42, -3.70),
        c("london", "London", "Europe/London", 51.51, -0.13),
        c("stockholm", "Stockholm", "Europe/Stockholm", 59.33, 18.07),
        c("reykjavik", "Reykjavik", "Atlantic/Reykjavik", 64.15, -21.94),
        c("cairo", "Cairo", "Africa/Cairo", 30.04, 31.24),
        c("nairobi", "Nairobi", "Africa/Nairobi", -1.29, 36.82),
        c("lagos", "Lagos", "Africa/Lagos", 6.52, 3.38),
        c("johannesburg", "Johannesburg", "Africa/Johannesburg", -26.20, 28.05),
        // Americas
        c("new_york", "New York", "America/New_York", 40.71, -74.01),
        c("toronto", "Toronto", "America/Toronto", 43.65, -79.38),
        c("chicago", "Chicago", "America/Chicago", 41.88, -87.63),
        c("denver", "Denver", "America/Denver", 39.74, -104.99),
        c("los_angeles", "Los Angeles", "America/Los_Angeles", 34.05, -118.24),
        c("san_francisco", "San Francisco", "America/Los_Angeles", 37.77, -122.42),
        c("seattle", "Seattle", "America/Los_Angeles", 47.61, -122.33),
        c("vancouver", "Vancouver", "America/Vancouver", 49.28, -123.12),
        c("anchorage", "Anchorage", "America/Anchorage", 61.22, -149.90),
        c("honolulu", "Honolulu", "Pacific/Honolulu", 21.31, -157.86),
        c("mexico_city", "Mexico City", "America/Mexico_City", 19.43, -99.13),
        c("bogota", "Bogota", "America/Bogota", 4.71, -74.07),
        c("lima", "Lima", "America/Lima", -12.05, -77.04),
        c("sao_paulo", "Sao Paulo", "America/Sao_Paulo", -23.55, -46.63),
        c("buenos_aires", "Buenos Aires", "America/Argentina/Buenos_Aires", -34.60, -58.38),
    )

    private val byId = all.associateBy { it.id }

    val defaultWorldCities: List<String> = listOf("new_york", "london", "paris")
    const val DEFAULT_HOME_ID = "seoul"

    fun byId(id: String): City? = byId[id]

    /**
     * City used as "home" when it follows the system time zone: an exact zone match,
     * then any catalog city whose zone has the same rules right now, else null.
     */
    fun forZone(zone: ZoneId): City? {
        all.firstOrNull { it.zoneId == zone }?.let { return it }
        val rules = zone.rules
        return all.firstOrNull { it.zoneId.rules == rules }
    }
}
