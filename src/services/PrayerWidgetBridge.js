/**
 * PrayerWidgetBridge.js — JS Bridge service to calculate prayer times and sync to Widget Shared Storage
 *
 * Uses 'adhan-js' for calculation and exports clean structured JSON for iOS WidgetKit / Android RemoteViews.
 */
import { Platform, Linking } from 'react-native';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';

const APP_GROUP = 'group.com.mahmoudbadr.sajdeen';
const ANDROID_WIDGET_ACTION = 'com.mahmoudbadr.sajdeen.WIDGET_UPDATE';

const METHOD_MAP = {
  Egypt: CalculationMethod.Egyptian,
  ISNA: CalculationMethod.NorthAmerica,
  MWL: CalculationMethod.MuslimWorldLeague,
  Makkah: CalculationMethod.UmmAlQura,
  Karachi: CalculationMethod.Karachi,
  Tehran: CalculationMethod.Tehran,
};

/**
 * Format a Date object to "HH:mm" 24h format.
 * @param {Date} date
 * @returns {string} "04:15"
 */
const formatTimeStr = (date) => {
  if (!date) return '--:--';
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
};

const clockOnDate = (hhmm, date) => {
  const match = String(hhmm || '').match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const next = new Date(date);
  next.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return next;
};

/**
 * Write a string into the shared app group.
 * Android needs useAndroidSharedPreferences so the home-screen widget
 * can read the same SharedPreferences file.
 */
async function writeGroupItem(key, value) {
  const SharedGroupPreferences = require('react-native-shared-group-preferences').default;
  const payload = typeof value === 'string' ? value : JSON.stringify(value);
  await SharedGroupPreferences.setItem(key, payload, APP_GROUP, {
    useAndroidSharedPreferences: true,
  });
}

async function reloadAndroidWidgets() {
  if (Platform.OS !== 'android' || typeof Linking.sendIntent !== 'function') return;
  try {
    await Linking.sendIntent(ANDROID_WIDGET_ACTION);
  } catch (_) {}
}

/**
 * Get formatted Hijri date details
 */
export const getHijriDateDetails = (date = new Date()) => {
  try {
    const enFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    });
    const arFormatter = new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    });

    const enParts = enFormatter.formatToParts(date);
    const arParts = arFormatter.formatToParts(date);

    const getPart = (parts, type) => parts.find((p) => p.type === type)?.value || '';

    const day = getPart(enParts, 'day');
    const month = getPart(enParts, 'month');
    const year = getPart(enParts, 'year');
    const weekday = getPart(enParts, 'weekday');

    const dayAr = getPart(arParts, 'day');
    const monthAr = getPart(arParts, 'month');
    const yearAr = getPart(arParts, 'year');
    const weekdayAr = getPart(arParts, 'weekday');

    const gregDateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    return {
      hijriDay: day || '14',
      hijriMonth: month || 'Safar',
      hijriYear: `${year || '1448'} AH`,
      hijriDayAr: dayAr || '١٤',
      hijriMonthAr: monthAr || 'صفر',
      hijriYearAr: `${yearAr || '١٤٤٨'} هـ`,
      weekday: weekday || 'Friday',
      weekdayAr: weekdayAr || 'الجمعة',
      gregorianDate: gregDateStr || 'Fri, Jul 24',
    };
  } catch (_) {
    return {
      hijriDay: '14',
      hijriMonth: 'Safar',
      hijriYear: '1448 AH',
      hijriDayAr: '١٤',
      hijriMonthAr: 'صفر',
      hijriYearAr: '١٤٤٨ هـ',
      weekday: 'Friday',
      weekdayAr: 'الجمعة',
      gregorianDate: 'Fri, Jul 24',
    };
  }
};

export const getHijriDateString = (date = new Date()) => {
  const d = getHijriDateDetails(date);
  return `${d.hijriDay} ${d.hijriMonth} ${d.hijriYear}`;
};

export const updateHijriWidget = async (date = new Date()) => {
  const details = getHijriDateDetails(date);
  const jsonString = JSON.stringify({
    ...details,
    updatedAt: new Date().toISOString(),
  });

  try {
    await writeGroupItem('sajdeen_hijri_date', jsonString);
    return true;
  } catch (err) {
    return details;
  }
};

/**
 * Calculate prayer times for latitude/longitude and return a structured widget payload.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @param {string} methodName - e.g. "Egypt", "ISNA", "MWL", "Makkah"
 * @param {string} locationName - e.g. "Cairo"
 * @returns {object} Widget Data Object
 */
export const calculateWidgetData = (latitude, longitude, methodName = 'Egypt', locationName = 'Sajdeen') => {
  try {
    const coords = new Coordinates(latitude, longitude);
    const methodCalc = METHOD_MAP[methodName] ? METHOD_MAP[methodName]() : CalculationMethod.Egyptian();
    const now = new Date();
    const prayerTimes = new PrayerTimes(coords, now, methodCalc);

    const fajr = formatTimeStr(prayerTimes.fajr);
    const dhuhr = formatTimeStr(prayerTimes.dhuhr);
    const asr = formatTimeStr(prayerTimes.asr);
    const maghrib = formatTimeStr(prayerTimes.maghrib);
    const isha = formatTimeStr(prayerTimes.isha);

    const prayerList = [
      { key: 'fajr', name: 'Fajr', date: prayerTimes.fajr, time: fajr, icon: '🌅' },
      { key: 'dhuhr', name: 'Dhuhr', date: prayerTimes.dhuhr, time: dhuhr, icon: '☀️' },
      { key: 'asr', name: 'Asr', date: prayerTimes.asr, time: asr, icon: '🌤' },
      { key: 'maghrib', name: 'Maghrib', date: prayerTimes.maghrib, time: maghrib, icon: '🌇' },
      { key: 'isha', name: 'Isha', date: prayerTimes.isha, time: isha, icon: '🌙' },
    ];

    let currentPrayerKey = null;
    let nextPrayerItem = null;

    for (let i = 0; i < prayerList.length; i++) {
      const item = prayerList[i];
      if (now >= item.date) {
        currentPrayerKey = item.key;
      } else if (!nextPrayerItem && now < item.date) {
        nextPrayerItem = item;
      }
    }

    // If past Isha, next prayer is Fajr tomorrow
    if (!nextPrayerItem) {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowTimes = new PrayerTimes(coords, tomorrow, methodCalc);
      nextPrayerItem = { key: 'fajr', name: 'Fajr', date: tomorrowTimes.fajr, time: formatTimeStr(tomorrowTimes.fajr), icon: '🌅' };
    }

    // Calculate countdown string (HH:MM)
    const diffMs = Math.max(0, nextPrayerItem.date.getTime() - now.getTime());
    const totalMins = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    const countdownStr = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

    const prayersFormatted = prayerList.map((p) => ({
      name: p.name,
      time: p.time,
      isCurrent: p.key === currentPrayerKey,
      isNext: p.key === nextPrayerItem.key,
      icon: p.icon,
    }));

    return {
      fajr,
      dhuhr,
      asr,
      maghrib,
      isha,
      nextPrayerName: nextPrayerItem.name,
      nextPrayer: nextPrayerItem.name.toLowerCase(),
      nextPrayerTime: nextPrayerItem.time,
      countdown: countdownStr,
      hijriDate: getHijriDateString(now),
      locationName,
      prayers: prayersFormatted,
      updatedAt: now.toISOString(),
    };
  } catch (err) {
    console.warn('[PrayerWidgetBridge] Calculation error:', err.message);
    return null;
  }
};

/**
 * Save prayer widget data to shared storage for Native Widget access.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @param {string} methodName
 * @param {string} locationName
 */
export const updatePrayerWidget = async (latitude, longitude, methodName = 'Egypt', locationName = 'Sajdeen') => {
  const widgetData = calculateWidgetData(latitude, longitude, methodName, locationName);
  if (!widgetData) return false;
  return savePrayerWidgetPayload(widgetData);
};

/**
 * Build a widget payload from the same HH:MM times the app is showing,
 * so the widget does not recalculate with a different prayer method.
 */
export const buildWidgetPayloadFromTimes = (times, locationName = 'Sajdeen', now = new Date()) => {
  if (!times) return null;
  const order = [
    { key: 'fajr', name: 'Fajr', icon: '🌅' },
    { key: 'dhuhr', name: 'Dhuhr', icon: '☀️' },
    { key: 'asr', name: 'Asr', icon: '🌤' },
    { key: 'maghrib', name: 'Maghrib', icon: '🌇' },
    { key: 'isha', name: 'Isha', icon: '🌙' },
  ];
  const prayerList = order.map((item) => {
    const match = String(times[item.key] || '').match(/(\d{1,2}:\d{2})/);
    const time = match ? match[1].padStart(5, '0') : null;
    return { ...item, time, date: time ? clockOnDate(time, now) : null };
  });
  if (prayerList.some((item) => !item.date)) return null;

  let currentPrayerKey = null;
  let nextPrayerItem = null;
  for (const item of prayerList) {
    if (now >= item.date) currentPrayerKey = item.key;
    else if (!nextPrayerItem) nextPrayerItem = item;
  }
  if (!nextPrayerItem) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const fajr = prayerList[0];
    nextPrayerItem = { ...fajr, date: clockOnDate(fajr.time, tomorrow) };
  }

  const diffMs = Math.max(0, nextPrayerItem.date.getTime() - now.getTime());
  const totalMins = Math.floor(diffMs / (1000 * 60));
  const countdownStr = `${String(Math.floor(totalMins / 60)).padStart(2, '0')}:${String(totalMins % 60).padStart(2, '0')}`;

  return {
    fajr: prayerList[0].time,
    dhuhr: prayerList[1].time,
    asr: prayerList[2].time,
    maghrib: prayerList[3].time,
    isha: prayerList[4].time,
    nextPrayerName: nextPrayerItem.name,
    nextPrayer: nextPrayerItem.name.toLowerCase(),
    nextPrayerTime: nextPrayerItem.time,
    countdown: countdownStr,
    hijriDate: getHijriDateString(now),
    locationName,
    prayers: prayerList.map((item) => ({
      name: item.name,
      time: item.time,
      isCurrent: item.key === currentPrayerKey,
      isNext: item.key === nextPrayerItem.key,
      icon: item.icon,
    })),
    updatedAt: now.toISOString(),
  };
};

async function savePrayerWidgetPayload(widgetData) {
  if (!widgetData) return false;
  try { await updateHijriWidget(); } catch (_) {}
  const jsonString = JSON.stringify(widgetData);
  try {
    await writeGroupItem('sajdeen_prayer_times', jsonString);
    await writeGroupItem('SajdeenPrayerWidgetData', jsonString);
    await reloadAndroidWidgets();
    return true;
  } catch (err) {
    console.log('[PrayerWidgetBridge] Shared storage ready for native build:', err.message);
    return widgetData;
  }
}

/**
 * Sync the widget to the prayer times already shown in the app.
 */
export const updatePrayerWidgetFromTimes = async (times, locationName = 'Sajdeen') => {
  return savePrayerWidgetPayload(buildWidgetPayloadFromTimes(times, locationName));
};

/**
 * Save Last Read Quran data to App Group for ContinueReadingWidget.
 */
export const updateLastReadWidget = async ({ surahName, surahNameArabic, ayahNumber, juzNumber, progress }) => {
  const data = {
    surahName: surahName || 'Al-Fatiha',
    surahNameArabic: surahNameArabic || 'الفاتحة',
    ayahNumber: ayahNumber || 1,
    juzNumber: juzNumber || 1,
    progress: typeof progress === 'number' ? progress : 0.0,
    updatedAt: new Date().toISOString(),
  };
  try {
    await writeGroupItem('sajdeen_last_read', data);
    return true;
  } catch (err) {
    return data;
  }
};

/**
 * Save Khatma progress data to App Group for KhatmaWidget.
 */
export const updateKhatmaWidget = async ({ number = 1, juzCompleted = 0, percentage = 0.0 }) => {
  const data = {
    number,
    juzCompleted,
    percentage,
    updatedAt: new Date().toISOString(),
  };
  try {
    await writeGroupItem('sajdeen_khatma', data);
    return true;
  } catch (err) {
    return data;
  }
};

/**
 * Save Reading Streak data to App Group for StreakWidget.
 * After saving, triggers an immediate iOS widget timeline reload for live updates.
 */
export const updateStreakWidget = async ({ currentStreak = 0, bestStreak = 0, weekDays = [], dayLabels = [], pagesRecitedToday = 0, pagesGoal = 10 }) => {
  const data = {
    currentStreak,
    bestStreak,
    weekDays: weekDays.length === 7 ? weekDays : [false, false, false, false, false, false, false],
    dayLabels: dayLabels.length === 7 ? dayLabels : ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    pagesRecitedToday,
    pagesGoal,
    updatedAt: new Date().toISOString(),
  };
  try {
    await writeGroupItem('sajdeen_streak', data);

    // Trigger an immediate widget reload so the streak widget updates live
    try {
      const { NativeModules, Platform } = require('react-native');
      if (Platform.OS === 'ios' && NativeModules.SajdeenWidgetReloader) {
        NativeModules.SajdeenWidgetReloader.reloadTimeline('StreakWidget');
        console.log('[PrayerWidgetBridge] Triggered StreakWidget timeline reload');
      }
    } catch (_reloadErr) {
      // Native module not available (dev/Android) — widget will still refresh on its 15-min cadence
    }

    return true;
  } catch (err) {
    return data;
  }
};

/**
 * Save Verse of the Day data to App Group for VerseOfTheDayWidget.
 */
export const updateVerseOfTheDayWidget = async ({ arabic, english, reference }) => {
  const data = {
    arabic: arabic || 'إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا',
    english: english || 'Indeed, with hardship comes ease.',
    reference: reference || 'Ash-Sharh 94:6',
    updatedAt: new Date().toISOString(),
  };
  try {
    await writeGroupItem('sajdeen_verse_of_the_day', data);
    return true;
  } catch (err) {
    return data;
  }
};

