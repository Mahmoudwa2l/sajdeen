/**
 * PrayerWidgetBridge.js — JS Bridge service to calculate prayer times and sync to Widget Shared Storage
 *
 * Uses 'adhan-js' for calculation and exports clean structured JSON for iOS WidgetKit / Android RemoteViews.
 */
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';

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
  const appGroup = 'group.com.mahmoudbadr.sajdeen';

  try {
    const SharedGroupPreferences = require('react-native-shared-group-preferences').default;
    await SharedGroupPreferences.setItem('sajdeen_hijri_date', jsonString, appGroup);
    console.log('[PrayerWidgetBridge] Saved Hijri date to App Group:', appGroup);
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

  // Also sync Hijri calendar widget
  try { await updateHijriWidget(); } catch (_) {}

  const jsonString = JSON.stringify(widgetData);
  const appGroup = 'group.com.mahmoudbadr.sajdeen';

  try {
    const SharedGroupPreferences = require('react-native-shared-group-preferences').default;
    await SharedGroupPreferences.setItem('sajdeen_prayer_times', jsonString, appGroup);
    await SharedGroupPreferences.setItem('SajdeenPrayerWidgetData', jsonString, appGroup);
    console.log('[PrayerWidgetBridge] Successfully saved prayer widget data to App Group:', appGroup);
    return true;
  } catch (err) {
    console.log('[PrayerWidgetBridge] Shared storage ready for native build:', err.message);
    return widgetData;
  }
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
  const jsonString = JSON.stringify(data);
  const appGroup = 'group.com.mahmoudbadr.sajdeen';

  try {
    const SharedGroupPreferences = require('react-native-shared-group-preferences').default;
    await SharedGroupPreferences.setItem('sajdeen_last_read', jsonString, appGroup);
    console.log('[PrayerWidgetBridge] Saved last read data to App Group:', appGroup);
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
  const jsonString = JSON.stringify(data);
  const appGroup = 'group.com.mahmoudbadr.sajdeen';

  try {
    const SharedGroupPreferences = require('react-native-shared-group-preferences').default;
    await SharedGroupPreferences.setItem('sajdeen_khatma', jsonString, appGroup);
    console.log('[PrayerWidgetBridge] Saved khatma data to App Group:', appGroup);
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
  const jsonString = JSON.stringify(data);
  const appGroup = 'group.com.mahmoudbadr.sajdeen';

  try {
    const SharedGroupPreferences = require('react-native-shared-group-preferences').default;
    await SharedGroupPreferences.setItem('sajdeen_streak', jsonString, appGroup);
    console.log('[PrayerWidgetBridge] Saved streak data to App Group:', appGroup);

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
  const jsonString = JSON.stringify(data);
  const appGroup = 'group.com.mahmoudbadr.sajdeen';

  try {
    const SharedGroupPreferences = require('react-native-shared-group-preferences').default;
    await SharedGroupPreferences.setItem('sajdeen_verse_of_the_day', jsonString, appGroup);
    console.log('[PrayerWidgetBridge] Saved verse of the day to App Group:', appGroup);
    return true;
  } catch (err) {
    return data;
  }
};

