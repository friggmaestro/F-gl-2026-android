package ax.foglo.tidtabell2026.widget

import java.util.Calendar

data class DepartureInfo(
    val routeKey: String,
    val fromName: String,
    val toName: String,
    val time: String,
    val arrivalTime: String,
    val minutesUntil: Int,
    val isFuelDay: Boolean,
    val isBookingRequired: Boolean,
    val bookingNote: String?,
    val isTomorrow: Boolean
)

object TimetableCalculator {

    private val WEEKDAY_DEGERBY_LOW = listOf("06:30","07:45","09:15","10:45","12:15","14:05","15:35","17:35","19:45","21:05","23:25")
    private val WEEKDAY_SVINO_LOW = listOf("07:10","08:30","10:00","11:30","13:20","14:50","16:55","18:15","20:25","21:45","00:05")
    private val SATURDAY_DEGERBY_LOW = listOf("06:15","09:15","10:45","12:15","14:05","15:35","17:35","21:05","23:25")
    private val SATURDAY_SVINO_LOW = listOf("06:55","10:00","11:30","13:20","14:50","16:55","18:15","21:45","00:05")
    private val SUNDAY_DEGERBY_LOW = listOf("06:30","10:45","12:15","15:35","17:35","19:45","21:05","23:25")
    private val SUNDAY_SVINO_LOW = listOf("07:10","11:30","14:50","16:55","18:15","20:25","21:45","00:05")

    private val WEEKDAY_DEGERBY_HIGH = listOf("06:30","07:45","09:15","10:45","12:15","14:05","15:35","17:35","19:45","21:05","23:25")
    private val WEEKDAY_SVINO_HIGH = listOf("07:10","08:30","10:00","11:30","13:20","14:50","16:55","18:15","20:25","21:45","00:05")
    private val SATURDAY_DEGERBY_HIGH = listOf("06:15","07:45","09:15","10:45","12:15","15:35","17:35","21:05","23:25")
    private val SATURDAY_SVINO_HIGH = listOf("07:10","08:30","10:00","11:30","14:50","16:55","18:15","21:45","00:05")
    private val SUNDAY_DEGERBY_HIGH = listOf("06:30","10:45","12:15","14:05","15:35","17:35","19:45","21:05","23:25")
    private val SUNDAY_SVINO_HIGH = listOf("07:10","11:30","13:20","14:50","16:55","18:15","20:25","21:45","00:05")

    private fun isHighSeason(cal: Calendar): Boolean {
        val month = cal.get(Calendar.MONTH) // 0-indexed: 5 = June, 6 = July, 7 = August
        return month in 5..7
    }

    private fun getDailyDepartures(routeKey: String, cal: Calendar): List<String> {
        val high = isHighSeason(cal)
        val dayOfWeek = cal.get(Calendar.DAY_OF_WEEK) // 1 = Sunday, 2 = Monday, 7 = Saturday

        return if (routeKey == "degerby-svino") {
            when {
                high -> when (dayOfWeek) {
                    Calendar.SUNDAY -> SUNDAY_DEGERBY_HIGH
                    Calendar.SATURDAY -> SATURDAY_DEGERBY_HIGH
                    else -> WEEKDAY_DEGERBY_HIGH
                }
                else -> when (dayOfWeek) {
                    Calendar.SUNDAY -> SUNDAY_DEGERBY_LOW
                    Calendar.SATURDAY -> SATURDAY_DEGERBY_LOW
                    else -> WEEKDAY_DEGERBY_LOW
                }
            }
        } else {
            when {
                high -> when (dayOfWeek) {
                    Calendar.SUNDAY -> SUNDAY_SVINO_HIGH
                    Calendar.SATURDAY -> SATURDAY_SVINO_HIGH
                    else -> WEEKDAY_SVINO_HIGH
                }
                else -> when (dayOfWeek) {
                    Calendar.SUNDAY -> SUNDAY_SVINO_LOW
                    Calendar.SATURDAY -> SATURDAY_SVINO_LOW
                    else -> WEEKDAY_SVINO_LOW
                }
            }
        }
    }

    private fun calculateArrivalTime(depTime: String): String {
        val parts = depTime.split(":")
        val h = parts[0].toInt()
        val m = parts[1].toInt()
        var totalMin = h * 60 + m + 35
        if (totalMin >= 1440) totalMin -= 1440
        val arrH = totalMin / 60
        val arrM = totalMin % 60
        return String.format("%02d:%02d", arrH, arrM)
    }

    private fun timeToMinutes(t: String): Int {
        val parts = t.split(":")
        val h = parts[0].toInt()
        val m = parts[1].toInt()
        return if (h < 4) (h + 24) * 60 + m else h * 60 + m
    }

    fun getNextDeparture(routeKey: String, now: Calendar = Calendar.getInstance()): DepartureInfo? {
        val currentH = now.get(Calendar.HOUR_OF_DAY)
        val currentM = now.get(Calendar.MINUTE)
        val currentTotal = if (currentH < 4) (currentH + 24) * 60 + currentM else currentH * 60 + currentM

        val operationalCal = now.clone() as Calendar
        if (currentH < 4) {
            operationalCal.add(Calendar.DAY_OF_YEAR, -1)
        }

        val todayDeps = getDailyDepartures(routeKey, operationalCal)
        val nextToday = todayDeps.firstOrNull { timeToMinutes(it) > currentTotal }

        val isTomorrow: Boolean
        val depTime: String
        val depCal: Calendar

        if (nextToday != null) {
            depTime = nextToday
            depCal = operationalCal
            isTomorrow = false
        } else {
            val tomorrowCal = operationalCal.clone() as Calendar
            tomorrowCal.add(Calendar.DAY_OF_YEAR, 1)
            val tomorrowDeps = getDailyDepartures(routeKey, tomorrowCal)
            if (tomorrowDeps.isEmpty()) return null
            depTime = tomorrowDeps.first()
            depCal = tomorrowCal
            isTomorrow = true
        }

        val depMinutes = timeToMinutes(depTime)
        val diffMinutes = if (isTomorrow) {
            (24 * 60 - currentTotal) + (if (depTime.startsWith("00:")) 0 else timeToMinutes(depTime) - 4 * 60)
        } else {
            depMinutes - currentTotal
        }

        val dayOfWeek = depCal.get(Calendar.DAY_OF_WEEK)
        val isHigh = isHighSeason(depCal)
        val isFuel = (depTime == "11:15") && ((isHigh && (dayOfWeek == Calendar.MONDAY || dayOfWeek == Calendar.THURSDAY)) || (!isHigh && dayOfWeek == Calendar.THURSDAY))

        var isBooking = false
        var bookingNote: String? = null

        if (depTime in listOf("22:25", "23:00", "23:25", "00:05")) {
            isBooking = true
            bookingNote = "Bokas senast 21:30"
        } else if (dayOfWeek == Calendar.SUNDAY && depTime in listOf("06:30", "07:10")) {
            isBooking = true
            bookingNote = "Bokas dagen före"
        } else if (dayOfWeek == Calendar.SATURDAY && depTime in listOf("06:15", "06:55")) {
            isBooking = true
            bookingNote = "Bokas dagen före"
        }

        val from = if (routeKey == "degerby-svino") "Degerby" else "Svinö"
        val to = if (routeKey == "degerby-svino") "Svinö" else "Degerby"

        return DepartureInfo(
            routeKey = routeKey,
            fromName = from,
            toName = to,
            time = depTime,
            arrivalTime = calculateArrivalTime(depTime),
            minutesUntil = diffMinutes.coerceAtLeast(0),
            isFuelDay = isFuel,
            isBookingRequired = isBooking,
            bookingNote = bookingNote,
            isTomorrow = isTomorrow
        )
    }
}
