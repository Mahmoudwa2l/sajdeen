import { Coordinates, CalculationMethod, PrayerTimes, Prayer } from 'adhan';
import SharedGroupPreferences from 'react-native-shared-group-preferences';
import { NativeModules, Platform } from 'react-native';

const APP_GROUP_ID = 'group.com.mahmoudbadr.sajdeen';
const STORAGE_KEY = 'PRAYER_TIMES_DATA';

/**
 * Format a Date object to "HH:mm" 24h format
 * @param {Date} date 
 * @returns {string}
 */
const formatTime = (date) => {
  if (!date) return '--:--';
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

/**
 * Calculate prayer times using adhan-js and persist to Native Shared Storage for iOS & Android Widgets.
 * 
 * @param {number} latitude 
 * @param {number} longitude 
 * @param {string} methodName 
 * @returns {Promise<object>}
 */
export const updatePrayerWidgetData = async (
  latitude,
  longitude,
  methodName = 'Egyptian'
) => {
  const coordinates = new Coordinates(latitude, longitude);
  const params = CalculationMethod[methodName] 
    ? CalculationMethod[methodName]() 
    : CalculationMethod.Egyptian();

  const date = new Date();
  const prayerTimes = new PrayerTimes(coordinates, date, params);

  const nextPrayerEnum = prayerTimes.nextPrayer();
  const nextPrayerName = nextPrayerEnum !== Prayer.None ? Prayer[nextPrayerEnum] : 'Fajr';
  const nextTime = prayerTimes.timeForPrayer(nextPrayerEnum) || prayerTimes.fajr;

  const payload = {
    fajr: formatTime(prayerTimes.fajr),
    sunrise: formatTime(prayerTimes.sunrise),
    dhuhr: formatTime(prayerTimes.dhuhr),
    asr: formatTime(prayerTimes.asr),
    maghrib: formatTime(prayerTimes.maghrib),
    isha: formatTime(prayerTimes.isha),
    nextPrayer: nextPrayerName,
    nextPrayerTime: formatTime(nextTime),
    updatedAt: date.toISOString(),
  };

  const jsonString = JSON.stringify(payload);

  try {
    if (Platform.OS === 'ios') {
      await SharedGroupPreferences.setItem(STORAGE_KEY, jsonString, APP_GROUP_ID);
      if (NativeModules.WidgetKitBridge) {
        NativeModules.WidgetKitBridge.reloadAllTimelines();
      }
    } else if (Platform.OS === 'android') {
      await SharedGroupPreferences.setItem(STORAGE_KEY, jsonString, APP_GROUP_ID);
      if (NativeModules.WidgetModule) {
        NativeModules.WidgetModule.reloadWidget();
      }
    }
  } catch (err) {
    console.error('[PrayerCalcService] Error saving to Shared Storage:', err);
  }

  return payload;
};
