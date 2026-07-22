package com.sajdeen.app.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.SharedPreferences
import android.graphics.Color
import android.widget.RemoteViews
import com.sajdeen.app.R
import org.json.JSONObject

class PrayerWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    private fun updateAppWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        val views = RemoteViews(context.packageName, R.layout.widget_layout)

        val prefs: SharedPreferences = context.getSharedPreferences("DATA", Context.MODE_PRIVATE)
        val jsonString = prefs.getString("PRAYER_TIMES_DATA", null)

        if (jsonString != null) {
            try {
                val json = JSONObject(jsonString)
                val fajr = json.optString("fajr", "--:--")
                val dhuhr = json.optString("dhuhr", "--:--")
                val asr = json.optString("asr", "--:--")
                val maghrib = json.optString("maghrib", "--:--")
                val isha = json.optString("isha", "--:--")
                val nextPrayer = json.optString("nextPrayer", "").lowercase()

                views.setTextViewText(R.id.time_fajr, fajr)
                views.setTextViewText(R.id.time_dhuhr, dhuhr)
                views.setTextViewText(R.id.time_asr, asr)
                views.setTextViewText(R.id.time_maghrib, maghrib)
                views.setTextViewText(R.id.time_isha, isha)

                resetHighlights(views)
                when (nextPrayer) {
                    "fajr" -> views.setTextColor(R.id.label_fajr, Color.YELLOW)
                    "dhuhr" -> views.setTextColor(R.id.label_dhuhr, Color.YELLOW)
                    "asr" -> views.setTextColor(R.id.label_asr, Color.YELLOW)
                    "maghrib" -> views.setTextColor(R.id.label_maghrib, Color.YELLOW)
                    "isha" -> views.setTextColor(R.id.label_isha, Color.YELLOW)
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        appWidgetManager.updateAppWidget(appWidgetId, views)
    }

    private fun resetHighlights(views: RemoteViews) {
        val white = Color.WHITE
        views.setTextColor(R.id.label_fajr, white)
        views.setTextColor(R.id.label_dhuhr, white)
        views.setTextColor(R.id.label_asr, white)
        views.setTextColor(R.id.label_maghrib, white)
        views.setTextColor(R.id.label_isha, white)
    }
}
