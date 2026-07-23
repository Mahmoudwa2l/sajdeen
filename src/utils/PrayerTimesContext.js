/**
 * PrayerTimesContext.js
 * ─────────────────────────────────────────────────────────────
 * Shared context that computes prayer times ONCE and shares
 * them across all screens (Home, Prayer, Profile).
 *
 * Previously each screen ran its own usePrayerTimes() hook,
 * causing 3x GPS requests, 3x reverse-geocoding, and 3x
 * prayer time computations on startup.
 * ─────────────────────────────────────────────────────────────
 */
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { useTranslation } from 'react-i18next';
import { calcPrayerTimes, FALLBACK_TIMES } from './prayerUtils';

const PrayerTimesContext = createContext({
  prayerTimes: FALLBACK_TIMES,
  locationName: '',
  loading: true,
  error: false,
});

export const PrayerTimesProvider = ({ children }) => {
  const [prayerTimes, setPrayerTimes] = useState(FALLBACK_TIMES);
  const [locationName, setLocationName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [coords, setCoords] = useState(null);
  const [activeAzanPrayer, setActiveAzanPrayer] = useState(null);
  const alertedPrayersTodayRef = useRef({ date: null, alerted: {} });

  const { i18n } = useTranslation();
  const isArabic = ['ar', 'ur'].includes(i18n.language);

  const prayerTimesRef = useRef(prayerTimes);
  useEffect(() => { prayerTimesRef.current = prayerTimes; }, [prayerTimes]);

  const fetchAndCompute = async () => {
    setLoading(true);
    setError(false);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError(true);
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = loc.coords;
      setCoords({ latitude, longitude });

      // Try Aladhan API first (auto-detects best method for location)
      let times = null;
      try {
        const today = new Date();
        const dd = String(today.getDate()).padStart(2, '0');
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const yyyy = today.getFullYear();
        const apiUrl = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${latitude}&longitude=${longitude}`;
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        let resp;
        try {
          resp = await fetch(apiUrl, { signal: controller.signal });
        } finally {
          clearTimeout(timeoutId);
        }

        const json = await resp.json();
        if (json.code === 200 && json.data && json.data.timings) {
          const t = json.data.timings;
          // Aladhan returns "HH:MM (TZ)" — strip the timezone label
          const clean = (s) => (s || '').split(' ')[0];
          times = {
            fajr:    clean(t.Fajr),
            sunrise: clean(t.Sunrise),
            dhuhr:   clean(t.Dhuhr),
            asr:     clean(t.Asr),
            maghrib: clean(t.Maghrib),
            isha:    clean(t.Isha),
          };
        }
      } catch (_) {
        // API unavailable — fall through to local calculation
      }

      // Fallback to local calculation if API failed
      if (!times) {
        times = calcPrayerTimes(latitude, longitude);
      }
      setPrayerTimes(times);

      // Automatically sync updated prayer times to Home Screen Widget
      try {
        const { updatePrayerWidget } = require('../services/PrayerWidgetBridge');
        updatePrayerWidget(latitude, longitude, 'Egypt', locationName || 'Sajdeen');
      } catch (widgetErr) {
        console.warn('[PrayerWidget] Widget sync error:', widgetErr?.message);
      }

      // Schedule notifications using the accurate times
      try {
        const { getNotifSettings, scheduleAllNotifications } = require('../services/notificationService');
        const settings = await getNotifSettings();
        if (settings.prayerEnabled || settings.khatmaEnabled || settings.kahfEnabled) {
          const lang = isArabic ? 'ar' : 'en';
          await scheduleAllNotifications(times, settings, lang);
        }
      } catch (err) {
        console.warn('[notifications] scheduling error:', err?.message);
      }

      // Reverse-geocode city name
      try {
        if (isArabic) {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=ar&zoom=10`, {
            headers: { 'User-Agent': 'Sajdeen-App-V0.1' }
          });
          const data = await response.json();
          if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.state || '';
            const country = data.address.country || '';
            setLocationName(city ? `${city}، ${country}` : country);
          } else {
            const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude });
            if (geo) {
              const city = geo.city || geo.subregion || geo.region || '';
              const country = geo.country || '';
              setLocationName(city ? `${city}, ${country}` : country);
            }
          }
        } else {
          const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude });
          if (geo) {
            const city = geo.city || geo.subregion || geo.region || '';
            const country = geo.country || '';
            setLocationName(city ? `${city}, ${country}` : country);
          }
        }
      } catch (_) { /* graceful */ }
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAndCompute();

    // Recompute at midnight
    const now = new Date();
    const midnight = new Date(now);
    midnight.setDate(midnight.getDate() + 1);
    midnight.setHours(0, 1, 0, 0);
    const msUntilMidnight = midnight.getTime() - now.getTime();

    const timer = setTimeout(() => {
      fetchAndCompute();
    }, msUntilMidnight);

    // Live clock check for in-app Azan trigger
    const ticker = setInterval(async () => {
      if (loading || error) return;
      
      const dt = new Date();
      const HH = String(dt.getHours()).padStart(2, '0');
      const MM = String(dt.getMinutes()).padStart(2, '0');
      const currentHM = `${HH}:${MM}`;
      
      const todayDate = dt.toDateString();
      if (alertedPrayersTodayRef.current.date !== todayDate) {
        alertedPrayersTodayRef.current = { date: todayDate, alerted: {} };
      }

      const latestTimes = prayerTimesRef.current;
      if (latestTimes) {
        for (const pKey of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
          if (latestTimes[pKey] === currentHM && !alertedPrayersTodayRef.current.alerted[pKey]) {
            alertedPrayersTodayRef.current.alerted[pKey] = true;
            try {
              const { getNotifSettings } = require('../services/notificationService');
              const settings = await getNotifSettings();
              if (settings && settings.prayers && settings.prayers[pKey]) {
                setActiveAzanPrayer(pKey);
              }
            } catch (_) {}
          }
        }
      }
    }, 15000); // check every 15s

    return () => {
      clearTimeout(timer);
      clearInterval(ticker);
    };
  }, []);

  // Re-run when language changes (re-fetch prayer times + update location name)
  useEffect(() => {
    if (!coords) return;
    fetchAndCompute();
  }, [i18n.language]);

  const dismissAzan = () => {
    setActiveAzanPrayer(null);
  };

  const contextValue = React.useMemo(() => ({
    prayerTimes, locationName, loading, error, activeAzanPrayer, dismissAzan, coords
  }), [prayerTimes, locationName, loading, error, activeAzanPrayer, coords]);

  return (
    <PrayerTimesContext.Provider value={contextValue}>
      {children}
    </PrayerTimesContext.Provider>
  );
};

/** Drop-in replacement for the old usePrayerTimes hook */
const useSharedPrayerTimes = () => useContext(PrayerTimesContext);

export default useSharedPrayerTimes;
