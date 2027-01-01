package ax.foglo.tidtabell2026.widget

import java.util.Calendar
import java.util.Locale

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

    private data class ExceptionDay(
        val isSundaySchedule: Boolean,
        val degerby: List<String>,
        val svino: List<String>
    )

    // Vinterturlista 2027 (1/1–31/5 och 1/9–31/12 2027)
    private val WEEKDAY_DEGERBY_LOW = listOf("06:30","07:45","08:55","10:10","12:00","13:55","15:05","16:15","17:30","19:55","21:05","23:30")
    private val WEEKDAY_SVINO_LOW = listOf("07:10","08:20","09:30","10:45","13:15","14:30","15:40","16:55","18:05","20:30","21:40","00:05")
    private val SATURDAY_DEGERBY_LOW = listOf("06:15","08:55","10:10","12:00","15:05","16:15","17:30","21:05","23:30")
    private val SATURDAY_SVINO_LOW = listOf("06:50","09:30","10:45","13:15","15:40","16:55","19:05","21:40","00:05")
    private val SUNDAY_DEGERBY_LOW = listOf("06:30","10:10","12:00","15:05","16:15","18:30","21:05","23:30")
    private val SUNDAY_SVINO_LOW = listOf("07:10","10:45","13:15","15:40","16:55","19:05","21:40","00:05")

    // Sommarturlista 2027 (1/6–31/8 2027)
    private val WEEKDAY_DEGERBY_HIGH = listOf("06:30","07:45","08:55","10:10","12:00","13:55","15:05","16:15","17:30","19:55","21:05","23:30")
    private val WEEKDAY_SVINO_HIGH = listOf("07:10","08:20","09:30","10:45","13:15","14:30","15:40","16:55","18:05","20:30","21:40","00:05")
    private val SATURDAY_DEGERBY_HIGH = listOf("06:15","07:45","08:55","10:10","12:00","15:05","16:15","17:30","21:05","23:30")
    private val SATURDAY_SVINO_HIGH = listOf("06:50","08:20","09:30","10:45","13:15","15:40","16:55","19:05","21:40","00:05")
    private val SUNDAY_DEGERBY_HIGH = listOf("06:30","10:10","12:00","13:55","15:05","16:15","18:30","19:55","21:05","23:30")
    private val SUNDAY_SVINO_HIGH = listOf("07:10","10:45","13:15","14:30","15:40","16:55","19:05","20:30","21:40","00:05")

    private fun fromTime(schedule: List<String>, time: String): List<String> =
        schedule.filter { it >= time }

    private fun toTime(schedule: List<String>, time: String): List<String> =
        schedule.filter { it <= time }

    private fun withSummerLateDegerby(schedule: List<String>): List<String> =
        schedule.filter { it != "23:30" } + listOf("22:55", "00:15")

    private fun withSummerLateSvino(schedule: List<String>): List<String> =
        schedule.filter { it != "00:05" } + listOf("23:35", "00:55")

    private fun withEarlyMorningDegerby(schedule: List<String>): List<String> =
        schedule.mapIndexed { idx, t -> if (idx == 0 && (t == "06:30" || t == "06:15")) "06:00" else t }

    private val SUMMER_WEEK_WEEKDAY_DEGERBY = withSummerLateDegerby(withEarlyMorningDegerby(WEEKDAY_DEGERBY_HIGH))
    private val SUMMER_WEEK_WEEKDAY_SVINO = withSummerLateSvino(WEEKDAY_SVINO_HIGH)

    // Samtliga 15 datumavvikelser för 2027 (inkl. 1/1 2028)
    private val EXCEPTIONS: Map<String, ExceptionDay> = mapOf(
        // 1/1 2027: Inleds 10:10 från Degerby, därefter söndagstrafik
        "2027-01-01" to ExceptionDay(
            isSundaySchedule = true,
            degerby = fromTime(SUNDAY_DEGERBY_LOW, "10:10"),
            svino = fromTime(SUNDAY_SVINO_LOW, "10:45") + "00:05"
        ),
        // 6/1 2027: Söndagstrafik
        "2027-01-06" to ExceptionDay(true, SUNDAY_DEGERBY_LOW, SUNDAY_SVINO_LOW),
        // 26/3 2027 (Långfredag): Söndagstrafik
        "2027-03-26" to ExceptionDay(true, SUNDAY_DEGERBY_LOW, SUNDAY_SVINO_LOW),
        // 29/3 2027 (Annandag påsk): Söndagstrafik
        "2027-03-29" to ExceptionDay(true, SUNDAY_DEGERBY_LOW, SUNDAY_SVINO_LOW),
        // 26/6 2027 (Midsommardagen): Söndagstrafik (Sommar)
        "2027-06-26" to ExceptionDay(true, SUNDAY_DEGERBY_HIGH, SUNDAY_SVINO_HIGH),

        // Sommarveckan 3/7–12/7 2027 (strikt efter datum)
        "2027-07-03" to ExceptionDay(
            isSundaySchedule = false,
            degerby = withSummerLateDegerby(SATURDAY_DEGERBY_HIGH),
            svino = withSummerLateSvino(SATURDAY_SVINO_HIGH)
        ),
        "2027-07-04" to ExceptionDay(
            isSundaySchedule = true,
            degerby = withSummerLateDegerby(withEarlyMorningDegerby(SUNDAY_DEGERBY_HIGH)),
            svino = withSummerLateSvino(SUNDAY_SVINO_HIGH)
        ),
        "2027-07-05" to ExceptionDay(false, SUMMER_WEEK_WEEKDAY_DEGERBY, SUMMER_WEEK_WEEKDAY_SVINO),
        "2027-07-06" to ExceptionDay(false, SUMMER_WEEK_WEEKDAY_DEGERBY, SUMMER_WEEK_WEEKDAY_SVINO),
        "2027-07-07" to ExceptionDay(false, SUMMER_WEEK_WEEKDAY_DEGERBY, SUMMER_WEEK_WEEKDAY_SVINO),
        "2027-07-08" to ExceptionDay(false, SUMMER_WEEK_WEEKDAY_DEGERBY, SUMMER_WEEK_WEEKDAY_SVINO),
        "2027-07-09" to ExceptionDay(false, SUMMER_WEEK_WEEKDAY_DEGERBY, SUMMER_WEEK_WEEKDAY_SVINO),
        "2027-07-10" to ExceptionDay(
            isSundaySchedule = false,
            degerby = withSummerLateDegerby(withEarlyMorningDegerby(SATURDAY_DEGERBY_HIGH)),
            svino = withSummerLateSvino(SATURDAY_SVINO_HIGH)
        ),
        "2027-07-11" to ExceptionDay(
            isSundaySchedule = true,
            degerby = withSummerLateDegerby(withEarlyMorningDegerby(SUNDAY_DEGERBY_HIGH)),
            svino = withSummerLateSvino(SUNDAY_SVINO_HIGH)
        ),
        "2027-07-12" to ExceptionDay(
            isSundaySchedule = false,
            degerby = listOf("06:00","07:45","08:55","09:15","10:10","12:00","13:55","15:05","16:15","17:30","19:55","21:05","23:30"),
            svino = listOf("07:10","08:20","09:30","10:00","10:45","13:15","14:30","15:40","16:55","18:05","20:30","21:40","00:05")
        ),

        // 6/11 2027 (Alla helgons dag): Söndagstrafik
        "2027-11-06" to ExceptionDay(true, SUNDAY_DEGERBY_LOW, SUNDAY_SVINO_LOW),
        // 6/12 2027 (Självständighetsdagen): Söndagstrafik
        "2027-12-06" to ExceptionDay(true, SUNDAY_DEGERBY_LOW, SUNDAY_SVINO_LOW),
        // 24/12 2027 (Julafton): Avslutas 16:55 från Svinö + beställningsturer 22:25 D / 23:00 S
        "2027-12-24" to ExceptionDay(
            isSundaySchedule = false,
            degerby = toTime(WEEKDAY_DEGERBY_LOW, "16:15") + "22:25",
            svino = toTime(WEEKDAY_SVINO_LOW, "16:55").filter { it != "00:05" } + "23:00"
        ),
        // 25/12 2027 (Juldagen): Inleds 12:00 från Degerby, därefter söndagstrafik
        "2027-12-25" to ExceptionDay(
            isSundaySchedule = true,
            degerby = fromTime(SUNDAY_DEGERBY_LOW, "12:00"),
            svino = fromTime(SUNDAY_SVINO_LOW, "13:15") + "00:05"
        ),
        // 26/12 2027 (Annandag jul): Inleds 10:10 från Degerby, därefter söndagstrafik
        "2027-12-26" to ExceptionDay(
            isSundaySchedule = true,
            degerby = fromTime(SUNDAY_DEGERBY_LOW, "10:10"),
            svino = fromTime(SUNDAY_SVINO_LOW, "10:45") + "00:05"
        ),
        // 31/12 2027 (Nyårsafton): Avslutas 20:30 från Svinö
        "2027-12-31" to ExceptionDay(
            isSundaySchedule = false,
            degerby = toTime(WEEKDAY_DEGERBY_LOW, "19:55"),
            svino = toTime(WEEKDAY_SVINO_LOW, "20:30").filter { it != "00:05" }
        ),
        // 1/1 2028 (Nyårsdagen): Inleds 10:10 från Degerby, därefter söndagstrafik
        "2028-01-01" to ExceptionDay(
            isSundaySchedule = true,
            degerby = fromTime(SUNDAY_DEGERBY_LOW, "10:10"),
            svino = fromTime(SUNDAY_SVINO_LOW, "10:45") + "00:05"
        )
    )

    private fun formatDateKey(cal: Calendar): String {
        val year = cal.get(Calendar.YEAR)
        val month = cal.get(Calendar.MONTH) + 1
        val day = cal.get(Calendar.DAY_OF_MONTH)
        return String.format(Locale.US, "%04d-%02d-%02d", year, month, day)
    }

    private fun isHighSeason(cal: Calendar): Boolean {
        val month = cal.get(Calendar.MONTH) // 0-indexed: 5 = June, 6 = July, 7 = August
        return month in 5..7
    }

    private fun getDailyDepartures(routeKey: String, cal: Calendar): List<String> {
        val exception = EXCEPTIONS[formatDateKey(cal)]
        if (exception != null) {
            return if (routeKey == "degerby-svino") exception.degerby else exception.svino
        }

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
        var totalMin = h * 60 + m + 30
        if (totalMin >= 1440) totalMin -= 1440
        val arrH = totalMin / 60
        val arrM = totalMin % 60
        return String.format(Locale.US, "%02d:%02d", arrH, arrM)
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
            (depMinutes + 1440) - currentTotal
        } else {
            depMinutes - currentTotal
        }

        val dayOfWeek = depCal.get(Calendar.DAY_OF_WEEK)
        val isHigh = isHighSeason(depCal)
        val exception = EXCEPTIONS[formatDateKey(depCal)]
        val isSundaySchedule = (dayOfWeek == Calendar.SUNDAY) || (exception?.isSundaySchedule == true)

        // B) Bränsletur endast Vinterturlista på torsdagar kl. 08:20 (Svinö) / 17:30 (Degerby)
        val isFuel = !isHigh && !isSundaySchedule && dayOfWeek == Calendar.THURSDAY && (depTime == "08:20" || depTime == "17:30")

        var isBooking = false
        var bookingNote: String? = null

        if (depTime in listOf("22:25", "23:00")) {
            isBooking = true
            bookingNote = "Bokas senast 23/12 21:30"
        } else if (!isHigh && depTime == "23:30") {
            // 1) Beställningstur senast kl. 21:30 samma dag (endast Vinterturlista)
            isBooking = true
            bookingNote = "Bokas senast 21:30"
        } else if (!isHigh && depTime == "00:05" && (isSundaySchedule || dayOfWeek != Calendar.FRIDAY)) {
            // 1) Gäller ej fredagar kl. 00:05 från Svinö
            isBooking = true
            bookingNote = "Bokas senast 21:30"
        } else if (isSundaySchedule && depTime in listOf("06:00", "06:30", "07:10")) {
            // 2) Beställningstur dagen före senast kl. 21:30
            isBooking = true
            bookingNote = "Bokas dagen före"
        } else if (!isSundaySchedule && dayOfWeek == Calendar.SATURDAY && (depTime in listOf("06:00", "06:15", "06:50") || (isHigh && depTime == "07:45"))) {
            // 2) Beställningstur dagen före senast kl. 21:30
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
