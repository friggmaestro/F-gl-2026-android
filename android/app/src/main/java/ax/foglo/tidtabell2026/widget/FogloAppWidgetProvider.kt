package ax.foglo.tidtabell2026.widget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import ax.foglo.tidtabell2026.MainActivity
import ax.foglo.tidtabell2026.R

class FogloAppWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_AUTO_UPDATE = "ax.foglo.tidtabell2026.ACTION_AUTO_UPDATE"

        fun updateAppWidget(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int) {
            try {
                val views = RemoteViews(context.packageName, R.layout.widget_foglo_departures)

                val degerbyNext = try { TimetableCalculator.getNextDeparture("degerby-svino") } catch (e: Exception) { null }
                val svinoNext = try { TimetableCalculator.getNextDeparture("svino-degerby") } catch (e: Exception) { null }

                // Collect available departures and sort them so the nearest departure is ALWAYS ON TOP (Section 1)
                val departures = listOfNotNull(degerbyNext, svinoNext).sortedBy { it.minutesUntil }

                val topDep = departures.getOrNull(0)
                val bottomDep = departures.getOrNull(1)

                // ------------------- TOP SECTION (NEAREST DEPARTURE) -------------------
                if (topDep != null) {
                    val headerTitle = if (topDep.routeKey == "degerby-svino") "Från Degerby" else "Från Svinö"
                    views.setTextViewText(R.id.tv_sec1_header, headerTitle)
                    views.setTextViewText(R.id.tv_card1_time, topDep.time)
                    views.setTextViewText(R.id.tv_card1_arr_time, topDep.arrivalTime)

                    val countdown1 = if (topDep.minutesUntil <= 0) "Avgår nu" else if (topDep.minutesUntil < 60) "om ${topDep.minutesUntil}m" else "om ${topDep.minutesUntil / 60}h ${topDep.minutesUntil % 60}m"
                    views.setTextViewText(R.id.tv_sec1_countdown, countdown1)

                    // Badges and warning notes
                    if (topDep.isFuelDay) {
                        views.setViewVisibility(R.id.tv_card1_badge, View.VISIBLE)
                        views.setTextViewText(R.id.tv_card1_badge, "BRÄNSLE")
                        views.setViewVisibility(R.id.tv_card1_booking_note, View.VISIBLE)
                        views.setTextViewText(R.id.tv_card1_booking_note, "Bränsletur (max 20 passagerare)")
                    } else if (topDep.isBookingRequired) {
                        views.setViewVisibility(R.id.tv_card1_badge, View.VISIBLE)
                        views.setTextViewText(R.id.tv_card1_badge, "BOKAS")
                        if (topDep.bookingNote != null) {
                            views.setViewVisibility(R.id.tv_card1_booking_note, View.VISIBLE)
                            views.setTextViewText(R.id.tv_card1_booking_note, topDep.bookingNote)
                        } else {
                            views.setViewVisibility(R.id.tv_card1_booking_note, View.GONE)
                        }
                    } else {
                        views.setViewVisibility(R.id.tv_card1_badge, View.GONE)
                        views.setViewVisibility(R.id.tv_card1_booking_note, View.GONE)
                    }
                    views.setViewVisibility(R.id.section_1, View.VISIBLE)
                }

                // ------------------- BOTTOM SECTION (SECOND DEPARTURE) -------------------
                if (bottomDep != null) {
                    val headerTitle = if (bottomDep.routeKey == "degerby-svino") "Från Degerby" else "Från Svinö"
                    views.setTextViewText(R.id.tv_sec2_header, headerTitle)
                    views.setTextViewText(R.id.tv_card2_time, bottomDep.time)
                    views.setTextViewText(R.id.tv_card2_arr_time, bottomDep.arrivalTime)

                    val countdown2 = if (bottomDep.minutesUntil <= 0) "Avgår nu" else if (bottomDep.minutesUntil < 60) "om ${bottomDep.minutesUntil}m" else "om ${bottomDep.minutesUntil / 60}h ${bottomDep.minutesUntil % 60}m"
                    views.setTextViewText(R.id.tv_sec2_countdown, countdown2)

                    // Badges and warning notes
                    if (bottomDep.isFuelDay) {
                        views.setViewVisibility(R.id.tv_card2_badge, View.VISIBLE)
                        views.setTextViewText(R.id.tv_card2_badge, "BRÄNSLE")
                        views.setViewVisibility(R.id.tv_card2_booking_note, View.VISIBLE)
                        views.setTextViewText(R.id.tv_card2_booking_note, "Bränsletur (max 20 passagerare)")
                    } else if (bottomDep.isBookingRequired) {
                        views.setViewVisibility(R.id.tv_card2_badge, View.VISIBLE)
                        views.setTextViewText(R.id.tv_card2_badge, "BOKAS")
                        if (bottomDep.bookingNote != null) {
                            views.setViewVisibility(R.id.tv_card2_booking_note, View.VISIBLE)
                            views.setTextViewText(R.id.tv_card2_booking_note, bottomDep.bookingNote)
                        } else {
                            views.setViewVisibility(R.id.tv_card2_booking_note, View.GONE)
                        }
                    } else {
                        views.setViewVisibility(R.id.tv_card2_badge, View.GONE)
                        views.setViewVisibility(R.id.tv_card2_booking_note, View.GONE)
                    }
                    views.setViewVisibility(R.id.section_2, View.VISIBLE)
                }

                // Click anywhere on widget launches MainActivity
                val launchIntent = Intent(context, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                }
                val pendingIntent = PendingIntent.getActivity(
                    context,
                    0,
                    launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_container, pendingIntent)

                appWidgetManager.updateAppWidget(appWidgetId, views)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
        scheduleNextUpdate(context)
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        try {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val thisAppWidget = ComponentName(context.packageName, FogloAppWidgetProvider::class.java.name)
            val appWidgetIds = appWidgetManager.getAppWidgetIds(thisAppWidget)
            if (appWidgetIds != null && appWidgetIds.isNotEmpty()) {
                onUpdate(context, appWidgetManager, appWidgetIds)
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun scheduleNextUpdate(context: Context) {
        try {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val intent = Intent(context, FogloAppWidgetProvider::class.java).apply {
                action = ACTION_AUTO_UPDATE
            }
            val pendingIntent = PendingIntent.getBroadcast(
                context,
                1001,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            // Schedule next update in 60 seconds
            val triggerAtMillis = SystemClock.elapsedRealtime() + 60_000
            try {
                alarmManager.setExactAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME, triggerAtMillis, pendingIntent)
            } catch (e: SecurityException) {
                alarmManager.set(AlarmManager.ELAPSED_REALTIME, triggerAtMillis, pendingIntent)
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }
}
