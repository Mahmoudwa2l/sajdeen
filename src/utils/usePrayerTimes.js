/**
 * usePrayerTimes.js
 * ─────────────────────────────────────────────────────────────
 * A React hook that:
 *   1. Requests foreground location permission
 *   2. Fetches the device's current coordinates
 *   3. Computes the 5 canonical prayer times via calcPrayerTimes()
 *   4. Reverse-geocodes to a human-readable city name
 *   5. Returns { prayerTimes, locationName, loading, error }
 *
 * Re-computes every midnight automatically.
 * ─────────────────────────────────────────────────────────────
 */
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { useTranslation } from 'react-i18next';
import { calcPrayerTimes, FALLBACK_TIMES } from './prayerUtils';

const usePrayerTimes = () => {
  const [prayerTimes,   setPrayerTimes]   = useState(FALLBACK_TIMES);
  const [locationName,  setLocationName]  = useState('');
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(false);
  const [coords,        setCoords]        = useState(null); // Cache coords to avoid re-fetching GPS on lang switch
  const { i18n } = useTranslation();
  const isArabic = ['ar', 'ur'].includes(i18n.language);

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

      /* Compute prayer times using device timezone offset */
      const times = calcPrayerTimes(latitude, longitude);
      setPrayerTimes(times);

      /* Reverse-geocode city name */
      try {
        if (isArabic) {
          // Attempt to get Arabic name via Nominatim (no API key needed for light usage)
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=ar&zoom=10`, {
            headers: { 'User-Agent': 'Sajdeen-App-V0.1' }
          });
          const data = await response.json();
          if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.state || '';
            const country = data.address.country || '';
            setLocationName(city ? `${city}، ${country}` : country);
          } else {
            // Fallback
            const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude });
            if (geo) {
              const city    = geo.city || geo.subregion || geo.region || '';
              const country = geo.country || '';
              setLocationName(city ? `${city}, ${country}` : country);
            }
          }
        } else {
          const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude });
          if (geo) {
            const city    = geo.city || geo.subregion || geo.region || '';
            const country = geo.country || '';
            setLocationName(city ? `${city}, ${country}` : country);
          }
        }
      } catch (_) { /* graceful — keep empty */ }

    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAndCompute();

    /* Recompute at midnight */
    const now      = new Date();
    const midnight = new Date(now);
    midnight.setDate(midnight.getDate() + 1);
    midnight.setHours(0, 1, 0, 0);   // 00:01 next day
    const msUntilMidnight = midnight.getTime() - now.getTime();

    const timer = setTimeout(() => {
      fetchAndCompute();
    }, msUntilMidnight);

    return () => clearTimeout(timer);
  }, []);

  /* Re-run ONLY the reverse-geocoding (name translation) if language changes and we have coords */
  useEffect(() => {
    if (!coords) return;
    
    // Quick recompute in case language affects prayer computation (usually it doesn't, but just in case)
    setPrayerTimes(calcPrayerTimes(coords.latitude, coords.longitude));

    const translateLocation = async () => {
      try {
        if (isArabic) {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}&accept-language=ar&zoom=10`, {
            headers: { 'User-Agent': 'Sajdeen-App-V0.1' }
          });
          const data = await response.json();
          if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.state || '';
            const country = data.address.country || '';
            setLocationName(city ? `${city}، ${country}` : country);
          } else {
            // Fallback
            const [geo] = await Location.reverseGeocodeAsync({ latitude: coords.latitude, longitude: coords.longitude });
            if (geo) {
              const city    = geo.city || geo.subregion || geo.region || '';
              const country = geo.country || '';
              setLocationName(city ? `${city}, ${country}` : country);
            }
          }
        } else {
          const [geo] = await Location.reverseGeocodeAsync({ latitude: coords.latitude, longitude: coords.longitude });
          if (geo) {
            const city    = geo.city || geo.subregion || geo.region || '';
            const country = geo.country || '';
            setLocationName(city ? `${city}, ${country}` : country);
          }
        }
      } catch (e) {
        // Silent — retain existing locationName
      }
    };

    translateLocation();
  }, [i18n.language, coords]);

  return { prayerTimes, locationName, loading, error };
};

export default usePrayerTimes;
