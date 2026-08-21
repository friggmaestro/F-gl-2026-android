package ax.foglo.tidtabell2026.widget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import ax.foglo.tidtabell2026.R

class FogloAppWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_AUTO_UPDATE = "ax.foglo.tidtabell2026.ACTION_AUTO_UPDATE"

        fun updateAppWidget(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int) {
            val views = RemoteViews(context.packageName, R.layout.widget_foglo_departures)

            val degerbyNext = TimetableCalculator.getNextDeparture("degerby-svino")
            val svinoNext = TimetableCalculator.getNextDeparture("svino-degerby")

            // Card 1: Degerby -> Svinö
            if (degerbyNext != null) {
                views.setTextViewText(R.id.tv_card1_title, "DEGERBY → SVINÖ")
                views.setTextViewText(R.id.tv_card1_time, degerbyNext.time)
                views.setTextViewText(R.id.tv_card1_arr_time, degerbyNext.arrivalTime)

                val countdown1 = if (degerbyNext.minutesUntil <= 0) "Avgår nu" else if (degerbyNext.minutesUntil < 60) "om ${degerbyNext.minutesUntil}m" else "om ${degerbyNext.minutesUntil / 60}h ${degerbyNext.minutesUntil % 60}m"
                views.setTextViewText(R.id.tv_card1_countdown, countdown1)

                if (degerbyNext.bookingNote != null) {
                    views.setViewVisibility(R.id.tv_card1_booking, View.VISIBLE)
                    views.setTextViewText(R.id.tv_card1_booking, degerbyNext.bookingNote)
                } else if (degerbyNext.isFuelDay) {
                    views.setViewVisibility(R.id.tv_card1_booking, View.VISIBLE)
                    views.setTextViewText(R.id.tv_card1_booking, "Bränsletur (max 20 passagerare)")
                } else {
                    views.setViewVisibility(R.id.tv_card1_booking, View.GONE)
                }
            }

            // Card 2: Svinö -> Degerby
            if (svinoNext != null) {
                views.setTextViewText(R.id.tv_card2_title, "SVINÖ → DEGERBY")
                views.setTextViewText(R.id.tv_card2_time, svinoNext.time)
                views.setTextViewText(R.id.tv_card2_arr_time, svinoNext.arrivalTime)

                val countdown2 = if (svinoNext.minutesUntil <= 0) "Avgår nu" else if (svinoNext.minutesUntil < 60) "om ${svinoNext.minutesUntil}m" else "om ${svinoNext.minutesUntil / 60}h ${svinoNext.minutesUntil % 60}m"
                views.setTextViewText(R.id.tv_card2_countdown, countdown2)

                if (svinoNext.bookingNote != null) {
                    views.setViewVisibility(R.id.tv_card2_booking, View.VISIBLE)
                    views.setTextViewText(R.id.tv_card2_booking, svinoNext.bookingNote)
                } else if (svinoNext.isFuelDay) {
                    views.setViewVisibility(R.id.tv_card2_booking, View.VISIBLE)
                    views.setTextViewText(R.id.tv_card2_booking, "Bränsletur (max 20 passagerare)")
                } else {
                    views.setViewVisibility(R.id.tv_card2_booking, View.GONE)
                }
            }

            // Click opens the App
            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: Intent(Intent.ACTION_VIEW, Uri.parse("https://skarventest.pages.dev"))
            val pendingIntent = PendingIntent.getActivity(
                context,
                0,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_container, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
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
        if (intent.action == ACTION_AUTO_UPDATE || intent.action == Intent.ACTION_TIME_TICK || intent.action == Intent.ACTION_TIME_CHANGED || intent.action == Intent.ACTION_TIMEZONE_CHANGED) {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val thisAppWidget = ComponentName(context.packageName, FogloAppWidgetProvider::class.java.name)
            val appWidgetIds = appWidgetManager.getAppWidgetIds(thisAppWidget)
            onUpdate(context, appWidgetManager, appWidgetIds)
        }
    }

    private fun scheduleNextUpdate(context: Context) {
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
    }
}
