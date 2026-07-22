/**
 * useTimeFormat.js
 * ────────────────────────────────────────────────────────────
 * Shared hook that manages the user's time-format preference
 * and exposes formatting helpers used across all screens.
 *
 * Preference values:
 *   'system' – follow the device locale (default)
 *   '24h'    – always 24-hour (e.g. 14:30)
 *   '12h'    – always 12-hour with AM/PM (e.g. 2:30 PM)
 * ────────────────────────────────────────────────────────────
 */
import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';

const STORAGE_KEY = '@time_format_pref';
export const TIME_FORMATS = ['system', '24h', '12h'];

/* ── Convert "HH:MM" prayer-time string → display string ─────── */
export function convertPrayerTime(hhMM, format, lang) {
  if (!hhMM || !hhMM.includes(':')) return hhMM;
  const [hStr, mStr] = hhMM.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);

  const isAr = lang === 'ar';
  const locale = isAr ? 'ar-EG' : 'en-US';

  if (isNaN(h) || isNaN(m)) return hhMM;

  if (format === '12h') {
    const period = h >= 12 ? (isAr ? 'مساءً' : 'PM') : (isAr ? 'صباحاً' : 'AM');
    const h12    = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${period}`;
  }
  if (format === '24h') {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  // 'system'
  const date = new Date();
  date.setHours(h, m, 0, 0);
  return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
}

/* ── Format a JS Date object for the live clock ─────────────── */
export function formatClockDate(date, format, lang) {
  const isAr = lang === 'ar';
  const locale = isAr ? 'ar-EG' : 'en-US';

  if (format === '24h') {
    return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  if (format === '12h') {
    // Some devices ignore hour12 for Arabic locale, so we manual fallback or rely on locale AM/PM formatting
    // But standard `toLocaleTimeString` translates correctly for `ar-EG` generally. We'll enforce hour12.
    return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: true })
               .replace('ص', 'صباحاً').replace('م', 'مساءً'); 
  }
  // 'system'
  return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
             .replace('ص', 'صباحاً').replace('م', 'مساءً'); 
}

/* ── Context & Provider ─────────────────────────────────────── */
const TimeFormatContext = createContext({
  timeFormat: 'system',
  setTimeFormat: async () => {},
  formatClock: () => '',
  formatPrayerTime: () => '',
});

export const TimeFormatProvider = ({ children }) => {
  const [timeFormat, setTimeFormatState] = useState('system');
  const { i18n } = useTranslation();
  const lang = i18n.language;

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val && TIME_FORMATS.includes(val)) setTimeFormatState(val);
    });
  }, []);

  const setTimeFormat = useCallback(async (fmt) => {
    setTimeFormatState(fmt);
    await AsyncStorage.setItem(STORAGE_KEY, fmt);
  }, []);

  const formatClock       = useCallback((date)   => formatClockDate(date, timeFormat, lang),       [timeFormat, lang]);
  const formatPrayerTime  = useCallback((hhMM)   => convertPrayerTime(hhMM, timeFormat, lang),     [timeFormat, lang]);

  return (
    <TimeFormatContext.Provider value={{ timeFormat, setTimeFormat, formatClock, formatPrayerTime }}>
      {children}
    </TimeFormatContext.Provider>
  );
};

/* ── Hook ───────────────────────────────────────────────────── */
const useTimeFormat = () => useContext(TimeFormatContext);

export default useTimeFormat;
