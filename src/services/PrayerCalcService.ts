import { Coordinates, CalculationMethod, PrayerTimes, Prayer } from 'adhan';
import SharedGroupPreferences from 'react-native-shared-group-preferences';
import { NativeModules, Platform } from 'react-native';

const APP_GROUP_ID = 'group.com.mahmoudbadr.sajdeen';
const STORAGE_KEY = 'PRAYER_TIMES_DATA';

export interface PrayerTimesPayload {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  nextPrayer: string;
  nextPrayerTime: string;
  updatedAt: string;
}

const formatTime = (date: Date): string => {
  if (!date) return '--:--';
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

export const updatePrayerWidgetData = async (
  latitude: number,
  longitude: number,
  methodName: keyof typeof CalculationMethod = 'Egyptian'
): Promise<PrayerTimesPayload> => {
  const coordinates = new Coordinates(latitude, longitude);
  const params = CalculationMethod[methodName] 
    ? CalculationMethod[methodName]() 
    : CalculationMethod.Egyptian();

  const date = new Date();
  const prayerTimes = new PrayerTimes(coordinates, date, params);

  const nextPrayerEnum = prayerTimes.nextPrayer();
  const nextPrayerName = nextPrayerEnum !== Prayer.None ? Prayer[nextPrayerEnum] : 'Fajr';
  const nextTime = prayerTimes.timeForPrayer(nextPrayerEnum) || prayerTimes.fajr;

  const payload: PrayerTimesPayload = {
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
