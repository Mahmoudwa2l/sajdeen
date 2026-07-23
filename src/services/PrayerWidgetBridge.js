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
 * Format a Date object to "HH:mm" 24h format or 12h format.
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
    const prayerTimes = new PrayerTimes(coords, new Date(), methodCalc);

    const fajr = formatTimeStr(prayerTimes.fajr);
    const dhuhr = formatTimeStr(prayerTimes.dhuhr);
    const asr = formatTimeStr(prayerTimes.asr);
    const maghrib = formatTimeStr(prayerTimes.maghrib);
    const isha = formatTimeStr(prayerTimes.isha);

    const now = new Date();
    let nextPrayerName = 'Fajr';
    let nextPrayerTime = fajr;

    if (now < prayerTimes.fajr) {
      nextPrayerName = 'Fajr';
      nextPrayerTime = fajr;
    } else if (now < prayerTimes.dhuhr) {
      nextPrayerName = 'Dhuhr';
      nextPrayerTime = dhuhr;
    } else if (now < prayerTimes.asr) {
      nextPrayerName = 'Asr';
      nextPrayerTime = asr;
    } else if (now < prayerTimes.maghrib) {
      nextPrayerName = 'Maghrib';
      nextPrayerTime = maghrib;
    } else if (now < prayerTimes.isha) {
      nextPrayerName = 'Isha';
      nextPrayerTime = isha;
    } else {
      nextPrayerName = 'Fajr';
      nextPrayerTime = fajr;
    }

    return {
      fajr,
      dhuhr,
      asr,
      maghrib,
      isha,
      nextPrayerName,
      nextPrayerTime,
      locationName,
      updatedAt: new Date().toISOString(),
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

  const jsonString = JSON.stringify(widgetData);

  try {
    // Attempt shared group preferences if installed, or fallback gracefully
    const SharedGroupPreferences = require('react-native-shared-group-preferences').default;
    const appGroup = 'group.com.mahmoudbadr.sajdeen';

    await SharedGroupPreferences.setItem('SajdeenPrayerWidgetData', jsonString, appGroup);
    console.log('[PrayerWidgetBridge] Successfully saved widget data to App Group:', appGroup);
    return true;
  } catch (err) {
    // Expected in Expo Go without native prebuild
    console.log('[PrayerWidgetBridge] Shared storage ready for prebuild build:', err.message);
    return widgetData;
  }
};
