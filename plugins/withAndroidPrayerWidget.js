/**
 * Registers the Android prayer-times home screen widget during prebuild.
 * The widget reads the same app-group SharedPreferences that PrayerWidgetBridge writes.
 */
const { withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const ACTION_UPDATE = 'com.mahmoudbadr.sajdeen.WIDGET_UPDATE';
const APP_GROUP = 'group.com.mahmoudbadr.sajdeen';
const PREFS_KEY = 'sajdeen_prayer_times';

function kotlinSource(packageName) {
  return `package ${packageName}.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.widget.RemoteViews
import ${packageName}.R
import org.json.JSONObject

class PrayerWidgetProvider : AppWidgetProvider() {
    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_UPDATE) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, PrayerWidgetProvider::class.java))
            onUpdate(context, manager, ids)
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (appWidgetId in appWidgetIds) updateAppWidget(context, appWidgetManager, appWidgetId)
    }

    private fun updateAppWidget(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int) {
        val views = RemoteViews(context.packageName, R.layout.widget_layout)
        val prefs = context.getSharedPreferences(APP_GROUP, Context.MODE_PRIVATE)
        val jsonString = prefs.getString(PREFS_KEY, null)
        if (jsonString != null) {
            try {
                val json = JSONObject(jsonString)
                views.setTextViewText(R.id.time_fajr, json.optString("fajr", "--:--"))
                views.setTextViewText(R.id.time_dhuhr, json.optString("dhuhr", "--:--"))
                views.setTextViewText(R.id.time_asr, json.optString("asr", "--:--"))
                views.setTextViewText(R.id.time_maghrib, json.optString("maghrib", "--:--"))
                views.setTextViewText(R.id.time_isha, json.optString("isha", "--:--"))
                val nextPrayer = json.optString("nextPrayerName", json.optString("nextPrayer", "")).lowercase()
                val white = Color.WHITE
                views.setTextColor(R.id.label_fajr, white)
                views.setTextColor(R.id.label_dhuhr, white)
                views.setTextColor(R.id.label_asr, white)
                views.setTextColor(R.id.label_maghrib, white)
                views.setTextColor(R.id.label_isha, white)
                val highlight = Color.parseColor("#F6C445")
                when (nextPrayer) {
                    "fajr" -> views.setTextColor(R.id.label_fajr, highlight)
                    "dhuhr" -> views.setTextColor(R.id.label_dhuhr, highlight)
                    "asr" -> views.setTextColor(R.id.label_asr, highlight)
                    "maghrib" -> views.setTextColor(R.id.label_maghrib, highlight)
                    "isha" -> views.setTextColor(R.id.label_isha, highlight)
                }
            } catch (_: Exception) {}
        }
        val openApp = Intent(Intent.ACTION_VIEW, Uri.parse("sajdeen://prayer")).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        val pending = PendingIntent.getActivity(
            context, 0, openApp, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_root, pending)
        appWidgetManager.updateAppWidget(appWidgetId, views)
    }

    companion object {
        const val APP_GROUP = "${APP_GROUP}"
        const val PREFS_KEY = "${PREFS_KEY}"
        const val ACTION_UPDATE = "${ACTION_UPDATE}"
    }
}
`;
}

const LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:background="#14232A"
    android:padding="12dp">
    <TextView android:id="@+id/widget_title" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="PRAYER TIMES" android:textColor="#1B9E8E" android:textSize="11sp" android:textStyle="bold" android:layout_marginBottom="6dp" />
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
        <TextView android:id="@+id/label_fajr" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Fajr" android:textColor="#FFFFFF" android:textSize="13sp" />
        <TextView android:id="@+id/time_fajr" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="--:--" android:textColor="#FFFFFF" android:textSize="13sp" android:textStyle="bold" />
    </LinearLayout>
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:layout_marginTop="4dp">
        <TextView android:id="@+id/label_dhuhr" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Dhuhr" android:textColor="#FFFFFF" android:textSize="13sp" />
        <TextView android:id="@+id/time_dhuhr" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="--:--" android:textColor="#FFFFFF" android:textSize="13sp" android:textStyle="bold" />
    </LinearLayout>
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:layout_marginTop="4dp">
        <TextView android:id="@+id/label_asr" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Asr" android:textColor="#FFFFFF" android:textSize="13sp" />
        <TextView android:id="@+id/time_asr" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="--:--" android:textColor="#FFFFFF" android:textSize="13sp" android:textStyle="bold" />
    </LinearLayout>
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:layout_marginTop="4dp">
        <TextView android:id="@+id/label_maghrib" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Maghrib" android:textColor="#FFFFFF" android:textSize="13sp" />
        <TextView android:id="@+id/time_maghrib" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="--:--" android:textColor="#FFFFFF" android:textSize="13sp" android:textStyle="bold" />
    </LinearLayout>
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:layout_marginTop="4dp">
        <TextView android:id="@+id/label_isha" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Isha" android:textColor="#FFFFFF" android:textSize="13sp" />
        <TextView android:id="@+id/time_isha" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="--:--" android:textColor="#FFFFFF" android:textSize="13sp" android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
`;

const INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="180dp"
    android:minHeight="110dp"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/widget_layout"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen" />
`;

function withAndroidPrayerWidgetFiles(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const packageName = cfg.android?.package || 'com.mahmoudbadr.sajdeen';
      const root = cfg.modRequest.platformProjectRoot;
      const javaDir = path.join(root, 'app', 'src', 'main', 'java', ...packageName.split('.'), 'widget');
      const layoutDir = path.join(root, 'app', 'src', 'main', 'res', 'layout');
      const xmlDir = path.join(root, 'app', 'src', 'main', 'res', 'xml');
      fs.mkdirSync(javaDir, { recursive: true });
      fs.mkdirSync(layoutDir, { recursive: true });
      fs.mkdirSync(xmlDir, { recursive: true });
      fs.writeFileSync(path.join(javaDir, 'PrayerWidgetProvider.kt'), kotlinSource(packageName));
      fs.writeFileSync(path.join(layoutDir, 'widget_layout.xml'), LAYOUT_XML);
      fs.writeFileSync(path.join(xmlDir, 'prayer_widget_info.xml'), INFO_XML);
      return cfg;
    },
  ]);
}

function withAndroidPrayerWidgetManifest(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults;
    const application = manifest.manifest.application?.[0];
    if (!application) return cfg;

    const permissions = manifest.manifest['uses-permission'] || [];
    manifest.manifest['uses-permission'] = permissions.filter(
      (entry) => entry?.$?.['android:name'] !== 'android.permission.RECORD_AUDIO'
    );

    application.receiver = application.receiver || [];
    const already = application.receiver.some(
      (receiver) => receiver?.$?.['android:name'] === '.widget.PrayerWidgetProvider'
    );
    if (!already) {
      application.receiver.push({
        $: {
          'android:name': '.widget.PrayerWidgetProvider',
          'android:exported': 'true',
        },
        'intent-filter': [
          {
            action: [
              { $: { 'android:name': 'android.appwidget.action.APPWIDGET_UPDATE' } },
              { $: { 'android:name': ACTION_UPDATE } },
            ],
          },
        ],
        'meta-data': [
          {
            $: {
              'android:name': 'android.appwidget.provider',
              'android:resource': '@xml/prayer_widget_info',
            },
          },
        ],
      });
    }
    return cfg;
  });
}

module.exports = function withAndroidPrayerWidget(config) {
  config = withAndroidPrayerWidgetFiles(config);
  config = withAndroidPrayerWidgetManifest(config);
  return config;
};
